-- One row per checkout a host starts. Amounts are in the currency's smallest unit (cents).
-- status: pending, paid, failed or cancelled. Only a verified gateway webhook marks a row paid.

create table payments (
  id text primary key,
  invitation_id text not null references invitations(id) on delete cascade,
  plan text not null,
  amount integer not null,
  currency text not null,
  provider text not null,
  provider_ref text not null default '',
  status text not null default 'pending',
  failure text not null default '',
  created_at bigint not null,
  updated_at bigint not null,
  paid_at bigint
);
create index payments_invitation on payments(invitation_id);

alter table payments enable row level security;

do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('revoke all on payments from %I', r);
    end if;
  end loop;
end $$;
