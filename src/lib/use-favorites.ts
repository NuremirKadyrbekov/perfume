'use client';
import {useEffect,useState} from 'react';
import {FAVORITES_KEY,MAX_FAVORITES,readFavoriteIds} from './catalog-state';
export function useFavorites() {
 const [ids,setIds]=useState<string[]>([]),[ready,setReady]=useState(false),[error,setError]=useState('');
 useEffect(()=>{
  try{setIds(readFavoriteIds(localStorage.getItem(FAVORITES_KEY)));}catch{setError('Избранное доступно только до закрытия страницы: сохранение в браузере отключено.');}
  setReady(true);
  const sync=(event:StorageEvent)=>{if(event.key===FAVORITES_KEY||event.key===null)setIds(readFavoriteIds(event.newValue));};
  window.addEventListener('storage',sync);return()=>window.removeEventListener('storage',sync);
 },[]);
 function toggle(id:string) {
  if(!ready)return;
  if(!ids.includes(id)&&ids.length>=MAX_FAVORITES){setError(`В избранном можно сохранить до ${MAX_FAVORITES} ароматов.`);return;}
  const next=ids.includes(id)?ids.filter(value=>value!==id):[...ids,id];
  setIds(next);setError('');
  try{localStorage.setItem(FAVORITES_KEY,JSON.stringify(next));}catch{setError('Не удалось сохранить избранное в браузере. Оно доступно до закрытия страницы.');}
 }
 return {ids,ready,toggle,error};
}
