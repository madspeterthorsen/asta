-- One counter per signed-in owner. No message content, usage history or client writes.
begin;
create table if not exists public.asta_chat_quota (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  started_at timestamptz not null, used integer not null check (used between 1 and 10)
);
alter table public.asta_chat_quota enable row level security;
revoke all on public.asta_chat_quota from public, anon, authenticated;
create or replace function public.asta_chat_reserve() returns boolean language plpgsql
security definer set search_path = '' as $$
declare uid uuid := auth.uid();
begin
  if uid is null then return false; end if;
  insert into public.asta_chat_quota as q(owner_id,started_at,used) values(uid,now(),1)
  on conflict(owner_id) do update set
    started_at = case when q.started_at <= now() - interval '1 minute' then now() else q.started_at end,
    used = case when q.started_at <= now() - interval '1 minute' then 1 else q.used+1 end
  where q.started_at <= now() - interval '1 minute' or q.used < 10;
  return found;
end;
$$;
revoke all on function public.asta_chat_reserve() from public, anon, authenticated;
grant execute on function public.asta_chat_reserve() to authenticated;
commit;

