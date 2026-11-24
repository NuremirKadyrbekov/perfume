import {ProductBadge} from './BadgeProvider';
import {ProductLink} from './ProductLink';
import Image from 'next/image';
import { type Product } from '@/lib/types';
import { money } from '@/lib/catalog';
import s from './Store.module.scss';
export function ProductCard({product:p,priority=false}:{product:Product;priority?:boolean}) {
 return <ProductLink product={p} className={s.card}>
 <div className={s.cardImage}>{p.background_image&&<Image className={s.cardBackground} data-product-src={p.background_image} src={p.background_image} alt="" fill sizes="(max-width: 560px) 46vw, (max-width: 1000px) 30vw, 280px" priority={priority}/>}<div className={s.badges}>{p.badges.map(b=><ProductBadge key={b} badge={b} className={b==='sale'||b==='discount'?s.badgePink:s.badge}/>)}</div><Image className={s.cardForeground} data-product-src={p.images[0]||'/images/placeholder.svg'} src={p.images[0]||'/images/placeholder.svg'} alt={`${p.brand} ${p.name}`} fill sizes="(max-width: 560px) 46vw, (max-width: 1000px) 30vw, 280px" priority={priority}/><span className={s.discover}>Познакомиться с ароматом</span></div>
 <div className={s.cardBody}><span className={s.brandLabel}>{p.brand}</span><h3>{p.name}</h3><p>{p.short_description}</p>{(p.volume||p.concentration)&&<span className={s.volume}>{[p.volume,p.concentration].filter(Boolean).join(' · ')}</span>}{p.price!==null&&<div className={s.prices}><strong>{money(p.price)}</strong>{p.price!==null&&p.old_price!==null&&<del>{money(p.old_price)}</del>}</div>}<span className={p.in_stock?s.inStock:s.outStock}>{p.in_stock?'В наличии':'Нет в наличии'}</span></div>
 </ProductLink>;
}
export function ProductGrid({products,eager=false}:{products:Product[];eager?:boolean}) {return <div className={s.productGrid}>{products.map((p,i)=><ProductCard product={p} key={p.id} priority={eager&&i<2}/>)}</div>;}
