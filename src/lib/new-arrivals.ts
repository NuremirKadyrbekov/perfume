import type {Gender} from './types';

// Keep the existing order within each group; never repeat a product.
export function alternateNewArrivals<T extends {gender:Gender|null}>(products:readonly T[]):T[] {
 const men=products.filter(p=>p.gender==='men');
 const women=products.filter(p=>p.gender==='women');
 const other=products.filter(p=>p.gender!=='men'&&p.gender!=='women');
 const result:T[]=[];
 for(let i=0;i<Math.max(men.length,women.length);i++){
  if(i<men.length)result.push(men[i]);
  if(i<women.length)result.push(women[i]);
 }
 return [...result,...other];
}
