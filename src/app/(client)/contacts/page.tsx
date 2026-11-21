import type {Metadata,Viewport} from 'next';
import {getSite} from '@/lib/data';
import {palaceFont} from '@/lib/palace-font';
import {whatsappLink} from '@/lib/catalog';
import {ClientHeader} from '@/components/ClientHeader';
import {MessageCircle,MapPin,Instagram} from '@/components/Icons';
import s from './page.module.scss';
export const dynamic='force-dynamic';
export const metadata:Metadata={title:{absolute:'Контакты | Hayat Parfume'},description:'WhatsApp, адрес и Instagram магазина парфюмерии.',alternates:{canonical:'/contacts'}};
export const viewport:Viewport={themeColor:'#f3f3f5'};
export default async function ContactsPage() {
 const {settings}=await getSite();const wa=whatsappLink(settings.whatsapp);
 const instagram=/^https:\/\/(www\.)?instagram\.com\//.test(settings.instagram)?settings.instagram:null;
 const account=instagram?new URL(instagram).pathname.split('/').filter(Boolean)[0]:null;
 return <div className={`${s.page} ${palaceFont.variable}`}><main id="main" className={s.main}><ClientHeader name={settings.home_name||'hayat Parfume'}/><h1>Контакты</h1><div className={s.cards}>
  <section className={s.card}><MessageCircle aria-hidden="true"/><div><h2>WhatsApp</h2>{wa?<a href={wa} target="_blank" rel="noreferrer">{settings.whatsapp}</a>:<p>Номер пока не указан</p>}</div></section>
  <section className={s.card}><MapPin aria-hidden="true"/><div><h2>Адрес</h2><p>{settings.address||'Адрес пока не указан'}</p></div></section>
  <section className={s.card}><Instagram aria-hidden="true"/><div><h2>Instagram</h2>{instagram?<a href={instagram} target="_blank" rel="noreferrer">{account?`@${account}`:'Открыть Instagram'}</a>:<p>Аккаунт пока не указан</p>}</div></section>
 </div></main></div>;
}
