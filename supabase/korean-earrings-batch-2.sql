-- Radhe Boutique: 4 more Korean earrings at Rs 99 per pair, stock 5 each (added 7 Dec 2026).
-- Photos live in public/products/ (deployed with the site). Run once in the Supabase SQL editor.
-- Safe to re-run: a product is skipped if its slug already exists.
begin;

with p as (
  insert into products (slug, name, category, price, mrp, description, tags, images, try_on, try_on_image, active, featured)
  values ('korean-sapphire-halo-earring', 'Korean Sapphire Halo Earring', 'korean-earrings', 99, null, 'Deep blue square crystal ringed by a sparkling halo of tiny stones in a gold-tone setting. A statement stud for parties, festive days and dressy outfits. Price is for one pair.', array['Korean','Trendy']::text[], '[{"url":"/products/korean-sapphire-halo-1.jpg","kind":"photo","alt":"Blue crystal square halo stud earrings in gold-tone"},{"url":"/products/korean-sapphire-halo-2.jpg","kind":"photo","alt":"Korean sapphire halo earring worn on the ear"}]'::jsonb, null, null, true, true)
  on conflict (slug) do nothing
  returning id
)
insert into variants (product_id, name, swatch, sku, stock, position, try_on_image)
select p.id, v.name, v.swatch, v.sku, v.stock, v.position, v.try_on_image from p, (values
  ('Blue', null, 'KE-SAPPHIRE-HALO', 5, 0, null)
) as v(name, swatch, sku, stock, position, try_on_image);

with p as (
  insert into products (slug, name, category, price, mrp, description, tags, images, try_on, try_on_image, active, featured)
  values ('korean-onyx-drop-earring', 'Korean Onyx Drop Earring', 'korean-earrings', 99, null, 'Glossy black stone top with an open gold-tone drop, set with sparkling stones along the base. Dressy yet easy to wear, from office to evening. Price is for one pair.', array['Korean','Trendy']::text[], '[{"url":"/products/korean-onyx-drop-1.jpg","kind":"photo","alt":"Black and gold open drop earrings with sparkling stones"}]'::jsonb, null, null, true, true)
  on conflict (slug) do nothing
  returning id
)
insert into variants (product_id, name, swatch, sku, stock, position, try_on_image)
select p.id, v.name, v.swatch, v.sku, v.stock, v.position, v.try_on_image from p, (values
  ('Black & Gold', null, 'KE-ONYX-DROP', 5, 0, null)
) as v(name, swatch, sku, stock, position, try_on_image);

with p as (
  insert into products (slug, name, category, price, mrp, description, tags, images, try_on, try_on_image, active, featured)
  values ('korean-checkered-heart-earring', 'Korean Checkered Heart Earring', 'korean-earrings', 99, null, 'Chunky silver-tone heart studs with a woven checkerboard texture. Bold, trendy and easy to style with everyday outfits. Price is for one pair.', array['Korean','Trendy']::text[], '[{"url":"/products/korean-checkered-heart-1.jpg","kind":"photo","alt":"Silver checkered heart stud earrings"}]'::jsonb, null, null, true, true)
  on conflict (slug) do nothing
  returning id
)
insert into variants (product_id, name, swatch, sku, stock, position, try_on_image)
select p.id, v.name, v.swatch, v.sku, v.stock, v.position, v.try_on_image from p, (values
  ('Silver', null, 'KE-CHECKER-HEART', 5, 0, null)
) as v(name, swatch, sku, stock, position, try_on_image);

with p as (
  insert into products (slug, name, category, price, mrp, description, tags, images, try_on, try_on_image, active, featured)
  values ('korean-cotton-pearl-earring', 'Korean Cotton Pearl Earring', 'korean-earrings', 99, null, 'Large round pearl studs with a soft, textured cotton-pearl finish and a creamy glow. A simple, elegant pair for college, office and festive wear. Price is for one pair.', array['Korean','Trendy']::text[], '[{"url":"/products/korean-cotton-pearl-1.jpg","kind":"photo","alt":"Textured cream cotton pearl stud earrings"}]'::jsonb, null, null, true, true)
  on conflict (slug) do nothing
  returning id
)
insert into variants (product_id, name, swatch, sku, stock, position, try_on_image)
select p.id, v.name, v.swatch, v.sku, v.stock, v.position, v.try_on_image from p, (values
  ('Cream', null, 'KE-COTTON-PEARL', 5, 0, null)
) as v(name, swatch, sku, stock, position, try_on_image);

commit;
