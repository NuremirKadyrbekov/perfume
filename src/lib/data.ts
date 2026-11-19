import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { configured, demoMode, supabaseUrl, supabaseKey } from './config';
import { demoCategories, demoProducts, demoBanners, defaultSettings } from './demo';
import { filterDemo, PAGE_SIZE, parseFilters } from './catalog';
import type { Product, Category, Banner, Settings, Filters } from './types';
const publicClient = () => createClient(supabaseUrl!, supabaseKey!, {auth:{persistSession:false,autoRefreshToken:false}});
function ensureConfig() { if (!configured && !demoMode) throw new Error('Не настроено подключение к Supabase. См. README.md'); }
export async function getSite() {
 ensureConfig();
 if (demoMode) return {settings:defaultSettings,categories:demoCategories,banners:demoBanners};
 const db=publicClient();
 const [settings,categories,banners] = await Promise.all([db.from('site_settings').select('*').eq('id',1).single(),db.from('categories').select('*').order('sort_order').order('name'),db.from('banners').select('*').eq('published',true).order('sort_order')]);
 if (settings.error || categories.error || banners.error) throw new Error('Не удалось загрузить настройки каталога');
 return {settings: settings.data as Settings,categories:categories.data as Category[],banners:banners.data as Banner[]};
}
export async function getProducts(raw: Filters = {}) {
 ensureConfig();
 if (demoMode) return filterDemo(demoProducts,raw);
 const f=parseFilters(raw);
 let query=publicClient().from('products').select('*',{count:'exact'}).eq('published',true);
 if(f.q) query=query.ilike('search_text',`%${f.q.replace(/[\\%_]/g,'\\$&')}%`);
 if(f.category) query=query.contains('category_ids',[f.category]);
 if(f.min!==undefined) query=query.gte('price',f.min);
 if(f.max!==undefined) query=query.lte('price',f.max);
 if(f.stock) query=query.eq('in_stock',true);
 if(f.badge) query=query.contains('badges',[f.badge]);
 const sort = f.sort==='price-asc'||f.sort==='price-desc' ? 'price' : f.sort==='new' ? 'created_at' : f.sort==='popular' ? 'popularity' : 'sort_order';
 const {data,count,error}=await query.order(sort,{ascending:!['price-desc','new','popular'].includes(f.sort)}).order('id').range((f.page-1)*PAGE_SIZE,f.page*PAGE_SIZE-1);
 if(error) throw new Error('Не удалось загрузить товары');
 return {products:data as Product[],count:count||0};
}
export async function getProduct(slug:string) {
 ensureConfig();
 if(demoMode) return demoProducts.find(p=>p.published&&p.slug===slug)||null;
 const {data,error}=await publicClient().from('products').select('*').eq('slug',slug).eq('published',true).maybeSingle();
 if(error) throw new Error('Не удалось загрузить аромат');
 return data as Product|null;
}
export async function getRelated(product:Product) {
 if(demoMode) return demoProducts.filter(p=>p.published&&p.id!==product.id&&p.category_ids.some(c=>product.category_ids.includes(c))).slice(0,4);
 let query=publicClient().from('products').select('*').eq('published',true).neq('id',product.id);
 if(product.category_ids.length) query=query.overlaps('category_ids',product.category_ids);
 const {data,error}=await query.order('popularity',{ascending:false}).limit(4);
 if(error) throw new Error('Не удалось загрузить похожие ароматы');
 return data as Product[];
}
