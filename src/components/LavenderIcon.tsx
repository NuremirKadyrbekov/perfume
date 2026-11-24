import {createLucideIcon} from 'lucide-react';

// Custom lavender sprig in the shared rounded outline style.
export const LavenderIcon=createLucideIcon('Lavender',[
 ['path',{d:'M7 22 15 4M9 18c-4 0-5-3-5-5 3 0 5 2 5 5ZM10 16c4 1 7-1 8-3-3-1-6 0-8 3Z',key:'stem-leaves'}],
 ['ellipse',{cx:'16',cy:'3.5',rx:'2',ry:'2.5',transform:'rotate(25 16 3.5)',key:'tip'}],
 ...[0,1,2].flatMap(row=>{
  const y=7+row*3,x=14.5-row*1.3;
  return [
   ['ellipse',{cx:String(x-1.5),cy:String(y),rx:'1.7',ry:'2.5',transform:`rotate(-35 ${x-1.5} ${y})`,key:`left-${row}`}],
   ['ellipse',{cx:String(x+1.5),cy:String(y+.5),rx:'1.7',ry:'2.5',transform:`rotate(55 ${x+1.5} ${y+.5})`,key:`right-${row}`}],
  ] as Array<['ellipse',Record<string,string>]>;
 }),
]);
