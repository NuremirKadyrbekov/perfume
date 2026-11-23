import type {Category,Filters,Gender,Settings} from './types';

export const catalogGenders=[{value:'men',label:'Мужские'},{value:'women',label:'Женские'},{value:'unisex',label:'Универсальный'},{value:'all',label:'Все'}] as const;
export function visibleGenderCategories(categories:Category[],settings:Pick<Settings,'gender_categories'>,gender?:string) {
 if(!gender||gender==='all')return categories;
 const ids=settings.gender_categories?.[gender as Gender];
 return ids==null?categories:categories.filter(c=>ids.includes(c.id));
}
export function normalizeGenderCategory(filters:Filters,categories:Category[],settings:Pick<Settings,'gender_categories'>):Filters {
 if(!filters.category||visibleGenderCategories(categories,settings,filters.gender).some(c=>c.slug===filters.category))return filters;
 return {...filters,category:'',page:'1'};
}
