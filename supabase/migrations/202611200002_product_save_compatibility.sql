-- Исправляет создание товара в базе, где ещё не применено упрощение формы.
-- Можно выполнить отдельно. Существующие товары, поля нот и RLS сохраняются.
begin;
alter table public.products
 alter column price drop not null,
 alter column price set default null;
alter table public.products
 add column if not exists background_image text not null default '';
notify pgrst, 'reload schema';
commit;
