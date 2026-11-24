export type LoadedProductImage={originalSrc:string;currentSrc:string;complete:boolean;naturalWidth:number};
/** Choose the largest already-present variant; never generate a new optimizer URL. */
export function selectProductImageSources(images:Iterable<LoadedProductImage>,originals:string[]):Record<string,string>{
 const allowed=new Set(originals.filter(Boolean)),selected=new Map<string,{url:string;width:number}>();
 for(const image of images){
  if(!allowed.has(image.originalSrc)||!image.currentSrc||(image.complete&&image.naturalWidth===0))continue;
  const previous=selected.get(image.originalSrc);
  if(!previous||image.naturalWidth>previous.width)selected.set(image.originalSrc,{url:image.currentSrc,width:image.naturalWidth});
 }
 return Object.fromEntries([...selected].map(([src,image])=>[src,image.url]));
}
