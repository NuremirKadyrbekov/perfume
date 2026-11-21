import type {Category,Product} from './types';
export function productGender(product:Product,categories:Category[]) {
 const slugs=categories.filter(c=>product.category_ids.includes(c.id)).map(c=>c.slug);
 if(slugs.includes('unisex')||(slugs.includes('men')&&slugs.includes('women')))return 'UNISEX';
 if(slugs.includes('women'))return 'WOMEN';
 if(slugs.includes('men'))return 'MEN';
 return '';
}
export function splitLastWord(title:string) {
 const words=title.trim().split(/\s+/);
 return {bold:words.slice(0,-1).join(' ')||words[0],light:words.length>1?words[words.length-1]:''};
}
export function splitStoreName(name:string) {
 const cleaned=clientStoreName(name);
 const split=cleaned.indexOf(' ');
 const first=split<0?cleaned:cleaned.slice(0,split);
 const rest=split<0?'':cleaned.slice(split+1).trim();
 const ending=rest.match(/^(.*?)(\d+)$/);
 return {first,second:ending?ending[1]:rest,suffix:ending?ending[2]:''};
}
export function clientStoreName(name:string) {
 const value=name.trim();
 return !value||/^hayat\s+(?:perfumes|parfume)$/i.test(value)?'Hayat Parfume':value;
}
