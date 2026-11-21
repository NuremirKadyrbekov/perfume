'use client';
import {useEffect,useRef} from 'react';
import {useReducedMotion} from 'motion/react';
import s from './PalaceHome.module.scss';
export function PopularRail({children,count}:{children:React.ReactNode;count:number}) {
 const rail=useRef<HTMLDivElement>(null);
 const interaction=useRef({hover:false,focus:false,pointer:false,resumeAt:0});
 const reduced=useReducedMotion();
 useEffect(()=>{
  const node=rail.current;if(!node||reduced||count<2)return;
  let frame=0,last=0,direction=1,maxScroll=0,position=0;
  function tick(now:number){
   frame=requestAnimationFrame(tick);
   const state=interaction.current;
   if(document.hidden||state.hover||state.focus||state.pointer||now<state.resumeAt){last=0;return;}
   if(!last)position=node!.scrollLeft;
   const delta=last?Math.min(now-last,50):0;last=now;
   const next=Math.max(0,Math.min(maxScroll,position+direction*delta*.024));
   position=next;node!.scrollLeft=next;
   if((direction===1&&next>=maxScroll-1)||(direction===-1&&next<=1)){
    direction*=-1;state.resumeAt=now+1100;last=0;
   }
  }
  const measure=()=>{
   maxScroll=Math.max(0,node.scrollWidth-node.clientWidth);
   if(maxScroll>1&&!frame)frame=requestAnimationFrame(tick);
   if(maxScroll<=1&&frame){cancelAnimationFrame(frame);frame=0;last=0;}
  };
  const observer=new ResizeObserver(measure);observer.observe(node);measure();
  return()=>{cancelAnimationFrame(frame);observer.disconnect();};
 },[count,reduced]);
 const pause=()=>{interaction.current.resumeAt=performance.now()+4000;};
 const release=()=>{interaction.current.pointer=false;pause();};
 return <div ref={rail} className={s.collectionRail} tabIndex={0} role="region" aria-label="Популярные ароматы, горизонтальная прокрутка"
  onMouseEnter={()=>{interaction.current.hover=true;}} onMouseLeave={()=>{interaction.current.hover=false;interaction.current.pointer=false;pause();}}
  onFocusCapture={()=>{interaction.current.focus=true;}} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget)){interaction.current.focus=false;pause();}}}
  onPointerDown={()=>{interaction.current.pointer=true;}} onPointerUp={release} onPointerCancel={release} onWheel={pause}
 >{children}</div>;
}
