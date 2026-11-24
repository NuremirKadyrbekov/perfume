'use client';
import {createContext,useContext,useEffect,useState,useSyncExternalStore} from 'react';
import Link from 'next/link';
import {useRouter} from 'next/navigation';
import {ADMIN_CACHE_SYNC_KEY,AdminDataCache,adminTransport,type AdminSection} from '@/lib/admin-cache';
const Context=createContext<AdminDataCache|null>(null);
function broadcast(value:object){try{localStorage.setItem(ADMIN_CACHE_SYNC_KEY,JSON.stringify({...value,nonce:`${Date.now()}-${Math.random()}`}));}catch{/* Session data never depends on localStorage. */}}
export function notifyAdminLogout(){broadcast({logout:true});}
export function AdminCacheProvider({children}:{children:React.ReactNode}){
 const router=useRouter();const [locked,setLocked]=useState(false);
 const [cache]=useState(()=>new AdminDataCache(adminTransport,()=>{setLocked(true);router.replace('/login');router.refresh();},section=>broadcast({section})));
 useEffect(()=>{
  const sync=(event:StorageEvent)=>{
   if(event.key!==ADMIN_CACHE_SYNC_KEY||!event.newValue)return;
   try{
    const value=JSON.parse(event.newValue);
    if(value.logout){cache.clear();setLocked(true);router.replace('/login');router.refresh();}
    else if(['products','categories','banners','settings','badges'].includes(value.section))cache.invalidate(value.section as AdminSection);
   }catch{/* Ignore unrelated or malformed events. */}
  };
  window.addEventListener('storage',sync);
  return()=>{window.removeEventListener('storage',sync);cache.clear();};
 },[cache,router]);
 return <Context.Provider value={cache}>{locked?<div role="status">Сессия завершена. <Link href="/login">Войти снова</Link></div>:children}</Context.Provider>;
}
export function useAdminCache(){const cache=useContext(Context);if(!cache)throw new Error('AdminCacheProvider is required');return cache;}
export function useAdminCacheRevision(){const cache=useAdminCache();return useSyncExternalStore(cache.subscribe,cache.getRevision,()=>0);}
