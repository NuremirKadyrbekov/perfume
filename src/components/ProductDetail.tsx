import Link from 'next/link';
import {Gallery} from './Gallery';
import {WhatsAppButton} from './WhatsAppButton';
import {badgeLabels,genderLabels,type Product,type Settings,type Category} from '@/lib/types';
import {money} from '@/lib/catalog';
import s from './ProductPage.module.scss';
export function ProductDetail({product:p,settings,categories,preview=false}:{product:Product;settings:Settings;categories:Category[];preview?:boolean}) {
 const discount=p.price!==null&&p.old_price!==null&&p.old_price>p.price?Math.round((p.old_price-p.price)/p.old_price*100):null;
 const specs=[['Для кого',p.gender?genderLabels[p.gender]:''],['Объём',p.volume],['Концентрация',p.concentration],['Страна',p.country]].filter(([,v])=>v);
 const selectedCategories=categories.filter(c=>p.category_ids.includes(c.id));
 return <div className={s.product}>
  <Gallery images={p.images} name={`${p.brand} ${p.name}`} appearance="client"/>
  <div className={s.info}>
   <p className={s.brand}>{p.brand}</p><h1>{p.name}</h1>
   {p.badges.length>0&&<div className={s.badges}>{p.badges.map(b=><span key={b} className={`${s.badge} ${s[b]}`}>{b==='discount'&&discount!==null?`Скидка −${discount}%`:badgeLabels[b]}</span>)}</div>}
   <span className={p.in_stock?s.inStock:s.outStock}>{p.in_stock?'В наличии':'Нет в наличии'}</span>
   {p.price!==null&&<div className={s.prices}><strong>{money(p.price)}</strong>{discount!==null&&<del>{money(p.old_price)}</del>}</div>}
   {(p.short_description||p.description)&&<section className={s.description} aria-label="Описание аромата">{p.short_description&&<p>{p.short_description}</p>}{p.description&&p.description!==p.short_description&&<p>{p.description}</p>}</section>}
   {specs.length>0&&<dl className={s.specs}>{specs.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
   {selectedCategories.length>0&&<div className={s.categories} aria-label="Категории аромата">{selectedCategories.map(c=><Link href={`/catalog?category=${encodeURIComponent(c.id)}`} key={c.id}>{c.name}</Link>)}</div>}
   {!preview&&<WhatsAppButton phone={settings.whatsapp} name={`${p.brand} ${p.name}`} slug={p.slug}/>}
  </div>
 </div>;
}
