-- null: показывать все категории; []: скрыть категории для выбранного пола.
alter table public.site_settings add column if not exists gender_categories jsonb
 not null default '{"men":null,"women":null,"unisex":null}'::jsonb;
alter table public.site_settings add constraint site_settings_gender_categories_check check (
 jsonb_typeof(gender_categories)='object'
 and gender_categories ?& array['men','women','unisex']
 and jsonb_typeof(gender_categories->'men') in ('array','null')
 and jsonb_typeof(gender_categories->'women') in ('array','null')
 and jsonb_typeof(gender_categories->'unisex') in ('array','null')
);
notify pgrst, 'reload schema';
