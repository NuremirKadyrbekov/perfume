import {createLucideIcon} from 'lucide-react';

// Custom pineapple with diamond skin and a green crown.
export const PineappleIcon=createLucideIcon('Pineapple',[
 ['path',{d:'m8 9-3-6 5 2 2-4 2 4 5-2-3 6',fill:'#B6C987',stroke:'#849B52',key:'crown'}],
 ['rect',{x:'5',y:'8',width:'14',height:'15',rx:'7',fill:'#F6DC83',key:'fruit'}],
 ['path',{d:'m8 10 10 10M6 14l9 8m-4-13 8 8M16 10 6 20m12-6-9 8m4-13-8 8',key:'diamond-skin'}],
]);
