'use client';
import {useEffect,useState} from 'react';
import {BadgeProvider} from './BadgeProvider';
import {useAdminCache,useAdminCacheRevision} from './AdminCacheProvider';
import {AdminRequestCancelled} from '@/lib/admin-cache';
import {systemBadges} from '@/lib/badges';
import type {BadgeDefinition} from '@/lib/types';
export function AdminBadgeRegistry({children}:{children:React.ReactNode}){
 const cache=useAdminCache(),revision=useAdminCacheRevision();
 const [badges,setBadges]=useState<BadgeDefinition[]>(()=>cache.peek('badges')?.value.data as BadgeDefinition[]||systemBadges);
 const [loading,setLoading]=useState(!cache.peek('badges')),[error,setError]=useState('');
 useEffect(()=>{
  let active=true;setLoading(!cache.peek('badges'));setError('');
  cache.load('badges').then(result=>{if(active)setBadges(result.data as BadgeDefinition[]);})
   .catch(e=>{if(active&&!(e instanceof AdminRequestCancelled)&&!(e instanceof Error&&e.name==='AbortError'))setError(e instanceof Error?e.message:'Не удалось загрузить бейджи');})
   .finally(()=>{if(active)setLoading(false);});
  return()=>{active=false;};
 },[cache,revision]);
 return <BadgeProvider badges={badges} loading={loading} error={error}>{children}</BadgeProvider>;
}
