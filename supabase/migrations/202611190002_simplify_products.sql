begin;
-- Существующие цены и остальные характеристики сохраняются.
alter table public.products alter column price drop not null;
alter table public.products alter column price set default null;
-- Старое ограничение называлось автоматически PostgreSQL; находим по полю.
do $$
declare constraint_name text;
begin
 for constraint_name in
  select conname from pg_constraint
  where conrelid='public.products'::regclass and contype='c'
   and pg_get_constraintdef(oid) ~ '\mold_price\M'
 loop
  execute format('alter table public.products drop constraint %I',constraint_name);
 end loop;
end $$;
alter table public.products add constraint products_old_price_valid
 check(old_price is null or (price is not null and old_price > price and old_price <= 10000000));
-- Ноты удалены из каталога полностью по новому требованию.
alter table public.products drop column if exists top_notes,
 drop column if exists heart_notes, drop column if exists base_notes;
commit;
