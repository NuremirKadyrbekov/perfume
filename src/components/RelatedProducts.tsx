'use client';
import {useFavorites} from '@/lib/use-favorites';
import type {Product} from '@/lib/types';
import {CatalogCard} from './CatalogCard';
import s from './ProductPage.module.scss';
export function RelatedProducts({products}:{products:Product[]}) {
 const favorites=useFavorites();
 return <><div className={s.relatedGrid}>{products.map(p=><CatalogCard key={p.id} product={p} favorite={favorites.ids.includes(p.id)} canFavorite={favorites.ready} onFavorite={()=>favorites.toggle(p.id)}/>)}</div>{favorites.error&&<p role="status">{favorites.error}</p>}</>;
}
