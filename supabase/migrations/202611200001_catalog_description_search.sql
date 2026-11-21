begin;
set local search_path = public, extensions;
-- Производное поле пересоздаётся; исходные данные товаров сохраняются.
alter table public.products drop column search_text;
alter table public.products add column search_text text
 generated always as (name || ' ' || brand || ' ' || short_description || ' ' || description) stored;
create index products_search_idx on public.products using gin(search_text gin_trgm_ops);
commit;
