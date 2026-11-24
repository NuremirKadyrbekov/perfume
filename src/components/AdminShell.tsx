'use client';
import {createContext,useCallback,useContext,useEffect,useRef,useState} from 'react';
import {usePathname,useRouter} from 'next/navigation';
import {AdminHeader,AdminNavbar} from './AdminChrome';
import {AdminBadgeRegistry} from './AdminBadgeRegistry';
import {AdminSkeleton} from './AdminSkeleton';
import {AdminCacheProvider,useAdminCache,notifyAdminLogout} from './AdminCacheProvider';
import {adminRequestKey} from '@/lib/admin-cache';
import {palaceFont} from '@/lib/palace-font';
import s from './Admin.module.scss';
const NavigationContext=createContext<(dirty:boolean)=>void>(()=>{});
export const useAdminNavigation=()=>useContext(NavigationContext);
export function AdminShell({userId,...props}:{userId:string;email:string;children:React.ReactNode}) {
 return <AdminCacheProvider key={userId}><AdminBadgeRegistry><AdminShellContent {...props}/></AdminBadgeRegistry></AdminCacheProvider>;
}
function AdminShellContent({email,children}:{email:string;children:React.ReactNode}) {
 const cache=useAdminCache();
 const pathname=usePathname(),router=useRouter();const section=pathname.split('/')[2]||'products';
 const dirty=useRef(false);const [pending,setPending]=useState(''),[error,setError]=useState('');
 const setDirty=useCallback((value:boolean)=>{dirty.current=value;},[]);
 useEffect(()=>{setPending('');setError('');},[pathname]);
 function navigate(event:React.MouseEvent<HTMLAnchorElement>) {
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  if(dirty.current&&!window.confirm('Перейти без сохранения изменений?')){event.preventDefault();return;}
  const target=new URL(event.currentTarget.href).pathname.split('/')[2]||'products';
  if(target!==section)setPending(cache.peek(adminRequestKey(target,cache.getView(target)))?'':target);
 }
 function prefetch(section:string){void cache.load(adminRequestKey(section,cache.getView(section))).catch(()=>{});}
 async function logout(){
  if(dirty.current&&!window.confirm('Выйти без сохранения изменений?'))return;
  try{const response=await fetch('/api/auth/logout',{method:'POST'});if(!response.ok)throw new Error();cache.clear();notifyAdminLogout();router.replace('/login');router.refresh();}catch{setError('Не удалось выйти. Попробуйте ещё раз.');}
 }
 const waiting=Boolean(pending&&pending!==section);
 return <NavigationContext.Provider value={setDirty}><div className={`${s.shell} ${palaceFont.variable}`}><main id="main" className={s.workspace}><AdminHeader email={email} onLogout={logout} onNavigate={navigate} onPrefetch={prefetch}/>{error&&<p className={s.error} role="alert">{error}</p>}{waiting?<AdminSkeleton section={pending}/>:children}</main><AdminNavbar section={pending||section} onNavigate={navigate} onPrefetch={prefetch}/></div></NavigationContext.Provider>;
}
