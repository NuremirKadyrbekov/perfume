import { z } from 'zod';
const text = z.string().trim().max(10000);
const short = z.string().trim().max(300);
const image = z.string().max(2048).refine(v => !v || /^\/images\/[a-zA-Z0-9_.\/-]+$/.test(v) || /^https:\/\//.test(v), 'Нужен HTTPS URL изображения');
const slug = z.string().min(1).max(160).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Ссылка: латиница, цифры и дефис');
export const productSchema = z.object({
 id: z.uuid().optional(), name: short.min(1), brand: short.min(1), slug,
 price: z.number().min(0).max(10000000), old_price: z.number().min(0).max(10000000).nullable(),
 short_description: short, description: text, volume: short, concentration: short, country: short,
 top_notes: short, heart_notes: short, base_notes: short,
 images: z.array(image).max(12), category_ids: z.array(z.uuid()).max(30),
 badges: z.array(z.enum(['new','popular','sale','discount'])).max(4), published: z.boolean(), in_stock: z.boolean(),
 sort_order: z.number().int().min(0).max(1000000), popularity: z.number().int().min(0).max(1000000)
}).refine(v => v.old_price === null || v.old_price > v.price, {message: 'Старая цена должна быть выше текущей', path:['old_price']});
export const categorySchema = z.object({id: z.uuid().optional(), name: short.min(1), slug, image, sort_order: z.number().int().min(0).max(1000000)});
export const bannerSchema = z.object({id: z.uuid().optional(),title: short.min(1),subtitle: short,image,button_text: short.min(1),href: z.string().max(300).regex(/^\/(?!\/)[a-zA-Z0-9\-/?=&%]*$/, 'Укажите внутреннюю ссылку, например /catalog'),published:z.boolean(),sort_order:z.number().int().min(0).max(1000000)});
export const settingsSchema = z.object({announcement:short,categories_title:short,popular_title:short,sale_title:short,new_title:short,consult_title:short,consult_description:short,footer_description:short,hero_note:short,feature_one:short,feature_two:short,feature_three:short,id:z.literal(1),name:short.min(1),tagline:short,logo:image,whatsapp:z.string().regex(/^(?:\+?\d{8,15})?$/, 'Номер в международном формате'),phone:short,address:short,instagram:z.string().max(300).refine(v=> !v || /^https:\/\/(www\.)?instagram\.com\/[a-zA-Z0-9_.\/]+$/.test(v),'Нужна ссылка Instagram'),hours:short,hero_eyebrow:short,home_title:short.min(1),home_description:short});
export const statusSchema = z.object({id:z.uuid(),published:z.boolean().optional(),in_stock:z.boolean().optional()}).refine(v=>v.published !== undefined || v.in_stock !== undefined);
