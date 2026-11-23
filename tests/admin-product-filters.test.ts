import {test} from 'node:test';
import assert from 'node:assert/strict';
import {adminProductFiltersSchema} from '../src/lib/admin-product-filters';
import {AdminDataCache,adminRequestKey} from '../src/lib/admin-cache';
const category='10000000-0000-4000-8000-000000000001';
test('фильтры админки принимают каждый пол и UUID категории, пустые значения показывают все',()=>{
 assert.deepEqual(adminProductFiltersSchema.parse({}),{gender:'',category:''});
 for(const gender of ['men','women','unisex'])assert.deepEqual(adminProductFiltersSchema.parse({gender,category}),{gender,category});
 assert.equal(adminProductFiltersSchema.safeParse({gender:'unknown',category}).success,false);
 assert.equal(adminProductFiltersSchema.safeParse({gender:'men',category:'woody'}).success,false);
 assert.equal(adminProductFiltersSchema.safeParse({category:'not-a-uuid'}).success,false);
});
test('пол и категория не смешивают кешированные результаты при одинаковом поиске',async()=>{
 let calls=0;const cache=new AdminDataCache(async()=>{calls++;return {data:[],count:0};});
 const view={search:'rose',published:'true',page:2,gender:'men',category};
 const keys=[adminRequestKey('products',view),adminRequestKey('products',{...view,gender:'women'}),adminRequestKey('products',{...view,category:''}),adminRequestKey('products',{...view,category:'10000000-0000-4000-8000-000000000002'})];
 assert.equal(new Set(keys).size,4);
 for(let round=0;round<2;round++)for(const key of keys)await cache.load(key);
 assert.equal(calls,4);
 const params=new URLSearchParams(keys[0].split('?')[1]);assert.equal(params.get('gender'),'men');assert.equal(params.get('category'),category);assert.equal(params.get('q'),'rose');assert.equal(params.get('published'),'true');assert.equal(params.get('page'),'2');
});
test('выбор пола и категории сохраняется при уходе в другой раздел, сброс возвращает общий ключ',()=>{
 const cache=new AdminDataCache();const view={search:'rose',published:'false',page:3,gender:'women',category};
 cache.setView('products',view);cache.setView('banners',{search:'',published:'',page:1});
 assert.deepEqual(cache.getView('products'),view);
 assert.equal(adminRequestKey('products',{search:'',published:'',page:1,gender:'',category:''}),adminRequestKey('products'));
});
