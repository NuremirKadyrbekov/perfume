import {test} from 'node:test';
import assert from 'node:assert/strict';
import {selectProductImageSources,type LoadedProductImage} from '../src/lib/product-image-reuse';
const image=(originalSrc:string,currentSrc:string,naturalWidth=384,complete=true):LoadedProductImage=>({originalSrc,currentSrc,naturalWidth,complete});
test('окно получает точные URL фото и фона, выбранные браузером для карточки',()=>{
 const photo='https://cdn.example.test/perfume.webp',background='https://cdn.example.test/background.webp';
 const selected=selectProductImageSources([image(photo,'/_next/image?url=perfume&w=384&q=75'),image(background,'/_next/image?url=background&w=640&q=75')],[photo,background]);
 assert.deepEqual(selected,{[photo]:'/_next/image?url=perfume&w=384&q=75',[background]:'/_next/image?url=background&w=640&q=75'});
});
test('из уже загруженных вариантов выбирается более крупный, без смешивания товаров',()=>{
 assert.deepEqual(selectProductImageSources([image('photo','small',128),image('other','other-url',1200),image('photo','large',640),image('photo','medium',384)],['photo']),{photo:'large'});
 assert.deepEqual(selectProductImageSources([image('old-url','old-cached')],['new-url']),{});
});
test('незагруженные и сломанные изображения не подменяются srcset fallback; текущая загрузка переиспользуется',()=>{
 assert.deepEqual(selectProductImageSources([image('photo','',0,false),image('photo','broken',0,true)],['photo']),{});
 assert.deepEqual(selectProductImageSources([image('photo','in-flight',0,false)],['photo']),{photo:'in-flight'});
 assert.deepEqual(selectProductImageSources([image('photo','ready',384),image('photo','in-flight',0,false)],['photo']),{photo:'ready'});
});
