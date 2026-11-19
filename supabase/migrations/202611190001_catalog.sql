begin;
set local search_path = public, extensions;
create extension if not exists pg_trgm;
create table public.admin_users (
 user_id uuid primary key references auth.users(id) on delete cascade,
 created_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
create policy admin_self_read on public.admin_users for select to authenticated using (user_id = (select auth.uid()));
create function public.is_admin() returns boolean language sql stable security definer set search_path = '' as $$
 select exists(select 1 from public.admin_users where user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;
create table public.categories (
 id uuid primary key default gen_random_uuid(), name text not null check(length(name) between 1 and 300),
 slug text not null unique check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
 image text not null default '', sort_order integer not null default 0 check(sort_order >= 0)
);
create table public.products (
 id uuid primary key default gen_random_uuid(), slug text not null unique check(slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
 name text not null check(length(name) between 1 and 300), brand text not null check(length(brand) between 1 and 300),
 price numeric(12,2) not null check(price between 0 and 10000000), old_price numeric(12,2) check(old_price > price and old_price <= 10000000),
 short_description text not null default '' check(length(short_description)<=300), description text not null default '' check(length(description)<=10000),
 volume text not null default '', concentration text not null default '', country text not null default '',
 top_notes text not null default '', heart_notes text not null default '', base_notes text not null default '',
 images text[] not null default '{}' check(cardinality(images)<=12),
 category_ids uuid[] not null default '{}' check(cardinality(category_ids)<=30),
 badges text[] not null default '{}' check(badges <@ array['new','popular','sale','discount']::text[] and cardinality(badges)<=4),
 published boolean not null default false, in_stock boolean not null default true,
 sort_order integer not null default 0 check(sort_order >= 0), popularity integer not null default 0 check(popularity >= 0),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 search_text text generated always as (name || ' ' || brand) stored
);
create function public.validate_product_categories() returns trigger language plpgsql set search_path = '' as $$
begin
 if exists (select 1 from unnest(new.category_ids) x where not exists(select 1 from public.categories c where c.id=x)) then
  raise exception 'Категория не существует';
 end if;
 new.updated_at = now();
 return new;
end; $$;
create trigger validate_product_categories before insert or update on public.products for each row execute function public.validate_product_categories();
create function public.detach_category() returns trigger language plpgsql security definer set search_path = '' as $$
begin
 update public.products set category_ids=array_remove(category_ids,old.id) where old.id=any(category_ids);
 return old;
end; $$;
create trigger detach_category before delete on public.categories for each row execute function public.detach_category();
create table public.banners (
 id uuid primary key default gen_random_uuid(), title text not null, subtitle text not null default '', image text not null default '',
 button_text text not null default 'Смотреть коллекцию', href text not null default '/catalog' check(href ~ '^/[^/]' or href = '/'),
 published boolean not null default false, sort_order integer not null default 0 check(sort_order >= 0)
);
create table public.site_settings (
 announcement text not null default 'Маленькая деталь. Большое впечатление.',
 categories_title text not null default 'Какой аромат — ваш?',
 popular_title text not null default 'Любимые ароматы',
 sale_title text not null default 'Особенные предложения',
 new_title text not null default 'Знакомство с новым',
 consult_title text not null default 'Найдём тот самый вместе',
 consult_description text not null default 'Расскажите, какие ноты вы любите. Поможем познакомиться с новым ароматом.',
 footer_description text not null default 'Коллекция ароматов для ваших историй.',
 hero_note text not null default 'Ароматы, в которые влюбляются',
 feature_one text not null default 'Коллекция на любой характер',
 feature_two text not null default 'Внимание к каждой ноте',
 feature_three text not null default 'Личная помощь в выборе',
 id integer primary key check(id=1), name text not null default 'HAYYA', tagline text not null default 'Искусство быть собой',
 logo text not null default '', whatsapp text not null default '' check(whatsapp='' or whatsapp ~ '^\+?[0-9]{8,15}$'),
 phone text not null default '', address text not null default '', instagram text not null default '', hours text not null default '',
 hero_eyebrow text not null default 'ВАША ЛИЧНАЯ КОЛЛЕКЦИЯ ВПЕЧАТЛЕНИЙ',
 home_title text not null default 'Аромат, который расскажет о вас',
 home_description text not null default 'Найдите свой аромат в нашей коллекции.'
);
insert into public.site_settings(id) values(1);
alter table public.products enable row level security;
alter table public.categories enable row level security;
alter table public.banners enable row level security;
alter table public.site_settings enable row level security;
create policy products_public on public.products for select to anon, authenticated using(published or (select public.is_admin()));
create policy products_admin on public.products for all to authenticated using((select public.is_admin())) with check((select public.is_admin()));
create policy categories_public on public.categories for select to anon,authenticated using(true);
create policy categories_admin on public.categories for all to authenticated using((select public.is_admin())) with check((select public.is_admin()));
create policy banners_public on public.banners for select to anon,authenticated using(published or (select public.is_admin()));
create policy banners_admin on public.banners for all to authenticated using((select public.is_admin())) with check((select public.is_admin()));
create policy settings_public on public.site_settings for select to anon,authenticated using(true);
create policy settings_admin_update on public.site_settings for update to authenticated using((select public.is_admin())) with check((select public.is_admin()));
revoke all on public.products,public.categories,public.banners,public.site_settings,public.admin_users from anon,authenticated;
grant usage on schema public to anon, authenticated;
grant select on public.products,public.categories,public.banners,public.site_settings to anon,authenticated;
grant insert,update,delete on public.products,public.categories,public.banners to authenticated;
grant update on public.site_settings to authenticated;
grant select on public.admin_users to authenticated;
revoke all on public.admin_users from anon;
create index products_search_idx on public.products using gin(search_text gin_trgm_ops);
create index products_category_idx on public.products using gin(category_ids);
create index products_badges_idx on public.products using gin(badges);
create index products_public_order_idx on public.products(published,sort_order,id);
create index products_public_price_idx on public.products(published,price,id);
create index products_public_new_idx on public.products(published,created_at desc,id);
create index products_public_popularity_idx on public.products(published,popularity desc,id);
commit;
