begin;
create schema asta_editor;
revoke all on schema asta_editor from public, anon, authenticated;
create table asta_editor.config (singleton boolean primary key check(singleton), digest bytea not null);
create table asta_editor.revisions (
  slug text not null check(slug ~ '^[A-Za-z][A-Za-z0-9_-]{0,62}$'),
  version integer not null check(version>0),
  state text not null check(state in ('draft','live','archived')),
  doc jsonb not null check(jsonb_typeof(doc)='object' and octet_length(doc::text)<50000
    and coalesce(doc->>'kind','') in ('exercise','guide','program','source','behaviour','development','psychology','safety','progression')
    and length(trim(coalesce(doc->>'title',''))) between 1 and 150),
  reviewer text, changed timestamptz not null default now(), primary key(slug,version)
);
alter table asta_editor.revisions enable row level security;
alter table asta_editor.config enable row level security;
create function public.asta_library() returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('slug',slug,'version',version,'state',state,
 'doc',case when state='live' then doc else jsonb_build_object('kind',doc->>'kind') end) order by slug),'[]'::jsonb)
 from (select distinct on(slug) * from asta_editor.revisions where state<>'draft' order by slug,version desc) t
$$;
revoke all on function public.asta_library() from public;
grant execute on function public.asta_library() to anon,authenticated;
create function public.asta_edit(secret text, entry jsonb default null) returns jsonb
language plpgsql security definer set search_path='' as $$
declare prev asta_editor.revisions%rowtype; item text:=entry->>'slug'; op text:=entry->>'state'; body jsonb:=entry->'doc'; who text:=trim(entry->>'reviewer');
begin
 if not exists(select 1 from asta_editor.config where digest=sha256(convert_to(secret,'UTF8'))) then raise exception 'Afvist' using errcode='42501'; end if;
 if entry is not null then
  perform pg_advisory_xact_lock(17439122);
  select * into prev from asta_editor.revisions where slug=item order by version desc limit 1;
  if (entry->>'version')::integer is distinct from coalesce(prev.version,0) then raise exception 'Nyere version findes. Genindlæs.';end if;
  if prev.version is not null and body->>'kind' is distinct from prev.doc->>'kind' then raise exception 'Typen kan ikke ændres'; end if;
  if op='live' then
    if prev.state is distinct from 'draft' or body is distinct from prev.doc or length(coalesce(who,''))<2 then raise exception 'Gem kladden og angiv kontrollant først';end if;
    if body->>'kind'<>'source' and (jsonb_array_length(coalesce(body->'sources','[]'))<1 or exists (
      select 1 from jsonb_array_elements_text(body->'sources') s(id) where not exists(
      select 1 from jsonb_array_elements(public.asta_library()) r where r->>'slug'=s.id and r->>'state'='live' and r#>>'{doc,kind}'='source'))) then raise exception 'Vælg en udgivet kilde';end if;
    if body->>'kind'='program' and exists(select 1 from jsonb_array_elements_text(body->'lessons') l(id) where not exists(
      select 1 from jsonb_array_elements(public.asta_library()) r where r->>'slug'=l.id and r->>'state'='live' and r#>>'{doc,kind}'='exercise')) then raise exception 'En øvelse mangler';end if;
  elsif op='archived' then
    if prev.version is null or exists(select 1 from jsonb_array_elements(public.asta_library()) r where r->>'state'='live' and ((r#>'{doc,sources}') ? item or (r#>'{doc,lessons}') ? item)) then raise exception 'Elementet er i brug eller findes ikke';end if;
    body:=prev.doc;
  end if;
  insert into asta_editor.revisions(slug,version,state,doc,reviewer) values(item,coalesce(prev.version,0)+1,op,body,who);
 end if;
 return (select coalesce(jsonb_agg(to_jsonb(r) order by changed desc,version desc),'[]'::jsonb) from asta_editor.revisions r);
end $$;
revoke all on function public.asta_edit(text,jsonb) from public;
grant execute on function public.asta_edit(text,jsonb) to anon;
commit;
