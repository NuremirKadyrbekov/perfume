import {createLucideIcon} from 'lucide-react';

// Custom vanilla pods and blossom, using the same stroke style as Lucide.
export const VanillaIcon=createLucideIcon('Vanilla',[
 ['path',{d:'M7 21C13 18 18 11 19 4c.2-1.3 2.3-1.3 2.2.2C20.8 12.7 15 20 9 22Z',key:'outer-pod'}],
 ['path',{d:'M4 18c5-3 9-9 10-15 .2-1.2 2.2-1 2 .3C15 10.5 11 16.5 6 20Z',key:'inner-pod'}],
 ['path',{d:'M6 5C3 1 1 5 4 7 0 8 2 12 5 10c0 4 4 4 4 1 3 2 5-2 2-3 3-3 0-6-2-3C9 1 5 1 6 5Z',key:'blossom'}],
 ['circle',{cx:'7',cy:'8',r:'1',key:'center'}],
]);
