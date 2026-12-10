-- Printed vouchers and free-gift codes. Run once in the Supabase SQL editor (safe to re-run).
-- Needs features.sql to have been run first (it creates the coupons table).
alter table coupons add column if not exists gift  text;   -- what the free gift is, for kind 'gift'
alter table coupons add column if not exists batch text;   -- printed-voucher batch; null for ordinary offers

alter table coupons drop constraint if exists coupons_kind_check;
alter table coupons add constraint coupons_kind_check check (kind in ('percent','flat','shipping','gift'));

create index if not exists coupons_batch_idx on coupons (batch);
create index if not exists orders_coupon_idx on orders (coupon) where coupon is not null;
