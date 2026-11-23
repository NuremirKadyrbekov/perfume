import {test} from 'node:test';
import assert from 'node:assert/strict';
import {filterDemo,parseFilters,whatsappLink,money} from '../src/lib/catalog';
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
test('назначение фильтруется независимо от категорий и вместе с поиском, ценой и наличием',()=>{
 const products=[
  {...demoProducts[0],name:'Atlas',gender:'men' as const,price:100,in_stock:true},
  {...demoProducts[0],name:'Atlas',gender:'women' as const,price:100,in_stock:true},
  {...demoProducts[0],name:'Atlas',gender:'unisex' as const,price:100,in_stock:true},
  {...demoProducts[0],gender:null},
  {...demoProducts[0],gender:'men' as const,published:false},
 ];
 assert.equal(filterDemo(products,{}).count,4);
 for(const gender of ['men','women','unisex'])assert.equal(filterDemo(products,{gender}).count,1);
 assert.equal(filterDemo(products,{gender:'invalid'}).count,4);
 assert.equal(filterDemo(products,{gender:'men',q:'atlas',category:products[0].category_ids[0],min:'50',max:'200',stock:'true',badge:'popular'}).count,1);
 assert.equal(filterDemo(products,{gender:'men',min:'150'}).count,0);
});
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

test('товар создаётся без цен и дополнительных характеристик',()=>{
 const {price,old_price,description,volume,concentration,country,sort_order,popularity,...basic}=demoProducts[0];
 const result=productSchema.parse(basic);
 assert.equal(result.price,null);assert.equal(result.old_price,null);
 assert.equal(result.description,'');assert.equal(result.volume,'');assert.equal(result.concentration,'');
 assert.equal(result.sort_order,0);assert.equal(result.popularity,0);
 assert.equal(productSchema.safeParse({...basic,old_price:100}).success,false);
 assert.equal(productSchema.safeParse({...basic,price:0,old_price:null}).success,true);
});
test('пустая цена не считается нулевой и идёт последней при сортировке',()=>{
 const items=[{...demoProducts[0],price:null,old_price:null},{...demoProducts[1],price:0},{...demoProducts[2],price:100}];
 assert.equal(money(null),'Цена по запросу');assert.equal(money(0),'0 сом');
 assert.equal(filterDemo(items,{}).count,3);
 assert.equal(filterDemo(items,{min:'0'}).count,2);
 assert.equal(filterDemo(items,{max:'50'}).count,1);
 assert.deepEqual(filterDemo(items,{sort:'price-asc'}).products.map(p=>p.price),[0,100,null]);
 assert.deepEqual(filterDemo(items,{sort:'price-desc'}).products.map(p=>p.price),[100,0,null]);
});
test('назначение аромата выбирается отдельно от категорий и обязательно для новых товаров',()=>{
 const {id,gender,...fresh}=demoProducts[0];
 assert.equal(productSchema.safeParse(fresh).success,false);
 for(const gender of ['men','women','unisex'] as const){
  const value=productSchema.parse({...fresh,category_ids:[],gender});
  assert.equal(value.gender,gender);assert.deepEqual(value.category_ids,[]);
 }
 assert.equal(productSchema.safeParse({...fresh,gender:'invalid'}).success,false);
 assert.equal(productSchema.parse({...fresh,id}).gender,null);
});
