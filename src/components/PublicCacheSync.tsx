'use client';
import {PUBLIC_DATA_FRESH_MS} from '@/lib/cache-policy';
import {useEffect} from 'react';
import {useRouter} from 'next/navigation';
import {catalogCache,PUBLIC_DATA_CHANGED,PUBLIC_DATA_STORAGE_KEY} from '@/lib/catalog-cache';
/** Refresh persistent layouts on return; never poll or cache an admin session. */
export function PublicCacheSync(){
 const router=useRouter();
 useEffect(()=>{
  let checked=Date.now();
  const refresh=()=>{checked=Date.now();router.refresh();};
  const focus=()=>{if(document.visibilityState==='visible'&&Date.now()-checked>=PUBLIC_DATA_FRESH_MS)refresh();};
  const storage=(event:StorageEvent)=>{
   if(event.key!==PUBLIC_DATA_STORAGE_KEY)return;
   catalogCache.clear();window.dispatchEvent(new Event(PUBLIC_DATA_CHANGED));
  };
  window.addEventListener('focus',focus);document.addEventListener('visibilitychange',focus);
  window.addEventListener('storage',storage);window.addEventListener(PUBLIC_DATA_CHANGED,refresh);
  return()=>{window.removeEventListener('focus',focus);document.removeEventListener('visibilitychange',focus);window.removeEventListener('storage',storage);window.removeEventListener(PUBLIC_DATA_CHANGED,refresh);};
 },[router]);
 return null;
}
