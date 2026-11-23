'use client';
import {useState} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {BrandWordmark} from './BrandWordmark';
import {PalaceDialog} from './PalaceDialog';
import {Package,Layers,PanelTop,Settings,ExternalLink,LogOut} from './Icons';
import s from './Admin.module.scss';
export const adminSections=[{href:'products',label:'Товары',icon:Package},{href:'categories',label:'Категории',icon:Layers},{href:'banners',label:'Баннеры',icon:PanelTop},{href:'settings',label:'Настройки',icon:Settings}];
type Navigate=(event:React.MouseEvent<HTMLAnchorElement>)=>void;
export function AdminHeader({email,onLogout,onNavigate,onPrefetch}:{email:string;onLogout:()=>void;onNavigate?:Navigate;onPrefetch?:(section:string)=>void}) {
 const [open,setOpen]=useState(false);
 return <><header className={s.topbar}>
  <button type="button" className={s.menuButton} aria-label="Открыть меню управления" aria-expanded={open} onClick={()=>setOpen(true)}><svg viewBox="0 0 48 40" fill="none" aria-hidden="true"><path d="M9 6H41M4 20H45M14 34H36" stroke="currentColor" strokeWidth="7" strokeLinecap="round"/></svg></button>
  <Link href="/" target="_blank" className={s.adminBrand} aria-label="Hayat Parfume — открыть сайт"><Image src="/images/brand/hayat-symbol.png" width={48} height={48} alt=""/><BrandWordmark name="Hayat Parfume" classic framed/></Link>
  <Link href="/catalog" target="_blank" className={s.siteButton} aria-label="Открыть каталог"><ExternalLink size={22}/></Link>
 </header><PalaceDialog open={open} onClose={()=>setOpen(false)} label="Управление"><div className={s.account}><span>Вы вошли как</span><p>{email}</p></div><nav className={s.accountLinks}>{adminSections.map(l=><Link key={l.href} href={`/admin/${l.href}`} prefetch={true} onPointerEnter={()=>onPrefetch?.(l.href)} onFocus={()=>onPrefetch?.(l.href)} onClick={e=>{onNavigate?.(e);if(!e.defaultPrevented)setOpen(false);}}><l.icon size={20}/>{l.label}</Link>)}<Link href="/" target="_blank"><ExternalLink size={20}/>Открыть сайт</Link><button type="button" onClick={onLogout}><LogOut size={20}/>Выйти из аккаунта</button></nav></PalaceDialog></>;
}
export function AdminNavbar({section,onNavigate,onPrefetch}:{section:string;onNavigate?:Navigate;onPrefetch?:(section:string)=>void}) {
 return <nav className={s.navbar} aria-label="Навигация администратора">{adminSections.map(l=><Link key={l.href} href={`/admin/${l.href}`} prefetch={true} onPointerEnter={()=>onPrefetch?.(l.href)} onFocus={()=>onPrefetch?.(l.href)} className={section===l.href?s.active:''} aria-current={section===l.href?'page':undefined} onClick={onNavigate}><l.icon aria-hidden="true"/><span>{l.label}</span></Link>)}</nav>;
}
