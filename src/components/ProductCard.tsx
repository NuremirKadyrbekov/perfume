import Link from 'next/link';
import Image from 'next/image';
import { badgeLabels,type Product } from '@/lib/types';
import { money } from '@/lib/catalog';
import s from './Store.module.scss';
export function ProductCard({product:p,priority=false}:{product:Product;priority?:boolean}) {
 return <Link href={`/product/${p.slug}`} className={s.card}>
 <div className={s.cardImage}><div className={s.badges}>{p.badges.slice(0,2).map(b=><span key={b} className={b==='sale'||b==='discount'?s.badgePink:s.badge}>{badgeLabels[b]}</span>)}</div><Image src={p.images[0]||'/images/placeholder.svg'} alt={`${p.brand} ${p.name}`} fill sizes="(max-width: 560px) 46vw, (max-width: 1000px) 30vw, 280px" priority={priority}/><span className={s.discover}>Познакомиться с ароматом</span></div>
 <div className={s.cardBody}><span className={s.brandLabel}>{p.brand}</span><h3>{p.name}</h3><p>{p.short_description}</p><span className={s.volume}>{p.volume} · {p.concentration}</span><div className={s.prices}><strong>{money(p.price)}</strong>{p.old_price!==null&&<del>{money(p.old_price)}</del>}</div><span className={p.in_stock?s.inStock:s.outStock}>{p.in_stock?'В наличии':'Нет в наличии'}</span></div>
 </Link>;
}
export function ProductGrid({products,eager=false}:{products:Product[];eager?:boolean}) {return <div className={s.productGrid}>{products.map((p,i)=><ProductCard product={p} key={p.id} priority={eager&&i<2}/>)}</div>;}
