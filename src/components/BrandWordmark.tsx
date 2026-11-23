import localFont from 'next/font/local';
import {splitStoreName} from '@/lib/palace';
import s from './BrandWordmark.module.scss';
const brandFont=localFont({src:'../../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-500-italic.woff2',weight:'500',style:'italic',display:'swap',fallback:['Times New Roman','serif']});
const classicFont=localFont({src:'../../node_modules/@fontsource/bodoni-moda/files/bodoni-moda-latin-400-normal.woff2',display:'swap',fallback:['Times New Roman','serif']});
export function BrandWordmark({name,classic=false,framed=false,inline=false,uniform=false}:{name:string;classic?:boolean;framed?:boolean;inline?:boolean;uniform?:boolean}) {
 const {first,second,suffix}=splitStoreName(name);
 if(uniform)return <span className={`${s.wordmark} ${classic?s.classic:''} ${s.uniform}`}><span className={`${s.primary} ${classic?classicFont.className:brandFont.className}`}>{first}{(second||suffix)&&` ${second}${suffix}`}</span></span>;
 return <span className={`${s.wordmark} ${classic?s.classic:''} ${framed?s.framed:''} ${inline?s.inline:''}`}><span className={`${s.primary} ${classic?classicFont.className:brandFont.className}`}>{first}</span>{(second||suffix)&&<span className={s.secondary}>{second}{suffix}</span>}</span>;
}
