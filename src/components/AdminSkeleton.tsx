'use client';
import {usePathname} from 'next/navigation';
import {adminSections} from './AdminChrome';
import s from './AdminSkeleton.module.scss';
import a from './Admin.module.scss';
function Bone({className=''}:{className?:string}) {return <span className={`${s.bone} ${className}`}/>;}
export function AdminDataSkeleton({section}:{section:string}) {
 return <div role="status" aria-label="Загрузка раздела" aria-busy="true"><span className={a.srOnly}>Загружаем данные…</span>{section==='settings'?<div className={s.settings} aria-hidden="true"><Bone className={s.settingsTitle}/>{[0,1,2,3,4].map(i=><div key={i} className={s.field}><Bone className={s.label}/><Bone className={s.input}/></div>)}<Bone className={s.save}/></div>:<div className={a.records} aria-hidden="true">{[0,1,2,3,4,5].map(i=><div key={i} className={a.recordCard}><div className={s.entity}><Bone className={s.image}/><div><Bone className={s.name}/><Bone className={s.brand}/></div></div><div className={s.meta}><Bone/><Bone/></div><div className={s.statuses}><Bone/><Bone/></div><div className={s.actions}><Bone/><Bone/></div></div>)}</div>}</div>;
}
export function AdminSkeleton({section}:{section?:string}) {
 const pathname=usePathname();const selected=section||pathname.split('/')[2]||'products';
 const title=adminSections.find(l=>l.href===selected)?.label||'Управление';
 return <div className={a.pageContent}><div className={a.pageHeading}><div><h1>{title}</h1><Bone className={s.subtitle}/></div>{selected!=='settings'&&<Bone className={s.add}/>}</div>{selected==='products'&&<div className={a.toolbar}><Bone className={s.search}/><Bone className={s.filter}/></div>}<AdminDataSkeleton section={selected}/></div>;
}
