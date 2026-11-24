import {createLucideIcon} from 'lucide-react';

// Custom berry cluster with green leaves in the shared outline style.
export const BlackcurrantIcon=createLucideIcon('Blackcurrant',[
 ['path',{d:'M12 8V3m0 4C9 1 3 2 2 6c4 2 7 2 10 1Zm0 0c3-6 8-5 10-2-3 4-7 4-10 2Z',fill:'#BCCF9D',stroke:'#7D965D',key:'leaves'}],
 ['path',{d:'m12 7-1 12m1-12 6 6',key:'stem'}],
 ...[[8,10],[15,10],[18,16],[11,16],[7,21]].map(([cx,cy],i)=>['circle',{
  cx:String(cx),cy:String(cy),r:'3',fill:'#B28BC5',key:`berry-${i}`,
 }] as ['circle',Record<string,string>]),
]);
