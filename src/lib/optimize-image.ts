import sharp from 'sharp';

export const IMAGE_TARGET_BYTES=100*1024;
export const IMAGE_MAX_BYTES=500*1024;
const MAX_EDGE=1800;
const MIN_EDGE=1000;

export class ImageOptimizationError extends Error {
 constructor(public readonly code:'INVALID_IMAGE'|'IMAGE_TOO_LARGE',message:string){super(message);this.name='ImageOptimizationError';}
}

export async function optimizeImage(input:Buffer) {
 try {
  const image=sharp(input,{limitInputPixels:40000000});
  const metadata=await image.metadata();
  if(!['jpeg','png','webp','heif','avif'].includes(metadata.format||''))throw new Error('Unsupported image format');
  // Decode and orient once. Raw pixels also remove EXIF, GPS and other metadata.
  const normalized=await image.rotate().resize(MAX_EDGE,MAX_EDGE,{fit:'inside',withoutEnlargement:true}).toColourspace('srgb').raw().toBuffer({resolveWithObject:true});
  const {width,height,channels}=normalized.info;
  const originalEdge=Math.max(width,height);
  const edges=[originalEdge,...[1440,1200,MIN_EDGE].filter(edge=>edge<originalEdge)];
  let best:{buffer:Buffer;width:number;height:number;quality:number}|undefined;
  for(const [index,edge] of edges.entries()) {
   // Stay above the quality/resolution floor instead of forcing every photo to 100 KB.
   const qualities=index===0?[84,78,72]:[80,72];
   for(const quality of qualities) {
    const output=await sharp(normalized.data,{raw:{width,height,channels}})
     .resize(edge,edge,{fit:'inside',withoutEnlargement:true})
     .webp({quality,alphaQuality:100,effort:4}).toBuffer({resolveWithObject:true});
    const candidate={buffer:output.data,width:output.info.width,height:output.info.height,quality};
    if(candidate.buffer.byteLength<=IMAGE_TARGET_BYTES)return candidate;
    if(candidate.buffer.byteLength<=IMAGE_MAX_BYTES&&(!best||candidate.buffer.byteLength<best.buffer.byteLength))best=candidate;
   }
  }
  if(best)return best;
  throw new ImageOptimizationError('IMAGE_TOO_LARGE','Не удалось уменьшить изображение до 500 КБ с сохранением качества. Выберите другое фото или уменьшите его размер.');
 }catch(error){
  if(error instanceof ImageOptimizationError)throw error;
  throw new ImageOptimizationError('INVALID_IMAGE','Не удалось прочитать изображение. Выберите корректный JPG, PNG, WebP или AVIF.');
 }
}
