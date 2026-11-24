'use client';
import {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {Plus,X} from './Icons';
import {useBadgeRegistry} from './BadgeProvider';
import {useAdminCache} from './AdminCacheProvider';
import {invalidateClientCatalog} from '@/lib/catalog-cache';
import a from './Admin.module.scss';
import s from './BadgePicker.module.scss';
export function BadgePicker({value,onChange,disabled=false}:{value:string[];onChange:(value:string[])=>void;disabled?:boolean}){
 const {badges,loading,error:registryError}=useBadgeRegistry(),cache=useAdminCache();
 const [mounted,setMounted]=useState(false),[open,setOpen]=useState(false),[label,setLabel]=useState(''),[saving,setSaving]=useState(false),[error,setError]=useState('');
 const dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{setMounted(true);},[]);
 useEffect(()=>{
  const node=dialog.current;if(!node)return;
  const stop=(event:KeyboardEvent)=>{if(event.key==='Escape'||event.key==='Tab')event.stopPropagation();};
  node.addEventListener('keydown',stop);return()=>node.removeEventListener('keydown',stop);
 },[mounted]);
 useEffect(()=>{const node=dialog.current;if(!node)return;if(open&&!node.open)node.showModal();if(!open&&node.open)node.close();},[open,mounted]);
 const close=()=>{if(!saving)setOpen(false);};
 async function create(event:React.FormEvent){
  event.preventDefault();event.stopPropagation();if(saving||!label.trim())return;
  setSaving(true);setError('');
  try{
   const result=await cache.mutate('badges','POST',{label});
   if(!('data' in result)||Array.isArray(result.data)||!('label' in result.data))throw new Error('Некорректный ответ сервера');
   if(value.length<20&&!value.includes(result.data.id))onChange([...value,result.data.id]);
   invalidateClientCatalog();setOpen(false);setLabel('');
  }catch(e){setError(e instanceof Error?e.message:'Не удалось создать бейдж');}
  finally{setSaving(false);}
 }
 const definitions=[...badges,...value.filter(id=>!badges.some(b=>b.id===id)).map(id=>({id,label:'Недоступный бейдж',sort_order:100}))];
 return <><div className={s.heading}><h4>Бейджи</h4><button type="button" className={a.secondary} disabled={disabled} aria-label="Добавить бейдж" onClick={()=>{setLabel('');setError('');setOpen(true);}}><Plus size={18}/></button></div>
 <div className={a.checkGrid}>{definitions.map(b=><label key={b.id} className={a.checkbox}><input type="checkbox" checked={value.includes(b.id)} disabled={disabled||(!value.includes(b.id)&&value.length>=20)} onChange={e=>onChange(e.target.checked?[...value,b.id]:value.filter(id=>id!==b.id))}/>{b.label}</label>)}</div>
 {loading&&<p className={a.hint} role="status">Загружаем бейджи…</p>}{registryError&&<p role="alert" className={a.error}>{registryError}</p>}
 {mounted&&createPortal(<dialog ref={dialog} className={s.dialog} aria-label="Новый бейдж" onClose={e=>{if(!e.currentTarget.open)setOpen(false);}} onCancel={e=>{e.preventDefault();close();}} onClick={e=>{if(e.target===e.currentTarget)close();}}>
  <form onSubmit={create}><header><h2>Новый бейдж</h2><button type="button" className={a.iconButton} disabled={saving} aria-label="Закрыть создание бейджа" onClick={close}><X size={22}/></button></header>
   <div className={s.body}><p>Бейдж станет доступен для всех товаров. На карточках он появится после назначения и сохранения товара.</p><label>Название бейджа<input autoFocus required maxLength={40} placeholder="Например, Хит продаж" value={label} onChange={e=>setLabel(e.target.value)} disabled={saving}/></label>{error&&<p role="alert" className={a.error}>{error}</p>}</div>
   <footer><button type="submit" className={a.primary} disabled={saving||!label.trim()}>{saving?'Создаём…':'Создать бейдж'}</button></footer>
  </form>
 </dialog>,document.body)}</>;
}
