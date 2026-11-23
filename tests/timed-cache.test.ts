import {test} from 'node:test';
import assert from 'node:assert/strict';
import {TimedCache} from '../src/lib/timed-cache';
import {catalogCacheKey} from '../src/lib/catalog-cache';

test('данные свежие 200 секунд; устаревшая копия остаётся доступна до обновления',async()=>{
 let now=0,calls=0;const cache=new TimedCache<number>(undefined,50,600_000,()=>now);
 const fetcher=async()=>++calls;
 assert.equal(await cache.load('a',fetcher),1);
 now=199_999;assert.equal(await cache.load('a',fetcher),1);assert.equal(calls,1);
 now=200_000;assert.deepEqual(cache.peek('a'),{value:1,fresh:false});assert.equal(calls,1);
 assert.equal(await cache.load('a',fetcher),2);
});
test('одинаковые одновременные запросы и повторный mount используют одну загрузку',async()=>{
 const cache=new TimedCache<number>();let calls=0;
 let resolve!:(value:number)=>void;
 const fetcher=()=>{calls++;return new Promise<number>(r=>{resolve=r;});};
 const first=cache.load('a',fetcher),second=cache.load('a',fetcher);
 await Promise.resolve();assert.equal(calls,1);resolve(42);
 assert.deepEqual(await Promise.all([first,second]),[42,42]);
 assert.equal(await cache.load('a',fetcher),42);assert.equal(calls,1);
});
test('ошибка не кешируется и не удаляет старые данные',async()=>{
 let now=0;const cache=new TimedCache<number>(200_000,50,600_000,()=>now);cache.seed('a',1);
 now=201_000;await assert.rejects(cache.load('a',async()=>{throw new Error('offline');}));
 assert.deepEqual(cache.peek('a'),{value:1,fresh:false});
 assert.equal(await cache.load('a',async()=>2),2);
});
test('кеш ограничен 50 результатами, вытесняет наименее используемый',()=>{
 const cache=new TimedCache<number>();for(let i=0;i<50;i++)cache.seed(String(i),i);
 cache.peek('0');cache.seed('50',50);
 assert.equal(cache.peek('1'),undefined);assert.equal(cache.peek('0')?.value,0);assert.equal(cache.peek('50')?.value,50);
});
test('неиспользуемые записи удаляются через 10 минут',()=>{
 let now=0;const cache=new TimedCache<number>(200_000,50,600_000,()=>now);cache.seed('a',1);cache.seed('b',2);
 now=599_999;cache.peek('a');now=600_000;
 assert.equal(cache.peek('b'),undefined);assert.equal(cache.peek('a')?.value,1);
});
test('сброс не позволяет старому запросу восстановить кеш после сохранения админом',async()=>{
 const cache=new TimedCache<number>();let resolve!:(value:number)=>void;
 const pending=cache.load('a',()=>new Promise<number>(r=>{resolve=r;}));await Promise.resolve();
 cache.clear();await cache.load('a',async()=>2);resolve(1);await pending;
 assert.equal(cache.peek('a')?.value,2);
});
test('старый SSR-ответ не продлевает TTL более свежих данных',()=>{
 let now=100;const cache=new TimedCache<number>(200_000,50,600_000,()=>now);cache.seed('a',2);
 now=200;cache.seed('a',1,50);assert.equal(cache.peek('a')?.value,2);
});
test('принудительное обновление обходит TTL',async()=>{
 const cache=new TimedCache<number>();cache.seed('a',1);
 assert.equal(await cache.load('a',async()=>2,true),2);
});
test('ключ учитывает фильтры и избранное; порядок ID и формат чисел не создают дубликаты',()=>{
 const key=catalogCacheKey({gender:'men',min:'100',page:'1'},'favorites',['b','a']);
 assert.equal(key,catalogCacheKey({page:'01',min:'100.0',gender:'men'},'favorites',['a','b','a']));
 assert.notEqual(key,catalogCacheKey({gender:'women',min:'100'},'favorites',['a','b']));
 assert.notEqual(key,catalogCacheKey({gender:'men',min:'100'},'favorites',['a']));
 assert.notEqual(key,catalogCacheKey({gender:'men',min:'100'},'catalog'));
});
