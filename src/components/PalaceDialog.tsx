'use client';
import {useEffect,useRef} from 'react';
import {motion,useReducedMotion} from 'motion/react';
import {X} from './Icons';
import s from './PalaceHome.module.scss';
export function PalaceDialog({open,onClose,label,children}:{open:boolean;onClose:()=>void;label:string;children:React.ReactNode}) {
 const dialog=useRef<HTMLDialogElement>(null);const reduced=useReducedMotion();
 useEffect(()=>{
  const node=dialog.current;if(!node)return;
  if(open&&!node.open)node.showModal();
  if(!open&&node.open)node.close();
  if(!open)return;
  const previous=document.body.style.overflow;document.body.style.overflow='hidden';
  return()=>{document.body.style.overflow=previous;};
 },[open]);
 return <dialog ref={dialog} aria-label={label} className={s.dialog} onClose={onClose} onClick={e=>{if(e.target===e.currentTarget)onClose();}}><motion.div initial={false} animate={{opacity:open?1:0,y:open?0:12}} transition={{duration:reduced?0:.2}}><header><h2>{label}</h2><button type="button" onClick={onClose} className={s.closeButton} aria-label="Закрыть"><X/></button></header>{children}</motion.div></dialog>;
}
