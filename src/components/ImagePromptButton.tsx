'use client';
import {useEffect,useRef,useState} from 'react';
import {Check,Sparkles,X} from './Icons';
import {Copy} from 'lucide-react';
import a from './Admin.module.scss';
import s from './ImagePromptButton.module.scss';
export function ImagePromptButton({prompt,disabled=false}:{prompt:string;disabled?:boolean}) {
 const [open,setOpen]=useState(false),[copied,setCopied]=useState(false),[copying,setCopying]=useState(false),[error,setError]=useState('');
 const dialog=useRef<HTMLDialogElement>(null),text=useRef<HTMLTextAreaElement>(null);
 useEffect(()=>{
  const node=dialog.current;if(!node)return;
  // Keep the enclosing product editor's Escape/Tab handlers out of this dialog.
  const stop=(event:KeyboardEvent)=>{if(event.key==='Escape'||event.key==='Tab')event.stopPropagation();};
  node.addEventListener('keydown',stop);
  return()=>node.removeEventListener('keydown',stop);
 },[]);
 useEffect(()=>{
  const node=dialog.current;if(!node)return;
  if(open&&!node.open)node.showModal();
  if(!open&&node.open)node.close();
  if(!open||document.body.style.overflow==='hidden')return;
  const previous=document.body.style.overflow;document.body.style.overflow='hidden';
  return()=>{document.body.style.overflow=previous;};
 },[open]);
 async function copy(){
  setCopying(true);setError('');
  try{await navigator.clipboard.writeText(prompt);setCopied(true);}
  catch{setCopied(false);text.current?.focus();text.current?.select();setError('Не удалось скопировать автоматически. Текст выделен — скопируйте его через Ctrl+C или ⌘C.');}
  finally{setCopying(false);}
 }
 return <><button type="button" className={a.secondary} disabled={disabled} onClick={()=>{setCopied(false);setError('');setOpen(true);}}><Sparkles size={17}/>Промпт</button>
 <dialog ref={dialog} className={s.dialog} aria-label="Промпт для фото товара" onClose={e=>{if(!e.currentTarget.open)setOpen(false);}} onCancel={e=>{e.preventDefault();setOpen(false);}} onKeyDown={e=>{if(e.key==='Escape'||e.key==='Tab')e.stopPropagation();}} onClick={e=>{if(e.target===e.currentTarget)setOpen(false);}}>
  <header className={s.header}><div><span>Фото для каталога</span><h2>Промпт для ИИ</h2></div><button type="button" className={a.iconButton} aria-label="Закрыть промпт" onClick={()=>setOpen(false)}><X size={22}/></button></header>
  <div className={s.body}><p className={s.hint}>Скопируйте текст и отправьте его ИИ вместе с фотографией оригинального флакона.</p><textarea ref={text} readOnly value={prompt} className={s.text} aria-label="Полный текст промпта"/></div>
  <footer className={s.footer}>{error&&<p className={s.error} role="alert">{error}</p>}<button type="button" className={a.primary} onClick={copy} disabled={copying}>{copied?<Check size={18}/>:<Copy size={18}/>}<span aria-live="polite">{copying?'Копируем…':copied?'Скопировано':'Скопировать весь промпт'}</span></button></footer>
 </dialog></>;
}
