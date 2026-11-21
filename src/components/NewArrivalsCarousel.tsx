'use client';
import {useEffect,useRef,useState} from 'react';
import {AnimatePresence,motion,useReducedMotion} from 'motion/react';
import {Pause,Play} from 'lucide-react';
import s from './PalaceHome.module.scss';
export function NewArrivalsCarousel({children}:{children:React.ReactNode[]}) {
 const [index,setIndex]=useState(0),[paused,setPaused]=useState(false);
 const interaction=useRef({hover:false,focus:false});
 const reduced=useReducedMotion();const count=children.length,active=index%Math.max(1,count);
 useEffect(()=>{
  if(count<2||paused||reduced)return;
  const timer=window.setInterval(()=>{
   if(document.hidden||interaction.current.hover||interaction.current.focus)return;
   setIndex(i=>(i+1)%count);
  },8000);
  return()=>window.clearInterval(timer);
 },[count,paused,reduced]);
 if(!count)return null;
 return <div className={s.arrivalsCarousel} role="region" aria-label="Новинки, автоматическая смена товаров"
  onMouseEnter={()=>{interaction.current.hover=true;}} onMouseLeave={()=>{interaction.current.hover=false;}}
  onFocusCapture={()=>{interaction.current.focus=true;}} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))interaction.current.focus=false;}}>
  <div className={s.arrivalsViewport}><AnimatePresence initial={false} mode="wait"><motion.div key={active} className={s.arrivalSlide}
   initial={reduced?false:{opacity:0,x:24}} animate={{opacity:1,x:0}} exit={{opacity:0,x:reduced?0:-24}} transition={{duration:reduced?0:.45}}>{children[active]}</motion.div></AnimatePresence></div>
  {count>1&&<div className={s.arrivalsControls}><div className={s.arrivalsDots}>{children.map((_,i)=><button type="button" key={i} aria-label={`Показать новинку ${i+1}`} aria-pressed={active===i} onClick={()=>setIndex(i)}/>)}</div>{!reduced&&<button type="button" className={s.arrivalsPause} aria-label={paused?'Продолжить смену новинок':'Приостановить смену новинок'} onClick={()=>setPaused(p=>!p)}>{paused?<Play size={14}/>:<Pause size={14}/>}</button>}</div>}
 </div>;
}
