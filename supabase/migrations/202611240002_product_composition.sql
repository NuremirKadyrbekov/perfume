-- Одно необязательное поле состава. Старые товары остаются без состава.
alter table public.products add column if not exists composition text not null default '';
alter table public.products drop constraint if exists products_composition_length_check;
alter table public.products add constraint products_composition_length_check check(char_length(composition)<=2000);
notify pgrst, 'reload schema';
