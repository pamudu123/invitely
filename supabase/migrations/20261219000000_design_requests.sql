create table design_requests (
  id text primary key,
  created_at timestamptz not null default now(),
  service text not null check (service in ('personalisation', 'custom')),
  price_usd integer not null,
  template_id text,
  name text not null,
  email text not null,
  ideas text not null,
  reference_url text,
  contacted boolean not null default false,
  check (service = 'personalisation' or template_id is null)
);

alter table design_requests enable row level security;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('revoke all on design_requests from %I', r);
    end if;
  end loop;
end $$;
