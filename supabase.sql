begin;
create table if not exists public.nghia_ha_rsvp (
 id bigint generated always as identity primary key,
 time timestamptz not null default now(),
 name text not null check (length(trim(name)) between 1 and 90),
 party text not null check (party in ('trai','gai','khong','chuc')),
 count integer not null check (case when party in ('trai','gai') then count between 1 and 10 else count=0 end),
 note text not null default '' check (length(note)<=600 and (party<>'chuc' or length(trim(note))>0))
);
alter table public.nghia_ha_rsvp enable row level security;
revoke all on public.nghia_ha_rsvp from public, anon, authenticated;
grant select, insert on public.nghia_ha_rsvp to service_role;
grant usage on sequence public.nghia_ha_rsvp_id_seq to service_role;

alter table public.nghia_ha_rsvp add column if not exists submission_id uuid;
create unique index if not exists nghia_ha_submission_idx on public.nghia_ha_rsvp(submission_id);

create or replace function public.nghia_ha_guestbook(entry jsonb default null, page_offset integer default 0)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  supplied text := current_setting('request.headers',true)::jsonb ->> 'x-wish-token';
begin
  if encode(sha256(convert_to(supplied,'UTF8')),'hex') is distinct from 'cf20ccaf80c2a73440033d448977d56c5c0c3670eaece9e9873b501b2366b4d1' then
    raise insufficient_privilege;
  end if;
  if entry is not null then
    if entry->>'submission_id' is null then raise invalid_parameter_value; end if;
    insert into public.nghia_ha_rsvp(submission_id,time,name,party,count,note)
    values ((entry->>'submission_id')::uuid,(entry->>'time')::timestamptz,
            entry->>'name',entry->>'party',(entry->>'count')::integer,entry->>'note')
    on conflict (submission_id) do nothing;
    return 'true'::jsonb;
  end if;
  return (select coalesce(jsonb_agg(q),'[]'::jsonb) from (
    select r.time,r.name,r.party,r.count,r.note from public.nghia_ha_rsvp r
    order by r.time desc,r.id desc limit 51 offset greatest(0,page_offset)
  ) q);
end;
$$;
revoke all on function public.nghia_ha_guestbook(jsonb,integer) from public, authenticated;
grant execute on function public.nghia_ha_guestbook(jsonb,integer) to anon;
notify pgrst, 'reload schema';
commit;
