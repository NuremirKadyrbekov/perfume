import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFavoriteIds,readCatalogParams,catalogParams,activeFilterCount} from '../src/lib/catalog-state';
import {filterDemo} from '../src/lib/catalog';
import {demoProducts} from '../src/lib/demo';
test('избранное переживает повреждённые данные и исключает чужие значения',()=>{
 const id=demoProducts[0].id;
 assert.deepEqual(readFavoriteIds('broken json'),[]);
 assert.deepEqual(readFavoriteIds('{"id":"x"}'),[]);
 assert.deepEqual(readFavoriteIds(JSON.stringify([id,id,4,null,'not-uuid'])),[id]);
});
test('параметры сохраняют фильтры и представление без посторонних полей',()=>{
 const state=readCatalogParams(new URLSearchParams('q=rose&category=floral&stock=true&view=favorites&unexpected=x'));
 assert.equal(state.view,'favorites');assert.equal(state.filters.sort,'popular');
 const next=readCatalogParams(catalogParams(state.filters,state.view));
 assert.deepEqual(next,state);
 assert.equal(catalogParams(state.filters,state.view).has('unexpected'),false);
 assert.equal(readCatalogParams(new URLSearchParams('view=updates')).view,'catalog');
});
test('счётчик считает цену диапазоном, поиск и сортировка не считаются фильтрами',()=>{
 assert.equal(activeFilterCount({q:'rose',sort:'new',min:'0',max:'1000',category:'floral',stock:'true'}),3);
 assert.equal(activeFilterCount({q:'rose',sort:'new'}),0);
});
test('поиск находит краткое и подробное описание',()=>{
 const product={...demoProducts[0],short_description:'Уникальный аккорд',description:'Мягкий бархатистый шлейф'};
 assert.equal(filterDemo([product],{q:'уникальный'}).count,1);
 assert.equal(filterDemo([product],{q:'бархатистый'}).count,1);
});
test('назначение сохраняется в URL и учитывается в фильтрах',()=>{
 const state=readCatalogParams(new URLSearchParams('gender=women&q=rose&category=floral&page=2'));
 assert.equal(state.filters.gender,'women');
 assert.deepEqual(readCatalogParams(catalogParams(state.filters)),state);
 assert.equal(activeFilterCount({gender:'women'}),1);
 assert.equal(activeFilterCount({gender:'invalid'}),0);
 assert.equal(readCatalogParams(new URLSearchParams('gender=invalid')).filters.gender,undefined);
 assert.equal(catalogParams({...state.filters,gender:''}).has('gender'),false);
});
