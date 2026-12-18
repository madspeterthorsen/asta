create table if not exists public.asta_beta_usage (
  day_key date primary key, attempts int not null check (attempts between 1 and 200)
);
alter table public.asta_beta_usage enable row level security;
revoke all on public.asta_beta_usage from anon, authenticated, public;
create or replace function public.asta_beta_reserve()
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  insert into public.asta_beta_usage as u (day_key, attempts)
  values ((now() at time zone 'Europe/Copenhagen')::date, 1)
  on conflict (day_key) do update set attempts=u.attempts+1 where u.attempts<200;
  return found;
end;
$$;
revoke all on function public.asta_beta_reserve() from public, anon, authenticated;
grant execute on function public.asta_beta_reserve() to service_role;
