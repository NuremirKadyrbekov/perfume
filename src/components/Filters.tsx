'use client';
import {useState} from 'react';
import Link from 'next/link';
import {Search,SlidersHorizontal,X} from './Icons';
import type {Category,Filters as FilterValues} from '@/lib/types';
import s from './Store.module.scss';
export function Filters({categories,values}:{categories:Category[];values:FilterValues}) {
 const [open,setOpen]=useState(false);
 return <><button className={s.filterToggle} onClick={()=>setOpen(!open)} aria-expanded={open}><SlidersHorizontal size={18}/>Фильтры {open&&<X size={18}/>}</button><form action="/catalog" className={`${s.filters} ${open?s.filtersOpen:''}`}><div className={s.filterTitle}><h2>Фильтры</h2><Link href="/catalog">Сбросить</Link></div>
 <label>Поиск<div className={s.searchInput}><Search size={17}/><input name="q" defaultValue={values.q} placeholder="Название или бренд"/></div></label>
 <fieldset><legend>Категория</legend><label className={s.radio}><input type="radio" name="category" value="" defaultChecked={!values.category}/>Все ароматы</label>{categories.map(c=><label key={c.id} className={s.radio}><input type="radio" name="category" value={c.slug} defaultChecked={values.category===c.slug}/>{c.name}</label>)}</fieldset>
 <fieldset><legend>Цена, сом</legend><div className={s.priceInputs}><input name="min" type="number" min="0" max="10000000" step="0.01" aria-label="Минимальная цена" placeholder="От" defaultValue={values.min}/><span>–</span><input name="max" type="number" min="0" max="10000000" step="0.01" aria-label="Максимальная цена" placeholder="До" defaultValue={values.max}/></div></fieldset>
 <label className={s.checkbox}><input type="checkbox" name="stock" value="true" defaultChecked={values.stock==='true'}/>Только в наличии</label>
 <label>Подборка<select name="badge" defaultValue={values.badge||''}><option value="">Все товары</option><option value="popular">Популярные</option><option value="new">Новинки</option><option value="sale">Акции</option><option value="discount">Скидки</option></select></label>
 <label>Сортировать<select name="sort" defaultValue={values.sort||'featured'}><option value="featured">Рекомендуемые</option><option value="popular">По популярности</option><option value="new">Сначала новые</option><option value="price-asc">Сначала дешевле</option><option value="price-desc">Сначала дороже</option></select></label><button className={s.primary} type="submit">Показать ароматы</button></form></>;
}
