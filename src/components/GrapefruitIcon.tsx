import {createLucideIcon} from 'lucide-react';

// Custom citrus cross-section with the same rounded stroke style as Lucide.
export const GrapefruitIcon=createLucideIcon('Grapefruit',[
 ['circle',{cx:'12',cy:'12',r:'10',key:'rind'}],
 ['circle',{cx:'12',cy:'12',r:'7.5',key:'flesh'}],
 ['path',{d:'M12 4.5v15M5.5 8.25l13 7.5M5.5 15.75l13-7.5',key:'segments'}],
]);
