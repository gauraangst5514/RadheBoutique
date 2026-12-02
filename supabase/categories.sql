-- More categories (jhumkas, studs, danglers, hoops, pendants, anklets, hair accessories).
-- Run once in the Supabase SQL editor (safe to re-run). Without it, saving a product in a new category fails.
alter table products drop constraint if exists products_category_check;
alter table products add constraint products_category_check
  check (category in ('korean-earrings','anti-tarnish','earrings','necklace-sets','hasli','bracelets','rings','kurtis','jhumkas','studs','danglers','hoops','pendants','anklets','hair-accessories'));
