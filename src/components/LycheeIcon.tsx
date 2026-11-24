import {createLucideIcon} from 'lucide-react';

// Custom textured lychee with a peeled, milky-white fruit.
export const LycheeIcon=createLucideIcon('Lychee',[
 ['path',{d:'M10 5c0-4 5-4 9-2-3 3-6 4-9 2Z',fill:'#B8CC98',stroke:'#849D65',key:'leaf'}],
 ['ellipse',{cx:'9',cy:'13',rx:'7',ry:'8',fill:'#E5ABC1',key:'whole-fruit'}],
 ['path',{d:'m4 10 1-1 1 1m2-2 1-1 1 1m2 3 1-1 1 1m-9 3 1-1 1 1m2 3 1-1 1 1m-6 3 1-1 1 1',strokeWidth:'1.3',key:'skin-texture'}],
 ['ellipse',{cx:'17',cy:'17',rx:'6',ry:'6.5',fill:'#FFFCF5',key:'peeled-fruit'}],
 ['path',{d:'M15 13c-2 2-2 5 0 7',stroke:'#EBC4CE',strokeWidth:'1.3',key:'flesh'}],
]);
