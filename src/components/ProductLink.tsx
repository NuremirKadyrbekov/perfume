'use client';
import {useState} from 'react';
import Link from 'next/link';
import type {Product} from '@/lib/types';
import {selectProductImageSources} from '@/lib/product-image-reuse';
import {ProductModal} from './ProductModal';
type Props={product:Product;children:React.ReactNode;className?:string;'aria-label'?:string};
export function ProductLink({product,children,className,'aria-label':label}:Props) {
 const [imageSources,setImageSources]=useState<Record<string,string>|null>(null);
 return <><Link href={`/product/${product.slug}`} prefetch={false} className={className} aria-label={label} aria-haspopup="dialog" onClick={event=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  const root=event.currentTarget;
  const images=Array.from(root.ownerDocument.querySelectorAll<HTMLImageElement>('img[data-product-src]'));
  setImageSources(selectProductImageSources(images.map(image=>({
   originalSrc:image.dataset.productSrc||'',
   // Optimized img.src is the largest srcset fallback, not necessarily the downloaded file.
   currentSrc:image.currentSrc||(!image.srcset?image.src:''),
   complete:image.complete,naturalWidth:image.naturalWidth,
  })),[product.images[0]||'/images/placeholder.svg',product.background_image]));
 }}>{children}</Link>{imageSources&&<ProductModal product={product} imageSources={imageSources} onClose={()=>setImageSources(null)}/>}</>;
}
