import type {Filters} from './types';
export type CatalogView='catalog'|'favorites';
const keys=['q','category','gender','min','max','stock','sort','badge','page'] as const;
export function readCatalogParams(params:URLSearchParams):{filters:Filters;view:CatalogView} {
 const filters:Filters={};
 for(const key of keys){const value=params.get(key);if(value)filters[key]=value;}
 if(filters.gender&&!['men','women','unisex'].includes(filters.gender))delete filters.gender;
 const view=params.get('view');
 if(!['popular','new','price-asc','price-desc','featured'].includes(filters.sort||''))filters.sort='popular';
 return {filters,view:view==='favorites'?'favorites':'catalog'};
}
export function catalogParams(filters:Filters,view:CatalogView='catalog') {
 const params=new URLSearchParams();
 for(const key of keys){const value=filters[key];if(value)params.set(key,value);}
 if(view!=='catalog')params.set('view',view);
 return params;
}
export function activeFilterCount(filters:Filters) {
 return Number(Boolean(filters.category))+Number(Boolean(filters.min||filters.max))+Number(filters.stock==='true')+Number(Boolean(filters.badge))+Number(['men','women','unisex'].includes(filters.gender||''));
}
export const FAVORITES_KEY='palace-favorites-v1';
export const MAX_FAVORITES=200;
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function readFavoriteIds(raw:string|null):string[] {
 try{const value:unknown=JSON.parse(raw||'[]');return Array.isArray(value)?Array.from(new Set(value.filter((id):id is string=>typeof id==='string'&&uuid.test(id)))).slice(0,MAX_FAVORITES):[];}
 catch{return [];}
}
