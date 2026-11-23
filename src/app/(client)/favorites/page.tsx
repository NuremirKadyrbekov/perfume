import type {Metadata,Viewport} from 'next';
import {getSite} from '@/lib/data';
import {normalizeGenderCategory} from '@/lib/gender-categories';
import {readCatalogParams} from '@/lib/catalog-state';
import {PalaceCatalog} from '@/components/PalaceCatalog';
import {palaceFont} from '@/lib/palace-font';
import s from '@/components/PalaceCatalog.module.scss';
export const metadata:Metadata={title:{absolute:'Избранное | Hayat Parfume'},robots:{index:false,follow:false},alternates:{canonical:'/favorites'}};
export const viewport:Viewport={themeColor:'#f4f4f6'};
export const dynamic='force-dynamic';
export default async function FavoritesPage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
 const raw=await searchParams;const params=new URLSearchParams();Object.entries(raw).forEach(([key,value])=>{if(value)params.set(key,Array.isArray(value)?value[0]:value);});
 const {filters}=readCatalogParams(params);const {settings,categories}=await getSite();
 return <div className={`${s.page} ${palaceFont.variable}`}><PalaceCatalog settings={settings} categories={categories} initialFilters={normalizeGenderCategory(filters,categories,settings)} initialView="favorites" initialProducts={[]} initialCount={0} initialFetchedAt={Date.now()}/></div>;
}
