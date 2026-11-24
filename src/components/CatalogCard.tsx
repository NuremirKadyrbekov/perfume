'use client';
import {ProductBadge} from './BadgeProvider';
import {ProductLink} from './ProductLink';
import {GenderBadge} from './GenderBadge';
import Image from 'next/image';
import {motion,useReducedMotion} from 'motion/react';
import {Heart} from './Icons';
import {type Product} from '@/lib/types';
import {money} from '@/lib/catalog';
import s from './PalaceCatalog.module.scss';
export function CatalogCard({product:p,favorite,onFavorite,canFavorite=true,priority=false}:{product:Product;favorite:boolean;onFavorite:()=>void;canFavorite?:boolean;priority?:boolean}) {
 const reduced=useReducedMotion();
 const discount=p.price!==null&&p.old_price!==null&&p.old_price>p.price?Math.round((p.old_price-p.price)/p.old_price*100):null;
 return <motion.article className={s.card} initial={reduced?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:.22}}>
  <ProductLink className={s.cardLink} product={p}>
   <div className={s.productImage}>
    {p.background_image&&<div className={s.cardBackdrop}><Image className={s.cardBackground} data-product-src={p.background_image} src={p.background_image} alt="" fill sizes="(max-width: 600px) 46vw, (max-width: 1100px) 30vw, 280px"/></div>}
    <Image className={s.bottleImage} data-product-src={p.images[0]||'/images/placeholder.svg'} src={p.images[0]||'/images/placeholder.svg'} alt={`${p.brand} ${p.name}`} fill priority={priority} sizes="(max-width: 600px) 46vw, (max-width: 1100px) 30vw, 280px"/>
    <div className={s.badges}>{p.badges.map(b=><ProductBadge key={b} badge={b} discount={discount} className={`${s.badge} ${s[b]||''}`}/>)}</div>
   </div>
   <div className={`${s.cardInfo} ${p.price===null?s.withoutPrice:''}`}><h2>{p.name}</h2><span className={s.productBrand}>{p.brand}</span>{p.gender&&<div className={s.catalogGender}><GenderBadge gender={p.gender} compact/></div>}{p.price!==null&&<div className={s.prices}><strong className={discount!==null?s.salePrice:undefined}>{money(p.price)}</strong>{discount!==null&&<del>{money(p.old_price)}</del>}</div>}<span className={p.in_stock?s.inStock:s.outStock}>{p.in_stock?'В наличии':'Нет в наличии'}</span></div>
  </ProductLink>
  <motion.button type="button" className={`${s.favoriteButton} ${favorite?s.isFavorite:''}`} aria-label={`${favorite?'Убрать из избранного':'В избранное'}: ${p.name}`} aria-pressed={favorite} disabled={!canFavorite} onClick={onFavorite} whileTap={reduced?undefined:{scale:.8}}><Heart fill={favorite?'currentColor':'none'}/></motion.button>
 </motion.article>;
}
