'use client';
import {GenderBadge} from './GenderBadge';
import {ProductComposition} from './ProductComposition';
import {ProductBadge} from './BadgeProvider';
import {useEffect,useId,useRef,useState} from 'react';
import Image from 'next/image';
import {motion,useReducedMotion} from 'motion/react';
import {X} from './Icons';
import {type Product} from '@/lib/types';
import {palaceFont} from '@/lib/palace-font';
import {WhatsAppButton} from './WhatsAppButton';
import {useStoreWhatsApp} from './StoreContactProvider';
import s from './ProductModal.module.scss';
export function ProductModal({product:p,onClose,imageSources={}}:{product:Product;onClose:()=>void;imageSources?:Record<string,string>}) {
 const dialog=useRef<HTMLDialogElement>(null),titleId=useId();
 const [active,setActive]=useState(0);const reduced=useReducedMotion();
 const images=p.images.length?p.images:['/images/placeholder.svg'];
 const phone=useStoreWhatsApp();

 useEffect(()=>{
  const node=dialog.current;if(!node)return;
  const focused=document.activeElement instanceof HTMLElement?document.activeElement:null;
  const previousOverflow=document.body.style.overflow;
  node.showModal();document.body.style.overflow='hidden';
  return()=>{node.close();document.body.style.overflow=previousOverflow;if(focused?.isConnected)focused.focus({preventScroll:true});};
 },[]);
 const discount=p.price!==null&&p.old_price!==null&&p.old_price>p.price?Math.round((p.old_price-p.price)/p.old_price*100):null;
 const description=p.description.trim();const summary=p.short_description.trim();
 // Strict Mode reopens the dialog before the cleanup's queued close event arrives.
 // Only dismiss React state when the native dialog is still closed.
 return <dialog ref={dialog} className={`${s.dialog} ${palaceFont.variable}`} aria-labelledby={titleId} onCancel={e=>{e.preventDefault();onClose();}} onClose={e=>{if(!e.currentTarget.open)onClose();}} onClick={e=>{if(e.target===e.currentTarget)onClose();}}>
  <header className={s.header}><div><p className={s.brand}>{p.brand}</p><h2 id={titleId}>{p.name}</h2></div><button type="button" autoFocus className={s.close} aria-label="Закрыть товар" onClick={onClose}><X/></button></header>
  <motion.div className={s.body} initial={reduced?false:{opacity:0,y:10}} animate={{opacity:1,y:0}} transition={{duration:.2}}>
   <div className={s.photo} role="group" aria-label="Изображение товара">
    {p.background_image&&<div className={s.photoBackdrop}><Image src={imageSources[p.background_image]||p.background_image} unoptimized={Boolean(imageSources[p.background_image])} alt="" fill sizes="(max-width: 600px) 90vw, 520px" className={s.photoBackground}/></div>}
    <Image src={imageSources[images[active]]||images[active]} unoptimized={Boolean(imageSources[images[active]])} alt={`${p.brand} ${p.name} — фото ${active+1}`} fill sizes="(max-width: 600px) 90vw, 520px" priority className={s.bottleImage}/>
    <div className={s.photoTop}>
     {p.badges.length>0&&<div className={s.badges}>{p.badges.map(b=><ProductBadge key={b} badge={b} discount={discount} className={`${s.badge} ${s[b]||''}`}/>)}</div>}
     {p.gender&&<div className={s.genderBadge}><GenderBadge gender={p.gender} compact/></div>}
    </div>
    <span className={p.in_stock?s.inStock:s.outStock}>{p.in_stock?'В наличии':'Нет в наличии'}</span>
   </div>
   {images.length>1&&<div className={s.thumbnails} aria-label="Фотографии товара">{images.map((src,i)=><button type="button" key={`${src}-${i}`} onClick={()=>setActive(i)} aria-label={`Показать фото ${i+1}`} aria-pressed={i===active}><Image src={imageSources[src]||src} unoptimized={Boolean(imageSources[src])} alt="" fill sizes="64px"/></button>)}</div>}
   <div className={s.details}>
   <section className={s.description} aria-label="Описание аромата">{summary&&<p>{summary}</p>}{description&&description!==summary&&<p>{description}</p>}{!summary&&!description&&<p className={s.emptyDescription}>Описание пока не добавлено.</p>}</section>
   <ProductComposition value={p.composition}/>
   </div>
  </motion.div>
  <footer className={s.actions}><WhatsAppButton phone={phone} name={`${p.brand} ${p.name}`} slug={p.slug}/></footer>
 </dialog>;
}
