-- Store analytics. Run once in the Supabase SQL editor (safe to re-run).
-- Holds anonymous shopping events only: random ids, no names, phone numbers or IP addresses.
create table if not exists events (
  id          bigint generated always as identity primary key,
  ts          timestamptz not null default now(),
  visitor     text not null,   -- random id kept in the shopper's browser
  session     text not null,   -- a new one after 30 quiet minutes
  type        text not null,
  path        text not null default '',
  product_id  text,
  detail      text,
  source      text,            -- where the visit came from (instagram, google, direct…)
  device      text             -- phone or computer
);
create index if not exists events_ts_idx on events (ts desc);
alter table events enable row level security;
grant usage on schema public to service_role;
grant all on table events to service_role;
grant all on all sequences in schema public to service_role;
