import {test} from 'node:test';
import assert from 'node:assert/strict';
import {filterDemo,parseFilters,whatsappLink} from '../src/lib/catalog';
import {demoProducts} from '../src/lib/demo';
import {productSchema,bannerSchema,statusSchema} from '../src/lib/validation';
test('скрытые товары недоступны, отсутствие не скрывает товар',()=>{
 const products=[{...demoProducts[0],published:false},{...demoProducts[1],in_stock:false}];
 assert.equal(filterDemo(products,{}).count,1);
 assert.equal(filterDemo(products,{stock:'true'}).count,0);
});
test('поиск, категории, цены, бейджи и сортировка комбинируются',()=>{
 const result=filterDemo(demoProducts,{q:'tom ford',min:'18000',max:'20000',sort:'price-asc'});
 assert.deepEqual(result.products.map(p=>p.name),['Lost Cherry','Oud Wood']);
 assert.ok(filterDemo(demoProducts,{badge:'sale'}).products.every(p=>p.badges.includes('sale')));
 assert.ok(filterDemo(demoProducts,{category:demoProducts[0].category_ids[0]}).products.every(p=>p.category_ids.includes(demoProducts[0].category_ids[0])));
});
test('некорректные фильтры нормализуются',()=>{assert.equal(parseFilters({page:'-5',min:'NaN'}).page,1);assert.equal(parseFilters({min:'NaN'}).min,undefined);});
test('WhatsApp содержит название и URL, без номера кнопка не создаётся',()=>{
 const link=whatsappLink('+996 555 123 456','Libre','https://shop.test/product/libre')!;
 assert.ok(link.startsWith('https://wa.me/996555123456?'));assert.ok(decodeURIComponent(link).includes('Libre'));assert.equal(whatsappLink(''),null);
});
test('цены и внутренние ссылки валидируются',()=>{
 assert.equal(productSchema.safeParse({...demoProducts[0],old_price:1}).success,false);
 assert.equal(bannerSchema.safeParse({title:'x',subtitle:'',image:'',button_text:'x',href:'//evil.test',published:true,sort_order:0}).success,false);
 assert.equal(statusSchema.safeParse({id:demoProducts[0].id}).success,false);
 assert.equal(statusSchema.safeParse({id:demoProducts[0].id,published:false,in_stock:true}).success,true);
});
