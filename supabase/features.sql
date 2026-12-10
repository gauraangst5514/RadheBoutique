-- Coupons and customer reviews. Run once in the Supabase SQL editor (safe to re-run).
create table if not exists coupons (
  code           text primary key,
  kind           text not null check (kind in ('percent','flat','shipping','gift')),
  gift           text,                 -- what the free gift is, for kind 'gift'
  batch          text,                 -- printed-voucher batch; null for ordinary offers
  value          numeric(10,2) not null default 0,
  min_order      numeric(10,2) not null default 0,
  max_discount   numeric(10,2),
  max_uses       integer,
  once_per_phone boolean not null default false,
  expires_on     date,
  show_on_site   boolean not null default false,
  active         boolean not null default true,
  created_at     timestamptz not null default now()
);

alter table orders add column if not exists coupon text;

create table if not exists reviews (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references products(id) on delete cascade,
  name        text not null,
  phone       text not null,            -- never shown on the website
  rating      integer not null check (rating between 1 and 5),
  body        text not null default '',
  verified    boolean not null default false,
  hidden      boolean not null default false,
  created_at  timestamptz not null default now(),
  unique (product_id, phone)
);
create index if not exists reviews_product_idx on reviews (product_id, created_at desc);

alter table coupons enable row level security;
alter table reviews enable row level security;
grant usage on schema public to service_role;
grant all on table coupons, reviews to service_role;

-- Mobile numbers the shop has blocked from posting reviews.
create table if not exists review_bans (
  phone      text primary key,
  created_at timestamptz not null default now()
);
alter table review_bans enable row level security;
grant all on table review_bans to service_role;
