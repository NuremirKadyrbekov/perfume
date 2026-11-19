import type {Metadata} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {getProduct,getRelated,getSite} from '@/lib/data';
import {Header,Footer} from '@/components/Chrome';
import {ProductDetail} from '@/components/ProductDetail';
import {ProductGrid} from '@/components/ProductCard';
import {siteUrl} from '@/lib/config';
import s from '@/components/Store.module.scss';
export const dynamic='force-dynamic';
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata> {
 const p=await getProduct((await params).slug);if(!p)return {title:'Аромат не найден',robots:{index:false}};
 return {title:`${p.brand} ${p.name}`,description:p.short_description,alternates:{canonical:`/product/${p.slug}`},openGraph:{title:`${p.brand} ${p.name}`,description:p.short_description,images:p.images[0]?[p.images[0]]:[]}};
}
export default async function ProductPage({params}:Props) {
 const p=await getProduct((await params).slug);if(!p)notFound();
 const [{settings,categories},related]=await Promise.all([getSite(),getRelated(p)]);
 const jsonLd={'@context':'https://schema.org','@type':'Product',name:p.name,brand:{'@type':'Brand',name:p.brand},description:p.short_description,image:p.images.map(i=>new URL(i,siteUrl).href),url:`${siteUrl}/product/${p.slug}`,offers:{'@type':'Offer',priceCurrency:'KGS',price:p.price,availability:p.in_stock?'https://schema.org/InStock':'https://schema.org/OutOfStock',url:`${siteUrl}/product/${p.slug}`}};
 return <><Header settings={settings}/><main id="main" className={s.main}><div className={s.breadcrumb}><Link href="/">Главная</Link><span>/</span><Link href="/catalog">Каталог</Link><span>/</span><span>{p.name}</span></div><ProductDetail product={p} settings={settings} categories={categories}/>{related.length>0&&<section className={s.section}><div className={s.sectionHeading}><h2>Возможно, вам понравятся</h2><Link href="/catalog" className={s.textLink}>Все ароматы</Link></div><ProductGrid products={related}/></section>}</main><Footer settings={settings}/><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd).replace(/</g,'\\u003c')}}/></>;
}
