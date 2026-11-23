import {test} from 'node:test';
import assert from 'node:assert/strict';
import {AdminDataCache,AdminApiError,AdminRequestCancelled,adminRequestKey,affectedAdminSections,type AdminResponse} from '../src/lib/admin-cache';
import {demoProducts,defaultSettings} from '../src/lib/demo';
const result=()=>({data:[structuredClone(demoProducts[0])],count:1});
test('повторные переходы между четырьмя разделами не повторяют GET',async()=>{
 const calls:string[]=[];const cache=new AdminDataCache(async key=>{calls.push(key);return result();});
 for(let i=0;i<2;i++)for(const section of ['products','categories','banners','settings'])await cache.load(adminRequestKey(section));
 assert.equal(calls.length,4);
});
test('параллельные запросы списка и редактора используют одну загрузку категорий',async()=>{
 let calls=0;const cache=new AdminDataCache(async()=>{calls++;return result();});
 await Promise.all([cache.load('categories'),cache.load('categories'),cache.load('categories')]);
 assert.equal(calls,1);
});
test('поиск, публикация и страницы имеют разные ключи',()=>{
 const key=adminRequestKey('products',{search:'rose',published:'true',page:2});
 for(const view of [{search:'rose',published:'false',page:2},{search:'rose',published:'true',page:1},{search:'oud',published:'true',page:2}])assert.notEqual(key,adminRequestKey('products',view));
 assert.equal(adminRequestKey('products',{page:-1,published:'invalid'}),adminRequestKey('products'));
 assert.equal(adminRequestKey('products',{search:'a'.repeat(200)}),adminRequestKey('products',{search:'a'.repeat(100)}));
});
test('успешное изменение сбрасывает варианты товаров, сохраняя независимые разделы',async()=>{
 const calls:string[]=[];const events:string[]=[];
 const cache=new AdminDataCache(async(key,method)=>{calls.push(`${method} ${key}`);return method==='GET'?result():{ok:true};},undefined,s=>events.push(s));
 const keys=[adminRequestKey('products'),adminRequestKey('products',{published:'false'}),'categories','settings'];
 for(const key of keys)await cache.load(key);
 await cache.mutate('products','PATCH',{id:demoProducts[0].id,published:false});
 assert.equal(cache.peek(keys[0]),undefined);assert.equal(cache.peek(keys[1]),undefined);assert.ok(cache.peek('categories'));assert.ok(cache.peek('settings'));
 await cache.load(keys[0]);assert.equal(calls.length,6);assert.deepEqual(events,['products']);
});
test('категории сбрасывают также товары и настройки связей по полу',async()=>{
 const cache=new AdminDataCache(async()=>result());
 for(const section of ['products','categories','settings','banners'])await cache.load(adminRequestKey(section));
 cache.invalidate('categories');
 for(const section of affectedAdminSections('categories'))assert.equal(cache.peek(adminRequestKey(section)),undefined);
 assert.ok(cache.peek('banners'));
});
test('неудачное сохранение не удаляет ранее загруженные данные',async()=>{
 const cache=new AdminDataCache(async(_,method)=>{if(method!=='GET')throw new AdminApiError('Validation',400);return result();});
 await cache.load('settings');await assert.rejects(cache.mutate('settings','POST',{}));assert.ok(cache.peek('settings'));
});
test('сессии изолированы, clear очищает данные и сохранённые фильтры',async()=>{
 let calls=0;const transport=async()=>{calls++;return result();};
 const first=new AdminDataCache(transport),second=new AdminDataCache(transport);
 await first.load('categories');assert.equal(second.peek('categories'),undefined);await second.load('categories');assert.equal(calls,2);
 first.setView('products',{search:'rose',published:'false',page:3});first.clear();
 assert.equal(first.peek('categories'),undefined);assert.deepEqual(first.getView('products'),{search:'',published:'',page:1});assert.ok(second.peek('categories'));
});
test('401 очищает всю сессию и вызывает обработчик выхода',async()=>{
 let denied=false,expired=0;
 const cache=new AdminDataCache(async()=>{if(denied)throw new AdminApiError('Unauthorized',401);return result();},()=>{expired++;});
 await cache.load('categories');denied=true;await assert.rejects(cache.load('settings'));
 assert.equal(cache.peek('categories'),undefined);assert.equal(expired,1);
});
test('медленный старый GET не восстанавливает данные после изменения',async()=>{
 let resolve!:(value:AdminResponse)=>void;
 const cache=new AdminDataCache(async()=>new Promise(r=>{resolve=r;}));
 const pending=cache.load('categories');await Promise.resolve();cache.invalidate('categories');resolve(result());
 await assert.rejects(pending,AdminRequestCancelled);assert.equal(cache.peek('categories'),undefined);
});
test('отложенная загрузка не начинается после очистки сессии',async()=>{
 let calls=0;const cache=new AdminDataCache(async()=>{calls++;return result();});
 const pending=cache.load('categories');cache.clear();await assert.rejects(pending,AdminRequestCancelled);assert.equal(calls,0);
});
test('редактирование копии настроек не изменяет сохранённый ответ',async()=>{
 const cache=new AdminDataCache(async()=>({data:[structuredClone(defaultSettings)]}));
 const response=await cache.load('settings');const draft=structuredClone(response.data[0]);
 if('whatsapp' in draft)draft.whatsapp='+996555123456';
 assert.equal((cache.peek('settings')!.value.data[0] as typeof defaultSettings).whatsapp,defaultSettings.whatsapp);
});
