import {genderLabels,type Gender} from '@/lib/types';
import s from './GenderBadge.module.scss';
const captions={women:'WOMEN',men:'MEN',unisex:'UNISEX'};
export function GenderBadge({gender,compact=false}:{gender:Gender|null|undefined;compact?:boolean}) {
 if(!gender)return null;
 return <span className={`${s.label} ${s[gender]} ${compact?s.compact:''}`} aria-label={`Для кого: ${genderLabels[gender]}`}>{captions[gender]}</span>;
}
