-- Независимое от категорий назначение аромата. Старые товары остаются без значения.
alter table public.products add column if not exists gender text;
alter table public.products drop constraint if exists products_gender_check;
alter table public.products add constraint products_gender_check
 check (gender in ('men','women','unisex'));
notify pgrst, 'reload schema';
