import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compositionItems} from '../src/lib/composition';
import {productSchema} from '../src/lib/validation';
import {demoProducts} from '../src/lib/demo';
test('состав разбивается по запятым, очищает пробелы и пропускает пустые и повторные компоненты',()=>{
 assert.deepEqual(compositionItems(' Бергамот,  ваниль , , Сандал, ВАНИЛЬ, белый  мускус, '),['Бергамот','ваниль','Сандал','белый мускус']);
 assert.deepEqual(compositionItems(undefined),[]);assert.deepEqual(compositionItems(' , , '),[]);
});
test('состав сохраняется одним нормализованным полем, старый запрос без поля остаётся допустимым',()=>{
 assert.equal(productSchema.parse({...demoProducts[0],composition:' Ваниль, , сандал, Ваниль '}).composition,'Ваниль, сандал');
 const {composition,...old}=demoProducts[0];assert.equal(productSchema.parse(old).composition,'');
});
test('длина проверяется до и после нормализации состава',()=>{
 assert.equal(productSchema.safeParse({...demoProducts[0],composition:'а'.repeat(2001)}).success,false);
 const input=Array.from({length:400},(_,i)=>`a${i}`).join(',');assert.ok(input.length<2000);
 assert.equal(productSchema.safeParse({...demoProducts[0],composition:input}).success,false);
});
