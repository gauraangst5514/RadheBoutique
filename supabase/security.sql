-- Wrong admin password attempts, for the login lock. Run once in the Supabase SQL editor (safe to re-run).
create table if not exists login_fails (
  id  bigint generated always as identity primary key,
  key text not null,           -- scrambled connection address, not the address itself
  at  timestamptz not null default now()
);
create index if not exists login_fails_at_idx on login_fails (at);
alter table login_fails enable row level security;
grant all on table login_fails to service_role;
grant all on all sequences in schema public to service_role;
