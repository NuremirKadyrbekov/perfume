import {compositionItems} from '@/lib/composition';
import {RoseIcon} from './RoseIcon';
import {VanillaIcon} from './VanillaIcon';
import {GrapefruitIcon} from './GrapefruitIcon';
import {JasmineIcon} from './JasmineIcon';
import {LavenderIcon} from './LavenderIcon';
import {VetiverIcon} from './VetiverIcon';
import {CardamomIcon} from './CardamomIcon';
import {SandalwoodIcon} from './SandalwoodIcon';
import {GingerIcon} from './GingerIcon';
import {PatchouliIcon} from './PatchouliIcon';
import {MandarinIcon} from './MandarinIcon';
import {PineappleIcon} from './PineappleIcon';
import {BlackcurrantIcon} from './BlackcurrantIcon';
import {MintIcon} from './MintIcon';
import {AppleNoteIcon} from './AppleNoteIcon';
import {PeachIcon} from './PeachIcon';
import {LemonIcon} from './LemonIcon';
import {AmbroxanIcon} from './AmbroxanIcon';
import {LeatherIcon} from './LeatherIcon';
import {OudIcon} from './OudIcon';
import {LycheeIcon} from './LycheeIcon';
import {RaspberryIcon} from './RaspberryIcon';
import {Sparkles} from './Icons';
import {Citrus,Feather,Gem,TreePine,Waves} from 'lucide-react';
import s from './ProductComposition.module.scss';
export function CompositionTags({items}:{items:string[]}){
 return <ul className={s.tags} aria-label="Компоненты аромата">{items.map(item=>{
  const name=item.trim().toLocaleLowerCase('ru');
  const rose=name==='роза',musk=name==='мускус',whiteMusk=name==='белый мускус',bergamot=name==='бергамот',vanilla=name==='ваниль',grapefruit=name==='грейпфрут',cedar=name==='кедр',jasmine=name==='жасмин',amber=name==='амбра',lavender=name==='лаванда',vetiver=name==='ветивер',cardamom=name==='кардамон',sandalwood=name==='сандал',ginger=name==='имбирь',patchouli=name==='пачули',mandarin=name==='мандарин',marine=name==='морские ноты',pineapple=name==='ананас',blackcurrant=name==='чёрная смородина'||name==='черная смородина',mint=name==='мята',apple=name==='яблоко',peach=name==='персик',lemon=name==='лимон',ambroxan=name==='амброксан',leather=name==='кожа',oud=name==='уд',lychee=name==='личи',raspberry=name==='малина';
  const Icon=rose?RoseIcon:musk?Sparkles:whiteMusk?Feather:bergamot?Citrus:vanilla?VanillaIcon:grapefruit?GrapefruitIcon:cedar?TreePine:jasmine?JasmineIcon:amber?Gem:lavender?LavenderIcon:vetiver?VetiverIcon:cardamom?CardamomIcon:sandalwood?SandalwoodIcon:ginger?GingerIcon:patchouli?PatchouliIcon:mandarin?MandarinIcon:marine?Waves:pineapple?PineappleIcon:blackcurrant?BlackcurrantIcon:mint?MintIcon:apple?AppleNoteIcon:peach?PeachIcon:lemon?LemonIcon:ambroxan?AmbroxanIcon:leather?LeatherIcon:oud?OudIcon:lychee?LycheeIcon:raspberry?RaspberryIcon:null;
  return <li key={item} className={rose?s.rose:musk?s.musk:whiteMusk?s.whiteMusk:bergamot?s.bergamot:vanilla?s.vanilla:grapefruit?s.grapefruit:cedar?s.cedar:jasmine?s.jasmine:amber?s.amber:lavender?s.lavender:vetiver?s.vetiver:cardamom?s.cardamom:sandalwood?s.sandalwood:ginger?s.ginger:patchouli?s.patchouli:mandarin?s.mandarin:marine?s.marine:pineapple?s.pineapple:blackcurrant?s.blackcurrant:mint?s.mint:apple?s.apple:peach?s.peach:lemon?s.lemon:ambroxan?s.ambroxan:leather?s.leather:oud?s.oud:lychee?s.lychee:raspberry?s.raspberry:undefined}>{Icon&&<Icon size={16} strokeWidth={1.7} aria-hidden="true"/>}<span>{item}</span></li>;
 })}</ul>;
}
export function ProductComposition({value}:{value?:string|null}){
 const items=compositionItems(value);if(!items.length)return null;
 return <section className={s.section} aria-label="Состав аромата"><h3>Состав:</h3><CompositionTags items={items}/></section>;
}
