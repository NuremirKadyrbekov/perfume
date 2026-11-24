import {badgeLabels,type BadgeDefinition} from './types';
export const systemBadges:BadgeDefinition[]=Object.entries(badgeLabels).map(([id,label],sort_order)=>({id,label,sort_order}));
export function isSystemBadge(id:string){return Object.hasOwn(badgeLabels,id);}
export function badgeText(id:string,definitions:BadgeDefinition[],discount?:number|null){
 if(id==='discount'&&discount!=null)return `Скидка −${discount}%`;
 return definitions.find(b=>b.id===id)?.label||(isSystemBadge(id)?badgeLabels[id as keyof typeof badgeLabels]:'Бейдж');
}
