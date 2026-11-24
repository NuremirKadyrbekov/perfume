import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {PGlite} from '@electric-sql/pglite';
import {pg_trgm} from '@electric-sql/pglite/contrib/pg_trgm';
import {badgeDefinitionSchema,productSchema} from '../src/lib/validation';
import {systemBadges,badgeText} from '../src/lib/badges';
import {demoProducts} from '../src/lib/demo';

test('название общего бейджа нормализуется, пустые и слишком длинные отклоняются',()=>{
 assert.deepEqual(badgeDefinitionSchema.parse({label:'  Хит   продаж  ',id:'popular'}),{label:'Хит продаж'});
 assert.equal(badgeDefinitionSchema.safeParse({label:'   '}).success,false);
 assert.equal(badgeDefinitionSchema.safeParse({label:'а'.repeat(41)}).success,false);
});
test('пользовательский бейдж сохраняется по общему ID, системные подписи и скидка работают',()=>{
 const id='custom_10000000-0000-4000-8000-000000000001';
 const product={...demoProducts[0],badges:['new',id]};
 assert.equal(productSchema.safeParse(product).success,true);
 assert.equal(productSchema.safeParse({...product,badges:['Хит продаж']}).success,false);
 assert.equal(productSchema.safeParse({...product,badges:[id,id]}).success,false);
 assert.equal(badgeText(id,[...systemBadges,{id,label:'Хит продаж',sort_order:100}]),'Хит продаж');
 assert.equal(badgeText('popular',systemBadges),'Популярное');
 assert.equal(badgeText('discount',systemBadges,20),'Скидка −20%');
});
test('общий справочник: миграция сохраняет старые бейджи, RLS защищает запись и один ID назначается разным товарам',async()=>{
 const db=await PGlite.create({extensions:{pg_trgm}});const admin='10000000-0000-4000-8000-000000000001',user='10000000-0000-4000-8000-000000000002';
 try{
  await db.exec(`create role anon nologin;create role authenticated nologin;create schema auth;create table auth.users(id uuid primary key);
   create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
   grant usage on schema auth to anon,authenticated;grant execute on function auth.uid() to anon,authenticated;
   insert into auth.users values ('${admin}'),('${user}');`);
  const files=(await readdir('supabase/migrations')).filter(f=>f.endsWith('.sql')).sort();
  for(const file of files.filter(f=>f!=='202611240001_shared_badges.sql'))await db.exec(await readFile(`supabase/migrations/${file}`,'utf8'));
  await db.exec("insert into public.products(name,brand,slug,badges) values ('Old','Brand','old',array['new','popular'])");
  await db.exec(await readFile('supabase/migrations/202611240001_shared_badges.sql','utf8'));
  assert.deepEqual((await db.query<{badges:string[]}>("select badges from public.products where slug='old'")).rows[0].badges,['new','popular']);
  await db.query('insert into public.admin_users(user_id) values ($1)',[admin]);
  const role=async(id:string)=>{await db.exec('reset role');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[id]);await db.exec(id?'set role authenticated':'set role anon');};
  await role(user);assert.equal((await db.query('select * from public.badges')).rows.length,4);
  await assert.rejects(db.exec("insert into public.badges(label) values ('Чужой')"));
  await role(admin);
  const id=(await db.query<{id:string}>("insert into public.badges(label) values ('Хит продаж') returning id")).rows[0].id;
  assert.ok(id.startsWith('custom_'));
  await assert.rejects(db.exec("insert into public.badges(label) values ('хит   продаж')"));
  for(const slug of ['first','second'])await db.query("insert into public.products(name,brand,slug,badges,published) values ('Perfume','Brand',$1,$2,true)",[slug,[id]]);
  await assert.rejects(db.exec("insert into public.products(name,brand,slug,badges) values ('Bad','Brand','bad',array['unknown'])"));
  await assert.rejects(db.exec("delete from public.badges where id='popular'"));
  await role('');
  assert.equal((await db.query('select * from public.products where $1=any(badges)',[id])).rows.length,2);
  assert.equal((await db.query<{label:string}>('select label from public.badges where id=$1',[id])).rows[0].label,'Хит продаж');
  await assert.rejects(db.query('delete from public.badges where id=$1',[id]));
  await role(admin);await db.query('delete from public.badges where id=$1',[id]);
  assert.equal((await db.query('select * from public.products where $1=any(badges)',[id])).rows.length,0);
  assert.equal((await db.query("select * from public.products where slug in ('first','second')")).rows.length,2);
 }finally{await db.close();}
});
