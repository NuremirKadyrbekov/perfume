import Link from 'next/link';
import Image from 'next/image';
import { Flower2,Search,Grid2X2,House,MessageCircle,Instagram,MapPin,Phone } from './Icons';
import type { Settings } from '@/lib/types';
import { whatsappLink } from '@/lib/catalog';
import s from './Store.module.scss';
export function Header({settings}:{settings:Settings}) {
 const wa=whatsappLink(settings.whatsapp);
 return <><div className={s.announcement}>{settings.announcement}</div><header className={s.header}><div className={s.headerInner}>
 <Link href="/" className={s.brand} aria-label={`${settings.name} — главная`}>{settings.logo?<Image src={settings.logo} width={42} height={42} alt=""/>:<Flower2 size={36} strokeWidth={1.2}/>}<span>{settings.name}<small>PARFUM COLLECTION</small></span></Link>
 <nav className={s.desktopNav} aria-label="Основная навигация"><Link href="/catalog">Каталог</Link><Link href="/catalog?badge=new">Новинки</Link><Link href="/catalog?badge=sale">Акции</Link><Link href="/#contacts">Контакты</Link></nav>
 <form action="/catalog" className={s.headerSearch}><Search size={18}/><input name="q" placeholder="Название или бренд" aria-label="Поиск по названию и бренду"/><button aria-label="Найти"><Search size={18}/></button></form>
 {wa&&<a href={wa} target="_blank" rel="noreferrer" className={s.contactIcon} aria-label="Написать в WhatsApp"><MessageCircle size={22}/></a>}
 </div></header></>;
}
export function Footer({settings}:{settings:Settings}) {
 const wa=whatsappLink(settings.whatsapp);
 return <><footer className={s.footer} id="contacts"><div className={s.footerGrid}><div><Link href="/" className={s.footerBrand}>{settings.name}<Flower2 size={28} strokeWidth={1}/></Link><p>{settings.tagline}</p><p className={s.muted}>{settings.footer_description}</p></div><div><h3>Коллекция</h3><Link href="/catalog">Все ароматы</Link><Link href="/catalog?badge=new">Новинки</Link><Link href="/catalog?badge=sale">Специальные предложения</Link></div><div><h3>Будем на связи</h3>{settings.phone&&<a href={`tel:${settings.phone.replace(/[^+\d]/g,'')}`}><Phone size={16}/>{settings.phone}</a>}{wa&&<a href={wa} target="_blank" rel="noreferrer"><MessageCircle size={16}/>WhatsApp</a>}{settings.instagram&&<a href={settings.instagram} target="_blank" rel="noreferrer"><Instagram size={16}/>Instagram</a>}{settings.address&&<p><MapPin size={16}/>{settings.address}</p>}{settings.hours&&<p>{settings.hours}</p>}{!settings.phone&&!wa&&<p className={s.muted}>Контакты скоро появятся</p>}</div></div><div className={s.footerBottom}><span>© {new Date().getFullYear()} {settings.name}. Каталог парфюмерии.</span><Link href="/admin">Вход для администратора</Link></div></footer>
 <nav className={s.mobileNav} aria-label="Мобильная навигация"><Link href="/"><House size={21}/>Главная</Link><Link href="/catalog"><Grid2X2 size={21}/>Каталог</Link><Link href="/catalog?badge=new"><Flower2 size={21}/>Новинки</Link>{wa?<a href={wa} target="_blank" rel="noreferrer"><MessageCircle size={21}/>WhatsApp</a>:<Link href="/#contacts"><Phone size={21}/>Контакты</Link>}</nav></>;
}
