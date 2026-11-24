import 'server-only';
import {cache} from 'react';
import {PUBLIC_DATA_FRESH_SECONDS} from './cache-policy';
import {unstable_cache} from 'next/cache';
import {PUBLIC_PRODUCTS_TAG,PUBLIC_SITE_TAG} from './public-cache';
import { createClient } from '@supabase/supabase-js';
import { configured, demoMode, supabaseUrl, supabaseKey } from './config';
import { demoCategories, demoProducts, demoBanners, defaultSettings } from './demo';
import { filterDemo, PAGE_SIZE, parseFilters } from './catalog';
import {normalizeGenderCategory} from './gender-categories';
import {systemBadges} from './badges';
import {clientStoreName} from './palace';
import type { Product, Category, Banner, Settings, Filters,BadgeDefinition } from './types';
const publicClient = () => createClient(supabaseUrl!, supabaseKey!, {auth:{persistSession:false,autoRefreshToken:false}});
const cacheSource=supabaseUrl||'demo';
function ensureConfig() { if (!configured && !demoMode) throw new Error('Не настроено подключение к Supabase. См. README.md'); }
async function loadSite() {
 ensureConfig();
 if (demoMode) return {settings:defaultSettings,categories:demoCategories,banners:demoBanners,badges:systemBadges};
 const db=publicClient();
 const [settings,categories,banners,badges] = await Promise.all([db.from('site_settings').select('*').eq('id',1).single(),db.from('categories').select('*').order('sort_order').order('name'),db.from('banners').select('*').eq('published',true).order('sort_order'),db.from('badges').select('*').order('sort_order').order('label')]);
 if (settings.error || categories.error || banners.error || (badges.error&&!['42P01','PGRST205'].includes(badges.error.code))) throw new Error('Не удалось загрузить настройки каталога');
 return {settings: {...settings.data,home_name:clientStoreName(settings.data.home_name||'')} as Settings,categories:categories.data as Category[],banners:banners.data as Banner[],badges:badges.error?systemBadges:badges.data as BadgeDefinition[]};
}
const cachedSite=unstable_cache(loadSite,['public-site-v2',cacheSource],{revalidate:300,tags:[PUBLIC_SITE_TAG]});
export const getSite=cache(cachedSite);

async function loadProducts(raw: Filters = {}, ids?:string[]) {
 ensureConfig();
 if(ids?.length===0)return {products:[],count:0};
 if (demoMode) return filterDemo(ids?demoProducts.filter(p=>ids.includes(p.id)):demoProducts,raw);
 const f=parseFilters(raw);
 let query=publicClient().from('products').select('*',{count:'exact'}).eq('published',true);
 if(ids)query=query.in('id',ids);
 if(f.q) query=query.ilike('search_text',`%${f.q.replace(/[\\%_]/g,'\\$&')}%`);
 if(f.category) query=query.contains('category_ids',[f.category]);
 if(f.min!==undefined) query=query.gte('price',f.min);
 if(f.max!==undefined) query=query.lte('price',f.max);
 if(f.gender) query=query.eq('gender',f.gender);
 if(f.stock) query=query.eq('in_stock',true);
 if(f.badge) query=query.contains('badges',[f.badge]);
 const sort = f.sort==='price-asc'||f.sort==='price-desc' ? 'price' : f.sort==='new' ? 'created_at' : f.sort==='popular' ? 'popularity' : 'sort_order';
 const {data,count,error}=await query.order(sort,{ascending:!['price-desc','new','popular'].includes(f.sort),nullsFirst:false}).order('id').range((f.page-1)*PAGE_SIZE,f.page*PAGE_SIZE-1);
 if(error) throw new Error('Не удалось загрузить товары');
 return {products:data as Product[],count:count||0};
}
async function loadProduct(slug:string) {
 ensureConfig();
 if(demoMode) return demoProducts.find(p=>p.published&&p.slug===slug)||null;
 const {data,error}=await publicClient().from('products').select('*').eq('slug',slug).eq('published',true).maybeSingle();
 if(error) throw new Error('Не удалось загрузить аромат');
 return data as Product|null;
}
async function loadRelated(product:Pick<Product,'id'|'category_ids'>) {
 if(demoMode) return demoProducts.filter(p=>p.published&&p.id!==product.id&&p.category_ids.some(c=>product.category_ids.includes(c))).slice(0,4);
 let query=publicClient().from('products').select('*').eq('published',true).neq('id',product.id);
 if(product.category_ids.length) query=query.overlaps('category_ids',product.category_ids);
 const {data,error}=await query.order('popularity',{ascending:false}).limit(4);
 if(error) throw new Error('Не удалось загрузить похожие ароматы');
 return data as Product[];
}

const cachedProducts=unstable_cache(loadProducts,['public-products-v1',cacheSource],{revalidate:PUBLIC_DATA_FRESH_SECONDS,tags:[PUBLIC_PRODUCTS_TAG,PUBLIC_SITE_TAG]});
const cachedProduct=unstable_cache(loadProduct,['public-product-v1',cacheSource],{revalidate:PUBLIC_DATA_FRESH_SECONDS,tags:[PUBLIC_PRODUCTS_TAG]});
const cachedRelated=unstable_cache(loadRelated,['public-related-v1',cacheSource],{revalidate:PUBLIC_DATA_FRESH_SECONDS,tags:[PUBLIC_PRODUCTS_TAG]});
export async function getProducts(raw:Filters={},ids?:string[]) {
 const f=parseFilters(raw);
 const normalized:Filters={q:f.q,category:f.category,gender:f.gender,min:f.min===undefined?'':String(f.min),max:f.max===undefined?'':String(f.max),stock:f.stock?'true':'',sort:f.sort,badge:f.badge,page:String(f.page)};
 // Don't persist arbitrary search, price ranges, favorite combinations or deep pages.
 if(ids||f.q||f.min!==undefined||f.max!==undefined||f.page>10)return loadProducts(normalized,ids);
 // Only real category IDs enter the persistent cache.
 if(f.category){const {categories}=await getSite();if(!categories.some(c=>c.id===f.category))return {products:[],count:0};}
 return cachedProducts(normalized);
}
export const getProduct=cache((slug:string)=>cachedProduct(slug));
export function getRelated(product:Product){return cachedRelated({id:product.id,category_ids:[...product.category_ids].sort()});}

export async function getCatalogResults(raw:Filters,ids?:string[]) {
 if(!raw.category)return getProducts(raw,ids);
 const {settings,categories}=await getSite();
 raw=normalizeGenderCategory(raw,categories,settings);
 if(!raw.category)return getProducts(raw,ids);
 const category=categories.find(c=>c.slug===raw.category);
 if(!category)return {products:[],count:0};
 return getProducts({...raw,category:category.id},ids);
}
