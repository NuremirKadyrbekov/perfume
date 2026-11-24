import { NextResponse } from 'next/server';
import { revalidatePath,revalidateTag } from 'next/cache';
import {PUBLIC_PRODUCTS_TAG,PUBLIC_SITE_TAG} from '@/lib/public-cache';
import { requireAdmin } from '@/lib/auth';
import { apiError,checkOrigin } from '@/lib/http';
import {adminProductFiltersSchema} from '@/lib/admin-product-filters';
import {adminSaveFailure} from '@/lib/admin-save-error';
import { productSchema,categorySchema,bannerSchema,settingsSchema,statusSchema,badgeDefinitionSchema } from '@/lib/validation';
import { z } from 'zod';
const tables={products:'products',categories:'categories',banners:'banners',settings:'site_settings',badges:'badges'} as const;
type Context={params:Promise<{resource:string}>};
function invalidatePublic(resource:string){
 if(resource==='products'||resource==='categories'||resource==='settings'||resource==='badges')revalidateTag(PUBLIC_PRODUCTS_TAG,{expire:0});
 if(resource!=='products')revalidateTag(PUBLIC_SITE_TAG,{expire:0});
 revalidatePath('/','layout');
}
export async function GET(request:Request,{params}:Context) {
 try {
  const {db}=await requireAdmin();
  const {resource}=await params;
  if(!(Object.hasOwn(tables,resource))) return NextResponse.json({error:'Не найдено'},{status:404});
  const table=tables[resource as keyof typeof tables];
  const url=new URL(request.url);
  let query=db.from(table).select('*',{count:'exact'});
  if(resource==='products') {
   const q=(url.searchParams.get('q')||'').slice(0,100);
   if(q) query=query.ilike('search_text',`%${q.replace(/[\\%_]/g,'\\$&')}%`);
   if(url.searchParams.get('published')==='true'||url.searchParams.get('published')==='false') query=query.eq('published',url.searchParams.get('published')==='true');
   const filters=adminProductFiltersSchema.parse({gender:url.searchParams.get('gender')||'',category:url.searchParams.get('category')||''});
   if(filters.gender)query=query.eq('gender',filters.gender);
   if(filters.category)query=query.contains('category_ids',[filters.category]);
   const page=Math.max(1,Math.min(10000,Number(url.searchParams.get('page'))||1));
   query=query.order('sort_order').order('id').range((page-1)*30,page*30-1);
  } else if(resource!=='settings') query=query.order('sort_order');
  const {data,count,error}=await query;
  if(error){if(resource==='badges'){const {status,...failure}=adminSaveFailure(error,resource);return NextResponse.json(failure,{status});}throw error;}
  return NextResponse.json({data,count},{headers:{'Cache-Control':'private, no-store'}});
 } catch(e){return apiError(e);}
}
export async function POST(request:Request,{params}:Context) {
 try {
  checkOrigin(request);
  const {db}=await requireAdmin();
  const {resource}=await params;
  if(!(Object.hasOwn(tables,resource))) return NextResponse.json({error:'Не найдено'},{status:404});
  const raw=await request.json();
  // Парсинг отбрасывает поля, которыми клиент не должен управлять.
  const mutation = resource==='badges'
   ? db.from('badges').insert(badgeDefinitionSchema.parse(raw))
   : resource==='settings'
   ? db.from('site_settings').update(settingsSchema.parse(raw)).eq('id',1)
   : resource==='products'
    ? db.from('products').upsert(productSchema.parse(raw))
    : resource==='categories'
     ? db.from('categories').upsert(categorySchema.parse(raw))
     : db.from('banners').upsert(bannerSchema.parse(raw));
  const {data,error}=await mutation.select().single();
  if(error) {
   const {status,...failure}=adminSaveFailure(error,resource);
   console.error('Admin save failed',{resource,code:error.code});
   return NextResponse.json(failure,{status});
  }
  invalidatePublic(resource);
  return NextResponse.json({data});
 } catch(e){return apiError(e);}
}
export async function PATCH(request:Request,{params}:Context) {
 try {
  checkOrigin(request);const {db}=await requireAdmin();
  if((await params).resource!=='products') return NextResponse.json({error:'Не найдено'},{status:404});
  const {id,...changes}=statusSchema.parse(await request.json());
  const {data,error}=await db.from('products').update(changes).eq('id',id).select('id,published,in_stock').single();
  if(error) throw error;
  invalidatePublic('products');return NextResponse.json({data});
 } catch(e){return apiError(e);}
}
export async function DELETE(request:Request,{params}:Context) {
 try {
  checkOrigin(request);const {db}=await requireAdmin();const {resource}=await params;
  if(!(Object.hasOwn(tables,resource))||resource==='settings'||resource==='badges') return NextResponse.json({error:'Запрещено'},{status:400});
  const {id}=z.object({id:z.uuid()}).parse(await request.json());
  const {data,error}=await db.from(tables[resource as keyof typeof tables]).delete().eq('id',id).select('id');
  if(error) throw error;
  if(!data?.length) return NextResponse.json({error:'Запись не найдена'},{status:404});
  invalidatePublic(resource);return NextResponse.json({ok:true});
 } catch(e){return apiError(e);}
}
