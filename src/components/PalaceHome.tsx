'use client';
import {ProductBadge} from './BadgeProvider';
import {useState} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {motion,useReducedMotion} from 'motion/react';
import {ProductLink} from './ProductLink';
import {PopularRail} from './PopularRail';
import {GenderBadge} from './GenderBadge';
import {BrandWordmark} from './BrandWordmark';
import {NewArrivalsCarousel} from './NewArrivalsCarousel';
import {PalaceDialog} from './PalaceDialog';
import {ChevronRight} from './Icons';
import {type Product,type Settings} from '@/lib/types';
import {money} from '@/lib/catalog';
import {splitLastWord} from '@/lib/palace';
import s from './PalaceHome.module.scss';

function SectionHeading({title,href}:{title:string;href:string}) {
 const {bold,light}=splitLastWord(title);
 return <div className={s.sectionHeading}><h2><strong>{bold}</strong>{light&&<> <span>{light}</span></>}</h2><motion.div whileTap={{scale:.95}}><Link href={href} className={s.seeAll}>Все <ChevronRight aria-hidden="true"/></Link></motion.div></div>;
}
function CollectionCard({product:p,index}:{product:Product;index:number}) {
 const reduced=useReducedMotion();
 return <motion.article className={s.collectionCard} initial={reduced?false:{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{duration:.55,delay:reduced?0:.32+Math.min(index,5)*.07,ease:[.22,1,.36,1],scale:{duration:.12,delay:0}}} whileTap={{scale:.98}}><ProductLink product={p} aria-label={`${p.brand} ${p.name}`}>
 <div className={s.cardScene}>{p.background_image&&<Image data-product-src={p.background_image} src={p.background_image} alt="" fill sizes="(min-width: 616px) 202px, 33vw" priority={index<3} className={s.sceneImage}/>}</div>
 <div className={s.bottle}><Image data-product-src={p.images[0]||'/images/placeholder.svg'} src={p.images[0]||'/images/placeholder.svg'} alt={`${p.brand} ${p.name}`} fill sizes="(min-width: 616px) 150px, 25vw" priority={index<3}/></div>
 {p.gender&&<div className={s.collectionGender}><GenderBadge gender={p.gender} compact/></div>}
 <div className={s.collectionCaption}><h3>{p.name}</h3><p>{p.brand}</p></div>
 </ProductLink></motion.article>;
}
function NewProductCard({product:p}:{product:Product}) {
 const discount=p.price!==null&&p.old_price!==null&&p.old_price>p.price?Math.round((p.old_price-p.price)/p.old_price*100):null;
 return <motion.article className={s.popularCard} whileTap={{scale:.985}}><ProductLink product={p}>
  <div className={s.popularImage}><Image data-product-src={p.images[0]||'/images/placeholder.svg'} src={p.images[0]||'/images/placeholder.svg'} alt={`${p.brand} ${p.name}`} fill sizes="(min-width: 616px) 240px, 25vw"/></div>
  <div className={s.popularInfo}>
   <h3>{p.name}</h3>
   {p.short_description&&<p className={s.newDescription}>{p.short_description}</p>}
   {p.badges.length>0&&<div className={s.newBadges}>{p.badges.map(b=><ProductBadge key={b} badge={b} discount={discount} className={`${s.newBadge} ${s['newBadge_'+b]||''}`}/>)}</div>}
   <div className={s.newFooter}>
    <GenderBadge gender={p.gender}/>
    {p.price!==null&&<div className={s.price}><strong>{money(p.price)}</strong>{discount!==null&&<del>{money(p.old_price)}</del>}</div>}
   </div>
  </div>
 </ProductLink></motion.article>;
}
export function PalaceHome({settings,popularProducts,newProducts}:{settings:Settings;popularProducts:Product[];newProducts:Product[]}) {
 const [menu,setMenu]=useState(false);
 const reduced=useReducedMotion();
 const popularTitle=!settings.featured_title||/^featured(?: collection)?$/i.test(settings.featured_title.trim())?'Популярные':settings.featured_title;
 const newTitle=!settings.home_popular_title||/^popular(?: products)?$/i.test(settings.home_popular_title.trim())?'Новинки':settings.home_popular_title;
 const phrase=!settings.hero_note||settings.hero_note==='Ароматы, в которые влюбляются'?'Аромат, который становится вашим':settings.hero_note;
 const reveal={initial:reduced?false:{opacity:0,y:14},animate:{opacity:1,y:0},transition:{duration:.65,ease:[.22,1,.36,1] as const}};
 return <><main id="main" className={s.main}>
 <header className={s.header}><motion.button whileTap={{scale:.9}} className={s.menuButton} onClick={()=>setMenu(true)} aria-label="Открыть меню" aria-expanded={menu}><svg viewBox="0 0 48 40" fill="none" aria-hidden="true"><path d="M9 6H41M4 20H45M14 34H36" stroke="currentColor" strokeWidth="7" strokeLinecap="round"/></svg></motion.button>
 <motion.div {...reveal} className={s.homeBrand}><Image className={s.homeSymbol} src="/images/brand/hayat-symbol.png" width={140} height={140} alt="" priority/><h1 className={s.storeName}><BrandWordmark name={settings.home_name||'Hayat Parfume'} classic uniform/></h1><motion.p className={s.brandPhrase} initial={reduced?false:{opacity:0,y:6}} animate={{opacity:1,y:0}} transition={{duration:.65,delay:reduced?0:.2}}>{phrase}</motion.p></motion.div></header>
 <motion.section {...reveal} transition={{...reveal.transition,delay:reduced?0:.18}} className={s.featured} aria-label={popularTitle}><SectionHeading title={popularTitle} href="/catalog?badge=popular"/>
 {popularProducts.length>0?<PopularRail count={popularProducts.length}>{popularProducts.map((p,i)=><CollectionCard product={p} key={p.id} index={i}/>)}</PopularRail>:<p className={s.empty}>Популярные ароматы скоро появятся.</p>}</motion.section>
 <motion.section {...reveal} transition={{...reveal.transition,delay:reduced?0:.34}} className={s.popular} aria-label={newTitle}><SectionHeading title={newTitle} href="/catalog?badge=new"/><div className={s.popularList}>{newProducts.length>0?<NewArrivalsCarousel>{newProducts.map(p=><NewProductCard product={p} key={p.id}/>)}</NewArrivalsCarousel>:<p className={s.empty}>Новинки скоро появятся.</p>}</div></motion.section>
 </main>
 <PalaceDialog open={menu} onClose={()=>setMenu(false)} label="Меню"><nav className={s.drawerNav} onClick={()=>setMenu(false)}><Link href="/">Главная</Link><Link href="/catalog">Каталог</Link><Link href="/favorites">Избранное</Link><Link href="/contacts">Контакты</Link><Link href="/admin" className={s.adminLink}>Вход для администратора</Link></nav></PalaceDialog>
 </>;
}
