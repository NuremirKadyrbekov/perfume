import {test} from 'node:test';
import assert from 'node:assert/strict';
import sharp from 'sharp';
import {IMAGE_MAX_BYTES,IMAGE_TARGET_BYTES,ImageOptimizationError,optimizeImage} from '../src/lib/optimize-image';

function noise(width:number,height:number,channels:3|4) {
 const data=Buffer.alloc(width*height*channels);let state=42;
 for(let i=0;i<data.length;i++){state=(Math.imul(state,1664525)+1013904223)>>>0;data[i]=state>>>24;}
 return sharp(data,{raw:{width,height,channels}});
}

test('большое JPEG превращается в WebP до 100 КБ с пропорциями и пределом 1800 px',async()=>{
 const width=2600,height=1800,data=Buffer.alloc(width*height*3);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const i=(y*width+x)*3;data[i]=Math.round(x*255/(width-1));data[i+1]=Math.round(y*255/(height-1));data[i+2]=(x+y)%256;
 }
 const source=await sharp(data,{raw:{width,height,channels:3}}).jpeg({quality:90}).toBuffer();
 const result=await optimizeImage(source),metadata=await sharp(result.buffer).metadata();
 assert.equal(metadata.format,'webp');assert.ok(result.buffer.length<=IMAGE_TARGET_BYTES);
 assert.equal(result.width,1800);assert.ok(Math.abs(result.width/result.height-width/height)<.002);
 assert.equal(metadata.width,result.width);assert.equal(metadata.height,result.height);
});

test('сохраняются прозрачность и ориентация, удаляются EXIF и ICC, маленькое фото не увеличивается',async()=>{
 const width=240,height=360,data=Buffer.alloc(width*height*4);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const i=(y*width+x)*4;data[i]=90;data[i+1]=120;data[i+2]=170;data[i+3]=y<120?0:y<240?128:255;
 }
 const source=await sharp(data,{raw:{width,height,channels:4}}).withMetadata({orientation:6}).png().toBuffer();
 const result=await optimizeImage(source),metadata=await sharp(result.buffer).metadata(),stats=await sharp(result.buffer).stats();
 assert.equal(result.width,360);assert.equal(result.height,240);assert.equal(metadata.hasAlpha,true);
 assert.equal(stats.channels.at(-1)?.min,0);assert.equal(stats.channels.at(-1)?.max,255);
 assert.equal(metadata.exif,undefined);assert.equal(metadata.icc,undefined);assert.equal(metadata.orientation,undefined);
 assert.ok(result.buffer.length<=IMAGE_TARGET_BYTES);
});

test('100 КБ — мягкая цель: детальное фото допускается до 500 КБ без чрезмерного уменьшения',async()=>{
 const source=await noise(512,512,3).png().toBuffer();
 const result=await optimizeImage(source);
 assert.ok(result.buffer.length>IMAGE_TARGET_BYTES);assert.ok(result.buffer.length<=IMAGE_MAX_BYTES);
 assert.equal(result.width,512);assert.equal(result.height,512);
});

test('неподходящее изображение не выдаётся, если даже качественный минимум превышает 500 КБ',async()=>{
 const source=await noise(1100,1100,4).png().toBuffer();
 await assert.rejects(optimizeImage(source),(error:unknown)=>error instanceof ImageOptimizationError&&error.code==='IMAGE_TOO_LARGE'&&error.message.includes('500 КБ'));
});

test('WebP и AVIF также проходят обработку без увеличения исходного размера в пикселях',async()=>{
 for(const format of ['webp','avif'] as const){
  const source=await sharp({create:{width:120,height:80,channels:3,background:'#c65a23'}}).toFormat(format).toBuffer();
  const result=await optimizeImage(source),metadata=await sharp(result.buffer).metadata();
  assert.equal(metadata.format,'webp');assert.equal(result.width,120);assert.equal(result.height,80);
  assert.ok(result.buffer.length<=IMAGE_MAX_BYTES);
 }
});

test('повреждённые файлы и SVG отклоняются до загрузки в хранилище',async()=>{
 for(const source of [Buffer.from('not an image'),Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><rect width="20" height="20"/></svg>')]){
  await assert.rejects(optimizeImage(source),(error:unknown)=>error instanceof ImageOptimizationError&&error.code==='INVALID_IMAGE');
 }
});
