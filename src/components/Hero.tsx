'use client';
import {useEffect,useState} from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {motion,useReducedMotion} from 'motion/react';
import type {Banner,Settings} from '@/lib/types';
import s from './Store.module.scss';
export function Hero({banners,settings}:{banners:Banner[];settings:Settings}) {
 const [index,setIndex]=useState(0),[paused,setPaused]=useState(false);const reduced=useReducedMotion();
 useEffect(()=>{if(banners.length<2||paused||reduced)return;const timer=setInterval(()=>setIndex(i=>(i+1)%banners.length),6500);return()=>clearInterval(timer);},[banners.length,paused,reduced]);
 const banner=banners[index]||{title:settings.home_title,subtitle:settings.home_description,image:'/images/hero.svg',button_text:'Найти свой аромат',href:'/catalog'};
 return <section className={s.hero} aria-label="Коллекции ароматов" onMouseEnter={()=>setPaused(true)} onMouseLeave={()=>setPaused(false)} onFocusCapture={()=>setPaused(true)} onBlurCapture={()=>setPaused(false)}>
 <Image className={s.heroArt} src={banner.image||'/images/hero.svg'} fill alt="" priority sizes="(max-width: 720px) 100vw, 1240px"/>
 <motion.div className={s.heroContent} key={index} initial={reduced?false:{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{duration:.45}}><span className={s.eyebrow}>{settings.hero_eyebrow}</span><h1>{banner.title}</h1><p>{banner.subtitle}</p><Link href={banner.href} className={s.primary}>{banner.button_text}</Link><div className={s.heroNote}><span/>{settings.hero_note}</div></motion.div>
 {banners.length>1&&<div className={s.heroDots}>{banners.map((b,i)=><button key={b.id} aria-label={`Баннер ${i+1}`} aria-pressed={i===index} onClick={()=>setIndex(i)} className={i===index?s.activeDot:''}/>)}</div>}
 </section>;
}
