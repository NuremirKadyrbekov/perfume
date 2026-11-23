import {parseFilters} from './catalog';
import {TimedCache} from './timed-cache';
import type {CatalogView} from './catalog-state';
import type {Filters,Product} from './types';
export type CatalogResult={products:Product[];count:number};
export const catalogCache=new TimedCache<CatalogResult>();
export const PUBLIC_DATA_CHANGED='hayat-public-data-changed';
export const PUBLIC_DATA_STORAGE_KEY='hayat-public-data-version';
export function catalogCacheKey(filters:Filters,view:CatalogView,ids:string[]=[]) {
 return JSON.stringify([parseFilters(filters),view,view==='favorites'?[...new Set(ids)].sort():[]]);
}
export function invalidateClientCatalog(){
 catalogCache.clear();
 if(typeof window==='undefined')return;
 window.dispatchEvent(new Event(PUBLIC_DATA_CHANGED));
 try{localStorage.setItem(PUBLIC_DATA_STORAGE_KEY,`${Date.now()}-${Math.random()}`);}catch{/* Cross-tab sync is optional. */}
}
