import {palaceFont} from '@/lib/palace-font';
import s from './PageSkeleton.module.scss';
type Variant='home'|'catalog'|'favorites'|'contacts';
function Bone({className=''}:{className?:string}) {return <span className={`${s.bone} ${className}`}/>;}
function HeaderSkeleton({home=false}:{home?:boolean}) {
 return <div className={home?s.homeHeader:s.header} aria-hidden="true"><Bone className={s.menu}/>{home&&<Bone className={s.homeEmblem}/>}<div className={s.brand}><Bone/><Bone/></div>{home&&<Bone className={s.homeTagline}/>}{!home&&<Bone className={s.heart}/>}</div>;
}
export function ProductGridSkeleton() {
 return <div className={s.productGrid} role="status" aria-label="Загрузка ароматов"><span className={s.srOnly}>Загружаем ароматы…</span>{Array.from({length:6},(_,i)=><div className={s.productCard} key={i} aria-hidden="true"><Bone className={s.productImage}/><div className={s.productInfo}><Bone className={s.name}/><Bone className={s.brandLine}/><Bone className={s.price}/><Bone className={s.stock}/></div></div>)}</div>;
}
export function PageSkeleton({variant}:{variant:Variant}) {
 const title=variant==='catalog'?'Каталог':variant==='favorites'?'Избранное':variant==='contacts'?'Контакты':null;
 const label=variant==='home'?'Загрузка главной страницы':`Загрузка страницы «${title}»`;
 return <div className={`${s.page} ${variant==='home'?s.homePage:''} ${palaceFont.variable}`}><main id="main" className={s.main} aria-busy="true" aria-label={label}><span role="status" className={s.srOnly}>{label}…</span><HeaderSkeleton home={variant==='home'}/>{title&&<h1 className={s.title}>{title}</h1>}
 {variant==='home'?<div aria-hidden="true"><div className={s.homeSectionHeading}><Bone/><Bone/></div><div className={s.collection}>{[0,1,2,3,4].map(i=><div className={s.collectionCard} key={i}><Bone className={s.scene}/><Bone className={s.bottle}/><Bone className={s.caption}/><Bone className={s.captionShort}/></div>)}</div><div className={s.popularHeading}><Bone/><Bone/></div><div className={s.popularCard}><Bone className={s.popularImage}/><div><Bone/><Bone className={s.shortLine}/></div><Bone className={s.popularPrice}/></div></div>:variant==='contacts'?<div className={s.contacts} aria-hidden="true">{[0,1,2].map(i=><div className={s.contactCard} key={i}><Bone className={s.contactIcon}/><div><Bone className={s.contactTitle}/><Bone className={s.contactValue}/></div></div>)}</div>:<><div aria-hidden="true"><div className={s.searchRow}><Bone className={s.search}/><Bone className={s.filterButton}/></div><div className={s.genderSwitch}>{[0,1,2,3].map(i=><Bone key={i}/>)}</div><div className={s.categories}>{[0,1,2,3,4,5,6].map(i=><div key={i}><Bone className={s.categoryImage}/><Bone className={s.categoryName}/></div>)}</div></div><ProductGridSkeleton/></>}
 </main></div>;
}
