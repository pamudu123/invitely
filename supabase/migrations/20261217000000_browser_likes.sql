-- The old likes table holds anonymous totals only. A saved heart imported
-- from the old cookie is already included in those totals.
create table browser_likes (
  visitor uuid not null,
  design text not null,
  liked boolean not null,
  legacy boolean not null default false,
  primary key (visitor, design)
);

alter table browser_likes enable row level security;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('revoke all on browser_likes from %I', r);
    end if;
  end loop;
end $$;
