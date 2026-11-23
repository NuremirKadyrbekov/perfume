import {test} from 'node:test';
import assert from 'node:assert/strict';
import {catalogGenders,visibleGenderCategories,normalizeGenderCategory} from '../src/lib/gender-categories';
import {defaultSettings} from '../src/lib/demo';
import {settingsSchema} from '../src/lib/validation';
import type {Category} from '../src/lib/types';
const categories:Category[]=[{id:'10000000-0000-4000-8000-000000000001',slug:'floral',name:'Цветочные',image:'',sort_order:0},{id:'10000000-0000-4000-8000-000000000002',slug:'wood',name:'Древесные',image:'',sort_order:1}];
const settings={gender_categories:{men:[categories[1].id],women:[categories[0].id],unisex:[]}};
test('категории отдельно для каждого пола, все показывают полный список',()=>{
 assert.deepEqual(catalogGenders.map(g=>g.value),['men','women','unisex','all']);
 assert.deepEqual(visibleGenderCategories(categories,settings,'men'),[categories[1]]);
 assert.deepEqual(visibleGenderCategories(categories,settings,'women'),[categories[0]]);
 assert.deepEqual(visibleGenderCategories(categories,settings,'unisex'),[]);
 assert.deepEqual(visibleGenderCategories(categories,settings,'all'),categories);
 assert.deepEqual(visibleGenderCategories(categories,defaultSettings,'men'),categories);
});
test('невидимая категория сбрасывается без потери остальных фильтров',()=>{
 const filters={gender:'men',category:'floral',page:'3',q:'rose',stock:'true'};
 assert.deepEqual(normalizeGenderCategory(filters,categories,settings),{...filters,category:'',page:'1'});
 const all={...filters,gender:'all'};
 assert.deepEqual(normalizeGenderCategory(all,categories,settings),all);
 assert.deepEqual(visibleGenderCategories(categories,{gender_categories:{men:['deleted'],women:null,unisex:null}},'men'),[]);
});
test('настройки валидируются и сохраняют разницу между всеми и пустым выбором',()=>{
 assert.deepEqual(settingsSchema.parse({...defaultSettings,...settings}).gender_categories,settings.gender_categories);
 assert.equal(settingsSchema.safeParse({...defaultSettings,gender_categories:{men:['bad'],women:null,unisex:[]}}).success,false);
 const {gender_categories,...old}=defaultSettings;
 assert.deepEqual(settingsSchema.parse(old).gender_categories,gender_categories);
});
