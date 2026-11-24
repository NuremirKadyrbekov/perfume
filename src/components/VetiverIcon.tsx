import {createLucideIcon} from 'lucide-react';

// Custom grass tuft with visible roots in the shared rounded outline style.
export const VetiverIcon=createLucideIcon('Vetiver',[
 ['path',{d:'M12 16C8 12 7 6 9 2c3 4 4 9 3 14Z',key:'center-blade'}],
 ['path',{d:'M12 16C6 14 3 9 2 5c5 2 8 6 10 11Z',key:'left-blade'}],
 ['path',{d:'M12 16c0-6 4-11 9-13-1 6-4 10-9 13Z',key:'right-blade'}],
 ['path',{d:'M12 16c4-4 7-5 10-5-2 4-5 6-10 5Z',key:'lower-blade'}],
 ['path',{d:'M12 16v6m0-6-5 4v2m5-6 5 4v2m-5-6-2 6m2-6 3 6',key:'roots'}],
]);
