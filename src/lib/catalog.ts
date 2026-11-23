import type { Filters, Product } from './types';
export const PAGE_SIZE = 24;
export function parseFilters(raw: Filters) {
 const number = (s: string | undefined) => { const n = Number(s); return s && Number.isFinite(n) && n >= 0 ? Math.min(n, 10000000) : undefined; };
 const min = number(raw.min), max = number(raw.max);
 return { q: (raw.q || '').trim().slice(0,100), category: raw.category || '', gender:['men','women','unisex'].includes(raw.gender||'')?raw.gender!:'', min, max,
 stock: raw.stock === 'true', sort: ['price-asc','price-desc','new','popular'].includes(raw.sort || '') ? raw.sort! : 'featured',
 badge: ['sale','discount','new','popular'].includes(raw.badge || '') ? raw.badge! : '',
 page: Math.max(1, Math.min(10000, Math.floor(Number(raw.page) || 1))) };
}
export function filterDemo(products: Product[], raw: Filters) {
 const f = parseFilters(raw);
 const all = products.filter(p => p.published && (!f.q || `${p.name} ${p.brand} ${p.short_description} ${p.description}`.toLowerCase().includes(f.q.toLowerCase())) && (!f.category || p.category_ids.includes(f.category)) && (!f.gender || p.gender===f.gender) && (f.min === undefined || (p.price !== null && p.price >= f.min)) && (f.max === undefined || (p.price !== null && p.price <= f.max)) && (!f.stock || p.in_stock) && (!f.badge || p.badges.includes(f.badge as Product['badges'][number])));
 all.sort((a,b) => {
  if(f.sort==='price-asc'||f.sort==='price-desc') {
   if(a.price===null)return b.price===null?0:1;
   if(b.price===null)return -1;
   return f.sort==='price-asc'?a.price-b.price:b.price-a.price;
  }
  return f.sort==='new'?b.created_at.localeCompare(a.created_at):f.sort==='popular'?b.popularity-a.popularity:a.sort_order-b.sort_order;
 });
 return { products: all.slice((f.page-1)*PAGE_SIZE, f.page*PAGE_SIZE), count: all.length };
}
export const money = (value: number | null) => value === null ? 'Цена по запросу' : new Intl.NumberFormat('ru-KG').format(value) + ' сом';
export function whatsappLink(phone: string, name?: string, url?: string) {
 const digits = phone.replace(/\D/g,'');
 if (!/^\d{8,15}$/.test(digits)) return null;
 return `https://wa.me/${digits}?text=${encodeURIComponent(name ? `Здравствуйте! Хочу узнать подробнее о парфюме «${name}».${url ? ` ${url}` : ''}` : 'Здравствуйте! Помогите подобрать аромат.')}`;
}
