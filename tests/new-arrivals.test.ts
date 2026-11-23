import {test} from 'node:test';
import assert from 'node:assert/strict';
import {alternateNewArrivals} from '../src/lib/new-arrivals';
import type {Gender} from '../src/lib/types';
const item=(id:string,gender:Gender|null)=>({id,gender});
const ids=(products:ReturnType<typeof item>[])=>alternateNewArrivals(products).map(p=>p.id);
test('новинки чередуются с мужского, сохраняя порядок внутри групп',()=>{
 const products=[item('w1','women'),item('w2','women'),item('m1','men'),item('m2','men')];
 assert.deepEqual(ids(products),['m1','w1','m2','w2']);
 assert.equal(products[0].id,'w1');
});
test('после окончания группы показываются оставшиеся, без повторов',()=>{
 assert.deepEqual(ids([item('m1','men'),item('m2','men'),item('m3','men'),item('w1','women')]),['m1','w1','m2','m3']);
 assert.deepEqual(ids([item('w1','women'),item('w2','women'),item('m1','men')]),['m1','w1','w2']);
 assert.deepEqual(ids([item('m1','men'),item('m2','men')]),['m1','m2']);
 assert.deepEqual(ids([item('w1','women'),item('w2','women')]),['w1','w2']);
 assert.deepEqual(ids([]),[]);
});
test('унисекс и товары без назначения остаются доступными после чередования',()=>{
 assert.deepEqual(ids([item('u','unisex'),item('w','women'),item('n',null),item('m','men')]),['m','w','u','n']);
 assert.deepEqual(ids([item('u','unisex'),item('n',null)]),['u','n']);
});
