import {createLucideIcon} from 'lucide-react';

// Custom peach with its characteristic seam and a green leaf.
export const PeachIcon=createLucideIcon('Peach',[
 ['path',{d:'M12 8C6 4 2 8 2 13c0 5 5 8 10 10 5-2 10-5 10-10 0-5-4-9-10-5Z',fill:'#F8CEB9',key:'fruit'}],
 ['path',{d:'M12 8c4 5 4 10 0 15M12 8c-1-2-1-4 0-6',key:'seam-stem'}],
 ['path',{d:'M13 6c1-4 6-5 10-3-2 4-6 5-10 3Z',fill:'#B7CC98',stroke:'#849D65',key:'leaf'}],
 ['path',{d:'M6 11c-1 1-1 3 0 4',stroke:'#FFF0E8',key:'highlight'}],
]);
