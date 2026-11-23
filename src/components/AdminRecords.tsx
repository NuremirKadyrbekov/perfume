'use client';
import type {Product,Category,Banner,Settings} from '@/lib/types';
import {money} from '@/lib/catalog';
import {Trash2,Settings as SettingsIcon} from './Icons';
import {Pencil} from 'lucide-react';
import s from './Admin.module.scss';
export type AdminEntity=Product|Category|Banner|Settings;
export function AdminRecords({rows,section,saving,onEdit,onToggle,onDelete}:{rows:AdminEntity[];section:string;saving:boolean;onEdit:(row:AdminEntity,tab?:'main'|'parameters')=>void;onToggle:(row:Product,key:'published'|'in_stock')=>void;onDelete:(row:AdminEntity)=>void}) {
 return <div className={s.records}>{rows.map(row=>{
  const product='brand' in row?row:null;const name='name' in row?row.name:'title' in row?row.title:'';
  const image=product?product.images[0]:'image' in row?row.image:'';
  return <article className={s.recordCard} key={row.id}>
   <button type="button" className={s.entity} onClick={()=>onEdit(row)}><img loading="lazy" decoding="async" src={image||'/images/placeholder.svg'} alt=""/><span><strong>{name}</strong>{product?<small>{[product.brand,product.volume].filter(Boolean).join(' · ')}</small>:'slug' in row?<small>/{row.slug}</small>:'subtitle' in row?<small>{row.subtitle}</small>:null}</span></button>
   <div className={s.recordMeta}>{product&&<strong>{product.price===null?'Цена не указана':money(product.price)}</strong>}{'sort_order' in row&&<span>Порядок: {row.sort_order}</span>}</div>
   {product?<div className={s.recordStatuses}><button type="button" className={product.published?s.statusOn:s.statusOff} disabled={saving} onClick={()=>onToggle(product,'published')} aria-label={`${product.published?'Скрыть':'Опубликовать'}: ${name}`}>{product.published?'Опубликован':'Скрыт'}</button><button type="button" className={product.in_stock?s.stockOn:s.statusOff} disabled={saving} onClick={()=>onToggle(product,'in_stock')} aria-label={`${product.in_stock?'Нет в наличии':'В наличии'}: ${name}`}>{product.in_stock?'В наличии':'Нет в наличии'}</button></div>:'published' in row?<div className={s.recordStatuses}><span className={row.published?s.statusOn:s.statusOff}>{row.published?'Опубликован':'Скрыт'}</span></div>:null}
   <div className={s.rowActions}><button type="button" onClick={()=>onEdit(row)}><Pencil size={16}/>Изменить</button>{section==='products'&&<button type="button" onClick={()=>onEdit(row,'parameters')}><SettingsIcon size={16}/>Параметры</button>}<button type="button" className={s.deleteButton} aria-label={`Удалить: ${name}`} onClick={()=>onDelete(row)} disabled={saving}><Trash2 size={17}/></button></div>
  </article>;
 })}</div>;
}
