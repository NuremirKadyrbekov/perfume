begin;
alter table public.products add column if not exists background_image text not null default '';
commit;
