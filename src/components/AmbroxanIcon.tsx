import {createLucideIcon} from 'lucide-react';

// Abstract molecular structure, decorative rather than a chemical formula.
export const AmbroxanIcon=createLucideIcon('Ambroxan',[
 ['path',{d:'m12 2 9 5v10l-9 5-9-5V7Zm0 0v20M3 7l18 10M21 7 3 17',key:'bonds'}],
 ...[[12,2],[21,7],[21,17],[12,22],[3,17],[3,7],[12,12]].map(([cx,cy],i)=>['circle',{
  cx:String(cx),cy:String(cy),r:'2',fill:'#EDF0F7',key:`node-${i}`,
 }] as ['circle',Record<string,string>]),
]);
