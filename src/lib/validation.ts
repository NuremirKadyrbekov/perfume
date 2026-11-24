import { z } from 'zod';
import {compositionItems} from './composition';
const text = z.string().trim().max(10000);
const short = z.string().trim().max(300);
const image = z.string().max(2048).refine(v => !v || /^\/images\/[a-zA-Z0-9_.\/-]+$/.test(v) || /^https:\/\//.test(v), 'Нужен HTTPS URL изображения');
const slug = z.string().min(1).max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Ссылка: латиница, цифры и дефис');
export const productSchema = z.object({
 id: z.uuid().optional(), name: short.min(1), brand: short.min(1), slug,
 gender:z.enum(['men','women','unisex']).nullable().default(null),
 price: z.number().min(0).max(10000000).nullable().default(null), old_price: z.number().min(0).max(10000000).nullable().default(null),
 composition:z.string().max(2000).transform(v=>compositionItems(v).join(', ')).pipe(z.string().max(2000)).default(''),
 short_description: short, description: text.default(''), volume: short.default(''), concentration: short.default(''), country: short.default(''),
 background_image: image.default(''), images: z.array(image).max(12), category_ids: z.array(z.uuid()).max(30),
 badges: z.array(z.string().regex(/^(?:new|popular|sale|discount|custom_[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/)).max(20).refine(v=>new Set(v).size===v.length,'Бейджи не должны повторяться'), published: z.boolean(), in_stock: z.boolean(),
 sort_order: z.number().int().min(0).max(1000000).default(0), popularity: z.number().int().min(0).max(1000000).default(0)
}).refine(v=>Boolean(v.id)||v.gender!==null,{message:'Выберите, для кого аромат',path:['gender']}).refine(v => v.old_price === null || (v.price !== null && v.old_price > v.price), {message: 'Старая цена должна быть выше текущей', path:['old_price']});
export const categorySchema = z.object({id: z.uuid().optional(), name: short.min(1), slug, image, sort_order: z.number().int().min(0).max(1000000)});
export const bannerSchema = z.object({id: z.uuid().optional(),title: short.min(1),subtitle: short,image,button_text: short.min(1),href: z.string().max(300).regex(/^\/(?!\/)[a-zA-Z0-9\-/?=&%]*$/, 'Укажите внутреннюю ссылку, например /catalog'),published:z.boolean(),sort_order:z.number().int().min(0).max(1000000)});
export const settingsSchema = z.object({gender_categories:z.object({men:z.array(z.uuid()).max(1000).nullable(),women:z.array(z.uuid()).max(1000).nullable(),unisex:z.array(z.uuid()).max(1000).nullable()}).default({men:null,women:null,unisex:null}),home_name:short.min(1).default('Hayat Parfume'),featured_title:short.min(1).default('Популярные'),home_popular_title:short.min(1).default('Новинки'),announcement:short,categories_title:short,popular_title:short,sale_title:short,new_title:short,consult_title:short,consult_description:short,footer_description:short,hero_note:short,feature_one:short,feature_two:short,feature_three:short,id:z.literal(1),name:short.min(1),tagline:short,logo:image,whatsapp:z.string().regex(/^(?:\+?\d{8,15})?$/, 'Номер в международном формате'),phone:short,address:short,instagram:z.string().max(300).refine(v=> !v || /^https:\/\/(www\.)?instagram\.com\/[a-zA-Z0-9_.\/]+$/.test(v),'Нужна ссылка Instagram'),hours:short,hero_eyebrow:short,home_title:short.min(1),home_description:short});
export const statusSchema = z.object({id:z.uuid(),published:z.boolean().optional(),in_stock:z.boolean().optional()}).refine(v=>v.published !== undefined || v.in_stock !== undefined);

export const badgeDefinitionSchema=z.object({label:z.string().trim().transform(v=>v.replace(/\s+/g,' ')).pipe(z.string().min(1,'Введите название бейджа').max(40,'Не больше 40 символов'))});
