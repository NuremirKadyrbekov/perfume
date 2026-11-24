import {createLucideIcon} from 'lucide-react';

// Custom raspberry drupelets with a green leafy crown.
export const RaspberryIcon=createLucideIcon('Raspberry',[
 ['path',{d:'m6 8-3-5 6 2 3-4 3 4 6-2-3 5-6 2Z',fill:'#B8CC92',stroke:'#849B60',key:'crown'}],
 ...[[8,9],[15,9],[5,13],[12,13],[19,13],[8,17],[16,17],[12,20]].map(([cx,cy],i)=>['circle',{
  cx:String(cx),cy:String(cy),r:'3.4',fill:'#ECA8C2',key:`drupelet-${i}`,
 }] as ['circle',Record<string,string>]),
]);
