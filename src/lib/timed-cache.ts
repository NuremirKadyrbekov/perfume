import {PUBLIC_DATA_FRESH_MS} from './cache-policy';
/** Bounded, demand-driven cache. Stale values remain available during refresh. */
export class TimedCache<T> {
 private values=new Map<string,{value:T;at:number;used:number}>();
 private pending=new Map<string,Promise<T>>();
 constructor(private ttl=PUBLIC_DATA_FRESH_MS,private limit=50,private retention=600_000,private now=Date.now){}
 peek(key:string){
  const now=this.now();this.prune(now);
  const entry=this.values.get(key);if(!entry)return;
  entry.used=now;this.values.delete(key);this.values.set(key,entry);
  return {value:entry.value,fresh:now-entry.at<this.ttl};
 }
 seed(key:string,value:T,at=this.now()){
  this.prune(this.now());const previous=this.values.get(key);
  if(previous&&previous.at>at)return;
  this.values.delete(key);this.values.set(key,{value,at,used:this.now()});
  while(this.values.size>this.limit)this.values.delete(this.values.keys().next().value!);
 }
 load(key:string,fetcher:()=>Promise<T>,force=false):Promise<T>{
  const pending=this.pending.get(key);if(pending)return pending;
  const cached=this.peek(key);if(!force&&cached?.fresh)return Promise.resolve(cached.value);
  // A clear during a request must prevent its result from repopulating the cache.
  const request=Promise.resolve().then(fetcher).then(value=>{
   if(this.pending.get(key)===request)this.seed(key,value);
   return value;
  }).finally(()=>{if(this.pending.get(key)===request)this.pending.delete(key);});
  this.pending.set(key,request);return request;
 }
 clear(){this.values.clear();this.pending.clear();}
 private prune(now:number){for(const [key,entry] of this.values)if(now-entry.used>=this.retention)this.values.delete(key);}
}
