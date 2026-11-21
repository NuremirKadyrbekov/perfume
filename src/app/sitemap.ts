import type {MetadataRoute} from 'next';
import {createClient} from '@supabase/supabase-js';
import {configured,demoMode,siteUrl,supabaseUrl,supabaseKey} from '@/lib/config';
export const dynamic='force-dynamic';
export default async function sitemap():Promise<MetadataRoute.Sitemap> {
 if(demoMode||!configured)return [];
 const db=createClient(supabaseUrl!,supabaseKey!,{auth:{persistSession:false}});
 const urls:MetadataRoute.Sitemap=[{url:siteUrl,changeFrequency:'daily',priority:1},{url:`${siteUrl}/catalog`,changeFrequency:'daily',priority:.9},{url:`${siteUrl}/contacts`,changeFrequency:'monthly',priority:.6}];
 for(let page=0;;page++) {
  const {data,error}=await db.from('products').select('slug,updated_at').eq('published',true).order('id').range(page*1000,page*1000+999);
  if(error)throw new Error('Не удалось создать sitemap');
  for(const p of data)urls.push({url:`${siteUrl}/product/${p.slug}`,lastModified:p.updated_at,changeFrequency:'weekly',priority:.7});
  if(data.length<1000)break;
 }
 return urls;
}
