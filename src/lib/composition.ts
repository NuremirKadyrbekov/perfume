/** One comma-separated field, rendered as individual aroma components. */
export function compositionItems(value?:string|null):string[]{
 const seen=new Set<string>();
 return (value||'').split(',').map(item=>item.trim().replace(/\s+/g,' ')).filter(item=>{
  if(!item)return false;const key=item.toLocaleLowerCase('ru');
  if(seen.has(key))return false;seen.add(key);return true;
 });
}
