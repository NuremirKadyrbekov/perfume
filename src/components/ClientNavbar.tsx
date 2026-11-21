'use client';
import {usePathname} from 'next/navigation';
import Link from 'next/link';
import {House,Grid2X2,Heart,Phone} from './Icons';
import s from './ClientNavbar.module.scss';
export type ClientSection='home'|'catalog'|'favorites'|'contacts';
const items=[
 {key:'home',href:'/',label:'Главная',Icon:House},
 {key:'catalog',href:'/catalog',label:'Каталог',Icon:Grid2X2},
 {key:'favorites',href:'/favorites',label:'Избранное',Icon:Heart},
 {key:'contacts',href:'/contacts',label:'Контакты',Icon:Phone}
] as const;
export function ClientNavbar({active}:{active?:ClientSection}) {
 const pathname=usePathname();
 const section=active||(pathname==='/favorites'?'favorites':pathname==='/contacts'?'contacts':pathname==='/catalog'?'catalog':'home');
 return <nav className={s.navbar} aria-label="Основная навигация">{items.map(({key,href,label,Icon})=><Link key={key} href={href} className={`${section===key?s.active:''} ${section===key&&key==='home'?s.activeHome:''}`} aria-label={label} aria-current={section===key?'page':undefined}><Icon aria-hidden="true"/><span>{label}</span></Link>)}</nav>;
}
