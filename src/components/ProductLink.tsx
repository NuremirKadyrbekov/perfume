'use client';
import {useState} from 'react';
import Link from 'next/link';
import type {Product} from '@/lib/types';
import {ProductModal} from './ProductModal';
type Props={product:Product;children:React.ReactNode;className?:string;'aria-label'?:string};
export function ProductLink({product,children,className,'aria-label':label}:Props) {
 const [open,setOpen]=useState(false);
 return <><Link href={`/product/${product.slug}`} prefetch={false} className={className} aria-label={label} aria-haspopup="dialog" onClick={event=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();setOpen(true);
 }}>{children}</Link>{open&&<ProductModal product={product} onClose={()=>setOpen(false)}/>}</>;
}
