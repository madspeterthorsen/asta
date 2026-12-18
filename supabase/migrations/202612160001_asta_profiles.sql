-- Asta v1. One active dog per owner. The entire offline snapshot is one atomic write.
begin;
create table public.asta_dogs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique default auth.uid() references auth.users(id) on delete cascade,
  revision integer not null default 1 check (revision > 0),
  updated_at timestamptz not null default now(),
  data jsonb not null,
  constraint asta_valid_snapshot check ((
    jsonb_typeof(data) = 'object'
    and data->'version' = '2'::jsonb
    and jsonb_typeof(data->'profile') = 'object'
    and jsonb_typeof(data#>'{profile,name}') = 'string'
    and char_length(btrim(data#>>'{profile,name}')) between 1 and 100
    and jsonb_typeof(data->'completed') = 'array'
    and jsonb_typeof(data->'order') = 'array'
    and jsonb_typeof(data->'postponed') = 'array'
    and jsonb_typeof(data->'saved') = 'array'
    and jsonb_typeof(data->'diary') = 'object'
    and octet_length(data::text) < 2000000
  ) is true)
);
alter table public.asta_dogs enable row level security;
revoke all on public.asta_dogs from public, anon, authenticated;
grant select on public.asta_dogs to authenticated;
grant insert (data), update (data,revision,updated_at) on public.asta_dogs to authenticated;

create policy asta_read_own on public.asta_dogs for select to authenticated
  using (owner_id = (select auth.uid()));
create policy asta_create_own on public.asta_dogs for insert to authenticated
  with check (owner_id = (select auth.uid()));
create policy asta_edit_own on public.asta_dogs for update to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));

-- Training can be queried independently for the future chat without duplicating personal data.
create view public.asta_training with (security_invoker = true) as
select d.id as dog_id, c.n as position, c.item->>'id' as lesson_id,
       c.item->>'date' as training_date, c.item->>'feedback' as feedback,
       c.item->'minutes' as minutes
from public.asta_dogs d
cross join lateral jsonb_array_elements(d.data->'completed') with ordinality as c(item,n);
revoke all on public.asta_training from public, anon, authenticated;
grant select on public.asta_training to authenticated;

-- Compare and swap. No owner ID is accepted from a device. No service role is needed.
create function public.asta_save(p_dog_id uuid, p_revision integer, p_data jsonb)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  saved public.asta_dogs%rowtype;
begin
  if auth.uid() is null then raise insufficient_privilege; end if;
  if p_revision = 0 and p_dog_id is null then
    insert into public.asta_dogs (data) values (p_data)
      on conflict (owner_id) do nothing returning * into saved;
  elsif p_revision > 0 and p_dog_id is not null then
    update public.asta_dogs set data = p_data, revision = revision + 1, updated_at = now()
      where owner_id = auth.uid() and id = p_dog_id and revision = p_revision
      returning * into saved;
  end if;
  if saved.id is null then
    raise sqlstate 'PT409' using message = 'asta_revision_conflict';
  end if;
  return jsonb_build_object('id', saved.id, 'revision', saved.revision);
end;
$$;
revoke all on function public.asta_save(uuid,integer,jsonb) from public, anon;
grant execute on function public.asta_save(uuid,integer,jsonb) to authenticated;
commit;
