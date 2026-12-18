-- Run in an isolated Supabase project after the migration, as postgres.
-- Two temporary test identities, no outgoing mail. Every change is rolled back.
begin;
insert into auth.users(id) values ('bb379153-f9e2-459b-8339-197aa78d9235'), ('402d7087-ac5b-4bb1-bda5-ced09c52df67');
set local role authenticated;
select set_config('request.jwt.claim.sub','bb379153-f9e2-459b-8339-197aa78d9235',true);
do $$
declare
  item jsonb := '{"version":2,"profile":{"name":"Luna"},"completed":[{"id":"alone","feedback":"hard","minutes":5,"date":"2026-12-16"}],"order":["alone"],"postponed":[],"saved":[],"diary":{}}';
  receipt jsonb;
  dog uuid;
begin
  receipt := public.asta_save(null,0,item);
  dog := (receipt->>'id')::uuid;
  if (select count(*) from public.asta_dogs)<>1 or
     (select count(*) from public.asta_training where feedback='hard')<>1 then
    raise exception 'Owner unable to read the dog or training';
  end if;
  perform public.asta_save(dog,1,item);
  begin
    perform public.asta_save(dog,1,item);
    raise exception 'Old revision accepted';
  exception when sqlstate 'PT409' then null;
  end;
  perform set_config('request.jwt.claim.sub','402d7087-ac5b-4bb1-bda5-ced09c52df67',true);
  if exists (select 1 from public.asta_dogs) or exists (select 1 from public.asta_training) then
    raise exception 'Account B can see account A';
  end if;
  begin
    perform public.asta_save(dog,2,item);
    raise exception 'Account B wrote to account A';
  exception when sqlstate 'PT409' then null;
  end;
  perform public.asta_save(null,0,jsonb_set(item,'{profile,name}','"Kira"'));
  if (select count(*) from public.asta_dogs where data#>>'{profile,name}'='Kira')<>1 then
    raise exception 'Missing dog for B';
  end if;
end $$;
reset role;
set local role anon;
do $$
begin
  if has_table_privilege('anon','public.asta_dogs','SELECT') or
     has_table_privilege('anon','public.asta_training','SELECT') or
     has_function_privilege('anon','public.asta_save(uuid,integer,jsonb)','EXECUTE') then
    raise exception 'Unexpected anonymous privileges';
  end if;
end $$;
rollback;
select 'ok' as isolation_test,
       (select count(*) from public.asta_dogs) as dogs_after_test,
       (select count(*) from auth.users) as users_after_test;
