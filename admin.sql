begin;
create table if not exists public.nghia_ha_settings(
 singleton boolean primary key default true check(singleton),
 content jsonb not null default '{}',
 revision integer not null default 0
);
alter table public.nghia_ha_settings enable row level security;
revoke all on public.nghia_ha_settings from public,anon,authenticated;
insert into public.nghia_ha_settings(singleton) values(true) on conflict do nothing;
create or replace function public.nghia_ha_settings_api(changes jsonb default null, expected integer default null)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
 supplied text := current_setting('request.headers',true)::jsonb ->> 'x-wish-token';
begin
 if encode(sha256(convert_to(supplied,'UTF8')),'hex') is distinct from 'cf20ccaf80c2a73440033d448977d56c5c0c3670eaece9e9873b501b2366b4d1' then
   raise insufficient_privilege;
 end if;
 if changes is not null then
   update public.nghia_ha_settings set content=changes,revision=revision+1 where revision=expected;
   if not found then return '{"conflict":true}'::jsonb; end if;
 end if;
 return (select jsonb_build_object('content',content,'revision',revision) from public.nghia_ha_settings);
end;
$$;
revoke all on function public.nghia_ha_settings_api(jsonb,integer) from public,authenticated;
grant execute on function public.nghia_ha_settings_api(jsonb,integer) to anon;
notify pgrst,'reload schema';
commit;
