-- Общий справочник бейджей. Системные ID сохраняют подборки главной страницы.
create table public.badges (
 id text primary key default ('custom_' || gen_random_uuid()::text),
 label text not null check (char_length(btrim(label)) between 1 and 40),
 sort_order integer not null default 100 check (sort_order >= 0)
);
create unique index badges_label_unique on public.badges (lower(regexp_replace(btrim(label), '\s+', ' ', 'g')));
insert into public.badges(id,label,sort_order) values
 ('new','Новинка',0),('popular','Популярное',1),('sale','Акция',2),('discount','Скидка',3);
alter table public.badges enable row level security;
create policy badges_public on public.badges for select to anon,authenticated using(true);
create policy badges_admin on public.badges for all to authenticated using((select public.is_admin())) with check((select public.is_admin()));
revoke all on public.badges from anon,authenticated;
grant select on public.badges to anon,authenticated;
grant insert,update,delete on public.badges to authenticated;

alter table public.products drop constraint if exists products_badges_check;
alter table public.products add constraint products_badges_check check(cardinality(badges)<=20);
create function public.validate_product_badges() returns trigger language plpgsql set search_path='' as $$
begin
 if exists (select 1 from unnest(new.badges) b where not exists(select 1 from public.badges d where d.id=b)) then
  raise exception 'Бейдж не существует';
 end if;
 return new;
end; $$;
create trigger validate_product_badges before insert or update of badges on public.products for each row execute function public.validate_product_badges();
create function public.protect_or_detach_badge() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_op='UPDATE' then
  if new.id<>old.id then raise exception 'ID бейджа нельзя изменить'; end if;
  return new;
 end if;
 if old.id in ('new','popular','sale','discount') then raise exception 'Системный бейдж нельзя удалить'; end if;
 update public.products set badges=array_remove(badges,old.id) where old.id=any(badges);
 return old;
end; $$;
create trigger protect_or_detach_badge before update or delete on public.badges for each row execute function public.protect_or_detach_badge();
notify pgrst, 'reload schema';
