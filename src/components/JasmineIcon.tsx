import {createLucideIcon} from 'lucide-react';

// Five white petals and a golden center in the shared rounded outline style.
export const JasmineIcon=createLucideIcon('Jasmine',[
 ...[0,72,144,216,288].map(angle=>['ellipse',{
  cx:'12',cy:'6.5',rx:'3',ry:'4.5',fill:'#fff',
  transform:`rotate(${angle} 12 12)`,key:`petal-${angle}`,
 }] as ['ellipse',Record<string,string>]),
 ['circle',{cx:'12',cy:'12',r:'2.3',fill:'#D7B55B',stroke:'#B99541',key:'center'}],
]);
