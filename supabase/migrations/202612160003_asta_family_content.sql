begin;
create table public.asta_content(
 slug text not null check(slug ~ '^[a-z0-9-]{1,60}$'),
 version int not null check(version>0),
 lesson text not null check(lesson in ('meal','bitework','name','leash','alone','handling','toilet','settle','socialization','recall')),
 title text not null check(length(btrim(title)) between 1 and 80),
 body text not null check(length(btrim(body)) between 1 and 400),
 published boolean not null default false,
 primary key(slug,version)
);
create unique index asta_one_edition on public.asta_content(slug) where published;
alter table public.asta_content enable row level security;
revoke all on public.asta_content from public,anon,authenticated;
grant select on public.asta_content to anon,authenticated;
create policy asta_read_live on public.asta_content for select to anon,authenticated using(published);
insert into public.asta_content values('mad-i-ro',1,'meal','En rolig spiseplads','Vælg en fast plads væk fra gennemgang. Lad hvalpen spise i fred, og læg mærke til, om omgivelserne gør en forskel.',false);

create table public.asta_access(
 id uuid primary key default gen_random_uuid(),
 dog uuid not null references public.asta_dogs on delete cascade,
 code uuid unique default gen_random_uuid(),
 member uuid references auth.users on delete cascade,
 nickname text not null check(length(btrim(nickname)) between 1 and 32),
 expires timestamptz not null default now()+interval '24 hours',
 unique(dog,member)
);
create table public.asta_shared_log(
 dog uuid not null references public.asta_dogs on delete cascade,
 author_id uuid not null references auth.users on delete cascade,
 event jsonb not null,
 entry_key text not null,
 created timestamptz default now(),
 primary key(dog,author_id,entry_key)
);
alter table public.asta_access enable row level security;
alter table public.asta_shared_log enable row level security;
revoke all on public.asta_access,public.asta_shared_log from public,anon,authenticated;

create function public.asta_family(op text, args jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 me uuid:=auth.uid();
 own uuid;
 target uuid;
 who text;
 token uuid;
 ev jsonb;
begin
 if me is null then raise insufficient_privilege; end if;
 select id into own from public.asta_dogs where owner_id=me;
 if op='invite' and own is not null then
  insert into public.asta_access(dog,nickname) values(own,btrim(args->>'name')) returning code into token;
  return to_jsonb(token);
 elsif op='join' then
  update public.asta_access set member=me,code=null where code=(args->>'code')::uuid and member is null and expires>now() and dog is distinct from own returning dog into target;
  if target is null then raise insufficient_privilege;end if;
  return to_jsonb(target);
 elsif op='remove' then
  delete from public.asta_access where id=(args->>'id')::uuid and (dog=own or member=me);
  return to_jsonb(found);
 elsif op='list' then
  return jsonb_build_object('dogs',coalesce((select jsonb_agg(jsonb_build_object('id',d.id,'name',d.data#>>'{profile,name}','owner',d.owner_id=me)) from public.asta_dogs d where d.owner_id=me or exists(select from public.asta_access a where a.dog=d.id and a.member=me)),'[]'::jsonb),
  'people',coalesce((select jsonb_agg(jsonb_build_object('id',a.id,'name',a.nickname,'accepted',a.member is not null,'expired',a.expires<=now())) from public.asta_access a where a.dog=own),'[]'::jsonb));
 end if;
 target:=(args->>'dog')::uuid;
 if target=own then who:='Ejer';
 else select nickname into who from public.asta_access where dog=target and member=me for share;end if;
 if who is null then raise insufficient_privilege;end if;
 if op='add' then
  ev:=args->'event';
  if (ev->>'kind' in ('food','toilet','note') and ev->>'key' ~ '^[a-z0-9]{5,64}$' and ev->>'at' ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}$' and (ev->>'at')::timestamp is not null and length(ev->>'detail')<=160) is not true then raise invalid_parameter_value;end if;
  insert into public.asta_shared_log(dog,author_id,event,entry_key)
  values(target,me,jsonb_build_object('by',who,'key',gen_random_uuid(),'kind',ev->>'kind','at',ev->>'at','detail',ev->>'detail'),ev->>'key') on conflict do nothing;
 elsif op<>'read' then raise invalid_parameter_value;
 end if;
 return coalesce((select jsonb_agg(s.event order by s.created) from (select event,created from public.asta_shared_log where dog=target order by created desc limit 200)s),'[]'::jsonb);
end $$;
revoke all on function public.asta_family(text,jsonb) from public,anon,authenticated;
grant execute on function public.asta_family(text,jsonb) to authenticated;
commit;
