'use client';
import {createContext,useContext} from 'react';
import type {BadgeDefinition} from '@/lib/types';
import {systemBadges,badgeText,isSystemBadge} from '@/lib/badges';
import s from './ProductBadge.module.scss';
const Context=createContext({badges:systemBadges,loading:false,error:''});
export function BadgeProvider({badges=systemBadges,loading=false,error='',children}:{badges?:BadgeDefinition[];loading?:boolean;error?:string;children:React.ReactNode}){return <Context.Provider value={{badges,loading,error}}>{children}</Context.Provider>;}
export const useBadgeDefinitions=()=>useContext(Context).badges;
export const useBadgeRegistry=()=>useContext(Context);
export function ProductBadge({badge,discount,className=''}:{badge:string;discount?:number|null;className?:string}){
 const definitions=useBadgeDefinitions();
 return <span className={`${className} ${isSystemBadge(badge)?'':s.custom}`}>{badgeText(badge,definitions,discount)}</span>;
}
