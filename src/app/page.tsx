import Link from 'next/link';
import Image from 'next/image';
import {Header,Footer} from '@/components/Chrome';
import {Hero} from '@/components/Hero';
import {ProductGrid} from '@/components/ProductCard';
import {Flower2,MessageCircle,Sparkles} from '@/components/Icons';
import {getSite,getProducts} from '@/lib/data';
import {whatsappLink} from '@/lib/catalog';
import {demoMode} from '@/lib/config';
import s from '@/components/Store.module.scss';
export const dynamic='force-dynamic';
export default async function Home() {
 const [{settings,categories,banners},popular,sale,fresh]=await Promise.all([getSite(),getProducts({badge:'popular',sort:'popular'}),getProducts({badge:'sale'}),getProducts({badge:'new',sort:'new'})]);
 const wa=whatsappLink(settings.whatsapp);
 return <><Header settings={settings}/><main id="main" className={s.main}>{demoMode&&<div className={s.demoNotice}>Демонстрационная коллекция · цены и иллюстрации приведены для примера</div>}<Hero banners={banners} settings={settings}/>
 <section className={s.section}><div className={s.sectionHeading}><div><span className={s.eyebrow}>НАЧНИТЕ С НАСТРОЕНИЯ</span><h2>{settings.categories_title}</h2></div><Link href="/catalog" className={s.textLink}>Все категории</Link></div><div className={s.categories}>{categories.map(c=><Link key={c.id} href={`/catalog?category=${c.slug}`}><div><Image src={c.image||'/images/placeholder.svg'} alt="" fill sizes="120px"/></div><span>{c.name}</span></Link>)}</div></section>
 {[{label:'ВЫБОР, КОТОРОМУ ДОВЕРЯЮТ',title:settings.popular_title,data:popular.products,href:'/catalog?badge=popular'},{label:'ПРИЯТНЫЙ ПОВОД ПОРАДОВАТЬ СЕБЯ',title:settings.sale_title,data:sale.products,href:'/catalog?badge=sale'},{label:'НОВОЕ В ВАШЕЙ КОЛЛЕКЦИИ',title:settings.new_title,data:fresh.products,href:'/catalog?badge=new'}].map(section=>section.data.length>0&&<section className={s.section} key={section.title}><div className={s.sectionHeading}><div><span className={s.eyebrow}>{section.label}</span><h2>{section.title}</h2></div><Link href={section.href} className={s.textLink}>Смотреть все</Link></div><ProductGrid products={section.data.slice(0,4)}/></section>)}
 <section className={s.consult}><Flower2 size={62} strokeWidth={.7}/><div><span className={s.eyebrow}>АРОМАТ — ЭТО ЛИЧНОЕ</span><h2>{settings.consult_title}</h2><p>{settings.consult_description}</p></div>{wa?<a href={wa} className={s.primary} target="_blank" rel="noreferrer"><MessageCircle size={18}/>Подобрать в WhatsApp</a>:<Link href="/catalog" className={s.primary}>Открыть коллекцию</Link>}</section>
 <div className={s.values}><span><Sparkles size={22}/>{settings.feature_one}</span><span><Flower2 size={22}/>{settings.feature_two}</span><span><MessageCircle size={22}/>{settings.feature_three}</span></div></main><Footer settings={settings}/></>;
}
