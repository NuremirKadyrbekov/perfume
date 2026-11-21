'use client';
import {useState} from 'react';
import Image from 'next/image';
import storeStyles from './Store.module.scss';
import clientStyles from './ProductPage.module.scss';
export function Gallery({images,name,appearance='default'}:{images:string[];name:string;appearance?:'default'|'client'}) {
 const s=appearance==='client'?clientStyles:storeStyles;
 const [active,setActive]=useState(0);const all=images.length?images:['/images/placeholder.svg'];
 return <div className={s.gallery}><div className={s.detailImage}><Image src={all[active]||all[0]} fill alt={name} sizes="(max-width: 760px) 94vw, 560px" priority/></div>{all.length>1&&<div className={s.thumbnails}>{all.map((image,i)=><button type="button" key={`${image}-${i}`} onClick={()=>setActive(i)} aria-label={`Фото ${i+1}`} aria-pressed={active===i}><Image src={image} alt="" fill sizes="80px"/></button>)}</div>}</div>;
}
