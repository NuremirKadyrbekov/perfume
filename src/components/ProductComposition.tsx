import {compositionItems} from '@/lib/composition';
import s from './ProductComposition.module.scss';
export function CompositionTags({items}:{items:string[]}){
 return <ul className={s.tags} aria-label="Компоненты аромата">{items.map(item=><li key={item}>{item}</li>)}</ul>;
}
export function ProductComposition({value}:{value?:string|null}){
 const items=compositionItems(value);if(!items.length)return null;
 return <section className={s.section} aria-label="Состав аромата"><h3>Состав:</h3><CompositionTags items={items}/></section>;
}
