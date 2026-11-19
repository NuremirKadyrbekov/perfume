import type {Metadata} from 'next';
import Link from 'next/link';
import {getProducts,getSite} from '@/lib/data';
import {PAGE_SIZE} from '@/lib/catalog';
import type {Filters as FilterValues} from '@/lib/types';
import {Header,Footer} from '@/components/Chrome';
import {ProductGrid} from '@/components/ProductCard';
import {Filters} from '@/components/Filters';
import {Search} from '@/components/Icons';
import s from '@/components/Store.module.scss';
export const metadata:Metadata={title:'Каталог ароматов',description:'Найдите свой аромат по бренду, нотам, цене и наличию.',alternates:{canonical:'/catalog'}};
export const dynamic='force-dynamic';
export default async function Catalog({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
 const raw=await searchParams;
 const values=Object.fromEntries(Object.entries(raw).map(([k,v])=>[k,Array.isArray(v)?v[0]:v])) as FilterValues;
 const {settings,categories}=await getSite();const category=categories.find(c=>c.slug===values.category);
 const {products,count}=await getProducts({...values,category:category?.id || (values.category?'00000000-0000-4000-8000-999999999999':'')});
 const page=Math.max(1,Math.min(10000,Math.floor(Number(values.page)||1)));const pages=Math.ceil(count/PAGE_SIZE);
 const pageUrl=(n:number)=>{const params=new URLSearchParams();Object.entries(values).forEach(([k,v])=>{if(v&&k!=='page')params.set(k,v);});params.set('page',String(n));return `/catalog?${params}`;};
 return <><Header settings={settings}/><main id="main" className={s.main}><div className={s.breadcrumb}><Link href="/">Главная</Link><span>/</span><span>Каталог</span>{category&&<><span>/</span><span>{category.name}</span></>}</div><div className={s.catalogHeading}><div><span className={s.eyebrow}>ВАШ СЛЕДУЮЩИЙ ЛЮБИМЫЙ АРОМАТ</span><h1>{category?category.name:'Коллекция ароматов'}</h1><p>Каждый аромат — начало новой истории.</p></div><span className={s.count}>Найдено: {count}</span></div>
 <div className={s.catalogLayout}><Filters key={JSON.stringify(values)} categories={categories} values={values}/><div>{products.length?<ProductGrid products={products} eager/>:<div className={s.empty}><Search size={38} strokeWidth={1}/><h2>Ароматы не найдены</h2><p>Попробуйте другой запрос или измените фильтры.</p><Link href="/catalog" className={s.primary}>Очистить фильтры</Link></div>}
 {pages>1&&<nav className={s.pagination} aria-label="Страницы каталога">{page>1&&<Link href={pageUrl(page-1)}>Назад</Link>}<span>Страница {page} из {pages}</span>{page<pages&&<Link href={pageUrl(page+1)}>Далее</Link>}</nav>}</div></div></main><Footer settings={settings}/></>;
}
