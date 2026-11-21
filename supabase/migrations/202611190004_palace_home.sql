begin;
alter table public.site_settings
 add column if not exists home_name text not null default 'Hayat Perfumes',
 add column if not exists featured_title text not null default 'Featured Collection',
 add column if not exists home_popular_title text not null default 'Popular Products';
commit;
