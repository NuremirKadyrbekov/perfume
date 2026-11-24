export const badgeLabels = { new: 'Новинка', popular: 'Популярное', sale: 'Акция', discount: 'Скидка' } as const;
export type Badge = string;
export type BadgeDefinition={id:string;label:string;sort_order:number};
export const genderLabels={men:'Мужское',women:'Женское',unisex:'Унисекс (универсальный)'} as const;
export type Gender=keyof typeof genderLabels;
export type Product = {
 id: string; slug: string; name: string; brand: string; price: number | null; old_price: number | null;
 short_description: string; description: string; composition: string; volume: string; concentration: string;
 country: string; gender: Gender | null;
 background_image: string; images: string[]; category_ids: string[]; badges: Badge[];
 published: boolean; in_stock: boolean; sort_order: number; popularity: number; created_at: string;
};
export type Category = { id: string; name: string; slug: string; image: string; sort_order: number };
export type Banner = { id: string; title: string; subtitle: string; image: string; button_text: string; href: string; published: boolean; sort_order: number };
export type Settings = {gender_categories: Record<Gender,string[]|null>; home_name: string; featured_title: string; home_popular_title: string; announcement: string; categories_title: string; popular_title: string; sale_title: string; new_title: string; consult_title: string; consult_description: string; footer_description: string; hero_note: string; feature_one: string; feature_two: string; feature_three: string; id: number; name: string; tagline: string; logo: string; whatsapp: string; phone: string; address: string; instagram: string; hours: string; hero_eyebrow: string; home_title: string; home_description: string };
export type Filters = { q?: string; category?: string; gender?: string; min?: string; max?: string; stock?: string; sort?: string; badge?: string; page?: string };
