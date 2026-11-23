'use client';
import {useState} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {Heart} from './Icons';
import {PalaceDialog} from './PalaceDialog';
import {clientStoreName} from '@/lib/palace';
import {BrandWordmark} from './BrandWordmark';
import s from './ClientHeader.module.scss';
export function ClientHeader({name:storeName,favoriteCount=0,favoritesActive=false,home=false}:{name:string;favoriteCount?:number;favoritesActive?:boolean;home?:boolean}) {
 const [open,setOpen]=useState(false);const name=clientStoreName(storeName);
 const brand=<Link href="/" className={s.storeName} aria-label={`${name} — главная`}><Image src="/images/brand/hayat-symbol.png" width={40} height={48} alt="" className={s.symbol}/><BrandWordmark name={name} classic uniform/></Link>;
 return <><header className={s.header}><button type="button" className={s.menuButton} aria-label="Открыть меню" aria-expanded={open} onClick={()=>setOpen(true)}><svg viewBox="0 0 48 40" fill="none" aria-hidden="true"><path d="M9 6H41M4 20H45M14 34H36" stroke="currentColor" strokeWidth="7" strokeLinecap="round"/></svg></button>{home?<h1 className={s.homeTitle}>{brand}</h1>:brand}<Link href="/favorites" className={`${s.favorite} ${favoritesActive?s.selected:''}`} aria-label="Открыть избранное"><Heart/>{favoriteCount>0&&<span>{favoriteCount}</span>}</Link></header><PalaceDialog open={open} onClose={()=>setOpen(false)} label="Меню"><nav className={s.menuLinks} onClick={()=>setOpen(false)}><Link href="/">Главная</Link><Link href="/catalog">Каталог</Link><Link href="/favorites">Избранное</Link><Link href="/contacts">Контакты</Link><Link href="/admin">Вход для администратора</Link></nav></PalaceDialog></>;
}
