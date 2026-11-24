import {TimedCache} from './timed-cache';
import type {Product,Category,Banner,Settings,BadgeDefinition} from './types';
export type AdminSection='products'|'categories'|'banners'|'settings'|'badges';
export type AdminEntity=Product|Category|Banner|Settings|BadgeDefinition;
export type AdminResult={data:AdminEntity[];count?:number};
export type AdminView={search:string;published:string;page:number;gender?:string;category?:string};
export const ADMIN_CACHE_SYNC_KEY='hayat-admin-cache-change';
const sections:AdminSection[]=['products','categories','banners','settings','badges'];
export class AdminApiError extends Error {constructor(message:string,public status:number){super(message);}}
export class AdminRequestCancelled extends Error {}
export type AdminResponse=AdminResult|{data:AdminEntity}|{ok:boolean};
export type AdminTransport=(key:string,method:string,body?:unknown,signal?:AbortSignal)=>Promise<AdminResponse>;
export async function adminTransport(key:string,method='GET',body?:unknown,signal?:AbortSignal):Promise<AdminResponse>{
 const response=await fetch(`/api/admin/${key}`,{method,headers:body?{'Content-Type':'application/json'}:undefined,body:body?JSON.stringify(body):undefined,cache:'no-store',signal});
 const result=await response.json();
 if(!response.ok)throw new AdminApiError(result.error||'Ошибка запроса',response.status);
 return result;
}
export function adminRequestKey(section:string,view:Partial<AdminView>={}){
 if(section!=='products')return section;
 const params=new URLSearchParams({q:(view.search||'').slice(0,100),published:['true','false'].includes(view.published||'')?view.published!:'',page:String(Math.max(1,Math.min(10000,Math.floor(Number(view.page)||1))))});
 if(['men','women','unisex'].includes(view.gender||''))params.set('gender',view.gender!);
 if(view.category)params.set('category',view.category);
 return `${section}?${params}`;
}
export function affectedAdminSections(section:AdminSection):AdminSection[]{
 return section==='categories'?['categories','products','settings']:[section];
}
/** Instance belongs to one mounted authenticated shell, never a global/server cache. */
export class AdminDataCache {
 private stores=new Map(sections.map(section=>[section,new TimedCache<AdminResult>(undefined,section==='products'?40:1)]));
 private generations=new Map(sections.map(section=>[section,0]));
 private controllers=new Map(sections.map(section=>[section,new Set<AbortController>()]));
 private listeners=new Set<()=>void>();
 private views=new Map<string,AdminView>();
 private revision=0;
 constructor(private transport:AdminTransport=adminTransport,private unauthorized=()=>{},private changed:(section:AdminSection)=>void=()=>{}){}
 subscribe=(listener:()=>void)=>{this.listeners.add(listener);return()=>{this.listeners.delete(listener);};};
 getRevision=()=>this.revision;
 getView(section:string):AdminView{return this.views.get(section)||{search:'',published:'',page:1};}
 setView(section:string,view:AdminView){this.views.set(section,{...view});}
 private section(key:string){const section=key.split('?')[0] as AdminSection;if(!this.stores.has(section))throw new Error('Неизвестный раздел');return section;}
 peek(key:string){return this.stores.get(this.section(key))!.peek(key);}
 async load(key:string,force=false):Promise<AdminResult>{
  const section=this.section(key),generation=this.generations.get(section);
  const result=await this.stores.get(section)!.load(key,async()=>{
   if(generation!==this.generations.get(section))throw new AdminRequestCancelled();
   const controller=new AbortController();this.controllers.get(section)!.add(controller);
   try{const response=await this.call(key,'GET',undefined,controller.signal);if(!('data' in response)||!Array.isArray(response.data))throw new Error('Некорректный ответ сервера');return {data:response.data,count:'count' in response?response.count:undefined};}
   finally{this.controllers.get(section)!.delete(controller);}
  },force);
  if(generation!==this.generations.get(section))throw new AdminRequestCancelled();
  return result;
 }
 async mutate(section:AdminSection,method:string,body:unknown){
  const result=await this.call(section,method,body);
  this.invalidate(section);this.changed(section);return result;
 }
 private async call(key:string,method:string,body?:unknown,signal?:AbortSignal){
  try{return await this.transport(key,method,body,signal);}
  catch(error){if(error instanceof AdminApiError&&error.status===401){this.clear();this.unauthorized();}throw error;}
 }
 invalidate(section:AdminSection){for(const affected of affectedAdminSections(section))this.reset(affected);this.notify();}
 clear(){for(const section of sections)this.reset(section);this.views.clear();this.notify();}
 private reset(section:AdminSection){
  this.generations.set(section,this.generations.get(section)!+1);
  this.stores.get(section)!.clear();
  for(const controller of this.controllers.get(section)!)controller.abort();this.controllers.get(section)!.clear();
 }
 private notify(){this.revision++;for(const listener of this.listeners)listener();}
}
