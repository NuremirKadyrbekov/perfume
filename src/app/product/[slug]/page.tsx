import type {Metadata,Viewport} from 'next';
import Link from 'next/link';
import {notFound} from 'next/navigation';
import {getProduct,getRelated,getSite} from '@/lib/data';
import {BadgeProvider} from '@/components/BadgeProvider';
import {ClientHeader} from '@/components/ClientHeader';
import {ClientNavbar} from '@/components/ClientNavbar';
import {ChevronLeft} from '@/components/Icons';
import {palaceFont} from '@/lib/palace-font';
import {StoreContactProvider} from '@/components/StoreContactProvider';
import {ProductDetail} from '@/components/ProductDetail';
import {RelatedProducts} from '@/components/RelatedProducts';
import {siteUrl} from '@/lib/config';
import s from '@/components/ProductPage.module.scss';
export const viewport:Viewport={themeColor:'#f3f3f5'};
export const dynamic='force-dynamic';
type Props={params:Promise<{slug:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata> {
 const p=await getProduct((await params).slug);if(!p)return {title:'Аромат не найден',robots:{index:false}};
 return {title:{absolute:`${p.brand} ${p.name} | Hayat Parfume`},description:p.short_description,alternates:{canonical:`/product/${p.slug}`},openGraph:{title:`${p.brand} ${p.name}`,description:p.short_description,images:p.images[0]?[p.images[0]]:[]}};
}
export default async function ProductPage({params}:Props) {
 const p=await getProduct((await params).slug);if(!p)notFound();
 const [{settings,categories,badges},related]=await Promise.all([getSite(),getRelated(p)]);
 const jsonLd={'@context':'https://schema.org','@type':'Product',name:p.name,brand:{'@type':'Brand',name:p.brand},description:p.short_description,image:p.images.map(i=>new URL(i,siteUrl).href),url:`${siteUrl}/product/${p.slug}`,...(p.price!==null?{offers:{'@type':'Offer',priceCurrency:'KGS',price:p.price,availability:p.in_stock?'https://schema.org/InStock':'https://schema.org/OutOfStock',url:`${siteUrl}/product/${p.slug}`}}:{} )};
 return <BadgeProvider badges={badges}><StoreContactProvider whatsapp={settings.whatsapp}><div className={`${s.page} ${palaceFont.variable}`}><main id="main" className={s.main}><ClientHeader name={settings.home_name||'Hayat Parfume'}/><Link href="/catalog" className={s.back}><ChevronLeft aria-hidden="true"/>В каталог</Link><ProductDetail product={p} settings={settings} categories={categories}/>{related.length>0&&<section className={s.related}><h2>Похожие ароматы</h2><RelatedProducts products={related}/></section>}</main><ClientNavbar active="catalog"/></div><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(jsonLd).replace(/</g,'\\u003c')}}/></StoreContactProvider></BadgeProvider>;
}
