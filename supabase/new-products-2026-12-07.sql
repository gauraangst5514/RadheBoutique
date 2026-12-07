-- Radhe Boutique: 12 new products (4 Korean earrings, 2 temple earrings, kada, 3 necklace sets, 2 rings), added 7 Dec 2026.
-- Photos live in public/products/ (deployed with the site). Run once in the Supabase SQL editor.
-- Safe to re-run: a product is skipped if its slug already exists.
-- Needs supabase/categories.sql to have been run already (korean-earrings, rings, bracelets, necklace-sets, earrings categories).
begin;

-- Korean Sapphire Halo Earring (Rs 99)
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

-- Korean Onyx Drop Earring (Rs 99)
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

-- Korean Checkered Heart Earring (Rs 99)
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

-- Korean Cotton Pearl Earring (Rs 99)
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

-- Lakshmi Lotus Temple Earrings (Rs 149)
with p as (
  insert into products (slug, name, category, price, mrp, description, tags, images, try_on, try_on_image, active, featured)
  values ('lakshmi-lotus-temple-earrings', 'Lakshmi Lotus Temple Earrings', 'earrings', 149, null, 'Antique-gold temple earrings with Goddess Lakshmi seated on a lotus, set with ruby and green stones and finished with textured gold bead drops. A festive favourite with sarees and ethnic wear. Price is for one pair.', array['Temple','Festive']::text[], '[{"url":"/products/lakshmi-lotus-temple-earrings-1.jpg","kind":"photo","alt":"Antique-gold Lakshmi lotus temple earrings with ruby and green stones"},{"url":"/products/lakshmi-lotus-temple-earrings-2.jpg","kind":"photo","alt":"Lakshmi lotus temple earrings with bead drops, close view"},{"url":"/products/lakshmi-lotus-temple-earrings-3.jpg","kind":"photo","alt":"Lakshmi lotus temple earrings held in hand"}]'::jsonb, null, null, true, true)
  on conflict (slug) do nothing
  returning id
)
insert into variants (product_id, name, swatch, sku, stock, position, try_on_image)
select p.id, v.name, v.swatch, v.sku, v.stock, v.position, v.try_on_image from p, (values
  ('Antique gold', null, 'TE-LAKSHMI-LOTUS', 5, 0, null)
) as v(name, swatch, sku, stock, position, try_on_image);

-- Lakshmi Pearl Chandbali Temple Earrings (Rs 125)
with p as (
  insert into products (slug, name, category, price, mrp, description, tags, images, try_on, try_on_image, active, featured)
  values ('lakshmi-pearl-chandbali-temple-earrings', 'Lakshmi Pearl Chandbali Temple Earrings', 'earrings', 125, null, 'Antique-gold chandbali earrings with a small Lakshmi motif at the top, ruby and green stones and white pearl drops. Pretty with sarees, suits and festive outfits. Price is for one pair.', array['Temple','Festive']::text[], '[{"url":"/products/lakshmi-pearl-chandbali-1.jpg","kind":"photo","alt":"Antique-gold Lakshmi chandbali earrings with pearl drops"},{"url":"/products/lakshmi-pearl-chandbali-2.jpg","kind":"photo","alt":"Lakshmi pearl chandbali earrings held in hand"}]'::jsonb, null, null, true, true)
  on conflict (slug) do nothing
  returning id
)
insert into variants (product_id, name, swatch, sku, stock, position, try_on_image)
select p.id, v.name, v.swatch, v.sku, v.stock, v.position, v.try_on_image from p, (values
  ('Antique gold', null, 'TE-PEARL-CHANDBALI', 5, 0, null)
) as v(name, swatch, sku, stock, position, try_on_image);

-- Anti-Tarnish Bamboo Kada (Rs 149)
with p as (
  insert into products (slug, name, category, price, mrp, description, tags, images, try_on, try_on_image, active, featured)
  values ('anti-tarnish-bamboo-kada', 'Anti-Tarnish Bamboo Kada', 'bracelets', 149, null, 'Shiny gold-tone bamboo kada with a smooth, jointed design. Anti-tarnish finish for everyday wear.', array['Anti-tarnish','Kada']::text[], '[{"url":"/products/anti-tarnish-bamboo-kada-1.jpg","kind":"photo","alt":"Gold bamboo kada bangle"}]'::jsonb, null, null, true, false)
  on conflict (slug) do nothing
  returning id
)
insert into variants (product_id, name, swatch, sku, stock, position, try_on_image)
select p.id, v.name, v.swatch, v.sku, v.stock, v.position, v.try_on_image from p, (values
  ('Gold', null, 'KADA-BAMBOO', 5, 0, null)
) as v(name, swatch, sku, stock, position, try_on_image);

-- Invisible Chain Necklace Set (Rs 149)
with p as (
  insert into products (slug, name, category, price, mrp, description, tags, images, try_on, try_on_image, active, featured)
  values ('invisible-chain-necklace-set', 'Invisible Chain Necklace Set', 'necklace-sets', 149, null, 'Fine gold wire "invisible" chain with ruby-red and green beads and an oval pendant ringed with ruby and green stones. Comes with matching oval stud earrings. Light and easy to wear every day.', array['With earrings','Lightweight']::text[], '[{"url":"/products/invisible-chain-necklace-set-1.jpg","kind":"photo","alt":"Invisible chain necklace with ruby and green oval pendant and matching earrings"},{"url":"/products/invisible-chain-necklace-set-2.jpg","kind":"photo","alt":"Matching oval stud earring held in hand"}]'::jsonb, null, null, true, true)
  on conflict (slug) do nothing
  returning id
)
insert into variants (product_id, name, swatch, sku, stock, position, try_on_image)
select p.id, v.name, v.swatch, v.sku, v.stock, v.position, v.try_on_image from p, (values
  ('Ruby & green', null, 'NS-INVISIBLE-CHAIN', 5, 0, null)
) as v(name, swatch, sku, stock, position, try_on_image);

-- Anti-Tarnish Vanki Ring (Rs 99)
with p as (
  insert into products (slug, name, category, price, mrp, description, tags, images, try_on, try_on_image, active, featured)
  values ('anti-tarnish-vanki-ring', 'Anti-Tarnish Vanki Ring', 'rings', 99, null, 'Sleek V-shaped gold-tone ring with a minimal design. Anti-tarnish finish. Available in sizes 17, 18 and 19.', array['Anti-tarnish','Minimal']::text[], '[{"url":"/products/anti-tarnish-vanki-ring-1.jpg","kind":"photo","alt":"Gold V-shaped vanki ring"},{"url":"/products/anti-tarnish-vanki-ring-2.jpg","kind":"photo","alt":"Vanki ring worn on a finger"},{"url":"/products/anti-tarnish-vanki-ring-3.jpg","kind":"photo","alt":"Vanki ring, side angle"}]'::jsonb, null, null, true, false)
  on conflict (slug) do nothing
  returning id
)
insert into variants (product_id, name, swatch, sku, stock, position, try_on_image)
select p.id, v.name, v.swatch, v.sku, v.stock, v.position, v.try_on_image from p, (values
  ('17', null, 'RING-VANKI-17', 5, 0, null),
  ('18', null, 'RING-VANKI-18', 5, 1, null),
  ('19', null, 'RING-VANKI-19', 5, 2, null)
) as v(name, swatch, sku, stock, position, try_on_image);

-- Chandan Har Long Necklace Set (Rs 1099)
with p as (
  insert into products (slug, name, category, price, mrp, description, tags, images, try_on, try_on_image, active, featured)
  values ('chandan-har-long-necklace-set', 'Chandan Har Long Necklace Set', 'necklace-sets', 1099, null, 'Long gold-bead haar with a large pendant set with ruby and green stones, a leaf motif and bead tassels. Comes with matching drop earrings. A statement set for weddings and festive occasions.', array['Long haar','With earrings']::text[], '[{"url":"/products/chandan-har-long-necklace-set-1.jpg","kind":"photo","alt":"Long gold-bead haar necklace set worn with matching earrings"},{"url":"/products/chandan-har-long-necklace-set-2.jpg","kind":"photo","alt":"Chandan har long necklace set with earrings, flat view"}]'::jsonb, null, null, true, true)
  on conflict (slug) do nothing
  returning id
)
insert into variants (product_id, name, swatch, sku, stock, position, try_on_image)
select p.id, v.name, v.swatch, v.sku, v.stock, v.position, v.try_on_image from p, (values
  ('Gold', null, 'NS-CHANDAN-HAR', 5, 0, null)
) as v(name, swatch, sku, stock, position, try_on_image);

-- Lakshmi Temple Necklace Set (Rs 399)
with p as (
  insert into products (slug, name, category, price, mrp, description, tags, images, try_on, try_on_image, active, featured)
  values ('lakshmi-temple-necklace-set', 'Lakshmi Temple Necklace Set', 'necklace-sets', 399, null, 'Antique-gold temple necklace with a large Lakshmi pendant ringed with ruby and green stones, and small Lakshmi coin charms along the chain. Comes with matching pearl-drop earrings.', array['Temple','With earrings']::text[], '[{"url":"/products/lakshmi-temple-necklace-set-1.jpg","kind":"photo","alt":"Antique-gold Lakshmi temple necklace set with earrings"},{"url":"/products/lakshmi-temple-necklace-set-2.jpg","kind":"photo","alt":"Matching Lakshmi pearl-drop earrings"}]'::jsonb, null, null, true, true)
  on conflict (slug) do nothing
  returning id
)
insert into variants (product_id, name, swatch, sku, stock, position, try_on_image)
select p.id, v.name, v.swatch, v.sku, v.stock, v.position, v.try_on_image from p, (values
  ('Antique gold', null, 'NS-LAKSHMI-TEMPLE', 5, 0, null)
) as v(name, swatch, sku, stock, position, try_on_image);

-- 4 Piece Stacking Ring Combo (Rs 149)
with p as (
  insert into products (slug, name, category, price, mrp, description, tags, images, try_on, try_on_image, active, featured)
  values ('4-piece-stacking-ring-combo', '4 Piece Stacking Ring Combo', 'rings', 149, null, 'Set of 4 stacking gold-tone rings: a crown of sparkling stones, a plain band, an open stone-set ring and a thick band, with an oval centre stone in your choice of colour. Wear them stacked or separately. Price is for the set of 4.', array['Combo','Stacking']::text[], '[{"url":"/products/ring-combo-4pc-black.jpg","kind":"photo","alt":"4 piece ring combo with black stone"},{"url":"/products/ring-combo-4pc-clear.jpg","kind":"photo","alt":"4 piece ring combo with clear stone"},{"url":"/products/ring-combo-4pc-pink.jpg","kind":"photo","alt":"4 piece ring combo with pink stone"},{"url":"/products/ring-combo-4pc-red.jpg","kind":"photo","alt":"4 piece ring combo with red stone"},{"url":"/products/ring-combo-4pc-green.jpg","kind":"photo","alt":"4 piece ring combo with green stone"}]'::jsonb, null, null, true, false)
  on conflict (slug) do nothing
  returning id
)
insert into variants (product_id, name, swatch, sku, stock, position, try_on_image)
select p.id, v.name, v.swatch, v.sku, v.stock, v.position, v.try_on_image from p, (values
  ('Black', '#111111', 'RING-COMBO4-BLACK', 5, 0, null),
  ('Clear', '#E9EDF2', 'RING-COMBO4-CLEAR', 5, 1, null),
  ('Pink', '#F4A6C0', 'RING-COMBO4-PINK', 5, 2, null),
  ('Red', '#B3122B', 'RING-COMBO4-RED', 5, 3, null),
  ('Green', '#0B6B3A', 'RING-COMBO4-GREEN', 5, 4, null)
) as v(name, swatch, sku, stock, position, try_on_image);

commit;
