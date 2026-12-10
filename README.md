# Radhe Boutique: online store

Website for Radhe Boutique, Nashik: anti-tarnish jewellery, Kashmiri earrings, hasli sets and branded kurtis.

**Stack:** Next.js 15 (App Router, TypeScript, Tailwind 4) · Three.js hero · MediaPipe live try-on · Supabase (database + photo storage) · Razorpay · WhatsApp ordering.

## What works today

**Storefront**
- **Homepage hero:** while the Korean Earrings launch is on, a tilted, endlessly scrolling wall of their photos (`src/components/hero/KoreanHero.tsx`). The original 3D slideshow (`Hero.tsx` + `stage.ts`) comes back by itself when there are fewer than 6 Korean earrings.
- **Empty categories** show an animated "Ye sab shop pe milega" panel that sends people to the shop, Instagram or WhatsApp (`src/components/InStoreOnly.tsx`).
- **On the reels:** the shop's 5 most-viewed Instagram reels, set in `topReels` in `src/config/store.ts`.
- Home, shop-by-category, product pages with per-colour/size stock ("Only 2 left", "Sold out"), and "Notify me on WhatsApp" for sold-out variants.
- **Live try-on** (`/try-on/<product>`): the phone's camera plus MediaPipe face tracking pin earrings to the earlobes (with a little swing) or a necklace under the chin. It runs fully in the browser and the video never leaves the phone. Shoppers can switch colours, save or share a photo, and add to cart. The camera only works on HTTPS or localhost.
- Cart with the **3 kurtis for ₹999** combo applied automatically (`src/config/store.ts` → `bundles`).
- Checkout: **Order on WhatsApp** (opens WhatsApp with the full order typed out). **Razorpay** (UPI/cards) is built but switched off until it is set up: set `onlinePayments: true` in `src/config/store.ts` once the keys are in and a test order works. Cash on delivery is off, and the server refuses COD orders.
- The server re-prices every order and takes stock atomically, so two people can't buy the last piece.

**Admin (`/admin`, phone-first)**
- **Orders:** pack, ship, deliver and cancel (cancelling puts stock back). Confirming a WhatsApp order takes its stock.
- **Add product** in 4 steps: take photos, enter the price, pick a category, add colours/sizes with **online stock**, then review the AI draft and publish.
- **Products:** change the price and the stock, hide a product or feature it on the homepage.
- **Restock alerts:** see who asked to be told when a piece is back, and message them with one tap.

**Photo pipeline** (each part switches on when its key is set)
- `REMOVE_BG_API_KEY`: cuts the product out of the background. The site shows cut-outs on brand pink as the studio shot. The jewellery itself is never redrawn.
- `ANTHROPIC_API_KEY`: drafts the name, a Hinglish description and tags from the first photo.
- **Try-on image:** when a product has a try-on type (earrings or necklace), its first photo's cut-out becomes the try-on image. For earrings, make that first photo **one earring**, front-on, laid flat on a plain background. Products without a cut-out simply don't show the Try-on button.
- The sample earrings and hasli use 3D look-alike PNGs (`public/tryon/`, rendered from the hero models), and the try-on screen labels them as look-alikes.

Online stock is separate from the shop counter. Every variant has a SKU so the billing software can be connected later.

## Korean Earrings (added 20 Nov 2026)

- Category `korean-earrings`, first in the menu: 50 best-sellers from the supplier jewellerywholesalersindia.com, in `src/data/korean-earrings.ts`.
- **Price rule:** 2 × supplier price per pair, rounded **up** to the next number ending in 9 (₹37 → ₹79). Each product's comment holds the supplier cost and link.
- SKUs are `KE-<supplier code>`. Stock is 6 each (one supplier pack). The top 8 are featured.
- Photos load from the supplier's CDN (`cdn.shopify.com`) for now.
- **The shop's own products are hidden, not deleted.** Demo mode: set `HIDE_SHOP_PRODUCTS = false` in `src/data/seed.ts`. Supabase: Admin → Products, or `update products set active = true where category <> 'korean-earrings';`.
- An existing Supabase database: run `supabase/korean-earrings.sql` once. A new one gets everything from `schema.sql` + `seed.sql`.

## Photos and analytics (added 30 Nov 2026)

- **Photo check screen:** picking a photo opens a square crop screen (drag, pinch, zoom, straighten, rotate, mirror, brightness). Nothing uploads until **Upload photo** is pressed. Photos can be re-cropped before publishing, and added, removed or made the cover afterwards (Admin → Products → a product).
- **Where photos live:** Supabase Storage, public bucket `products`, under `YYYY-MM/<random id>`. The product row stores the URL. Demo mode uses `.data/uploads`. Files removed before publishing are deleted; photos removed from a published product stay in storage because old orders may show them.
- **Analytics:** Admin → Analytics. Run `supabase/analytics.sql` once on an existing database. Events are anonymous (random ids, no names, numbers or IPs). Visits made while logged into admin, and bots, are not counted. The page reads up to 50,000 events per request.
- **Wishlist:** heart on products, `/wishlist`, saved on the shopper's phone.

## Search, offers, reviews, suggestions (added 30 Nov 2026)

- **Search and filters** on `/shop` and category pages: words, price band, in stock, sort. Searches show in Admin → Analytics.
- **Offers:** Admin → Offers. Percent, ₹ off or free shipping, with minimum order, total uses, last day and once per mobile number. The server re-checks every code. Free shipping is judged before the coupon. A use is counted when an order is placed, even if it is still waiting for confirmation (cancel it to free the use).
- **Reviews:** anyone can post; they show at once. "Verified buyer" means the number has a confirmed order with that product (the number is not checked by OTP). One review per number per product. Hide a review, or ban the number (hides all its reviews and blocks new ones), in Admin → Reviews.
- **Goes well with:** product page and cart, from bought-together history, matching category, tags, name words and price.
- **Returns:** only damaged products are replaced, reported within 24 hours of delivery (Help page).
- Run `supabase/features.sql` once on an existing database for offers and reviews.

## Fixes (30 Nov 2026)

- Menus list only categories that have products (refreshed within about a minute).
- Admin login locks for 15 minutes after 5 wrong tries from one connection (100 in total). Run `supabase/security.sql` once; without it the count is kept per server instance only.
- Admin → Products has **Copy into our storage** for photos still on the supplier's site.

## Printed vouchers (added 10 Dec 2026)

- **Admin → Offers → Printed vouchers:** make a batch of single-use codes (up to 500 at a time), either **₹ off** or a **free gift**, with a minimum order and a last day. It opens an A4 sheet straight away: 10 vouchers per page, each with its own code (like `RB-K7M3-9QXA`) and a QR code. Print at 100% scale and cut along the dashed lines. Used codes are left off when a batch is printed again.
- **Scanning the QR** opens radheboutique.in with the code saved. It applies by itself in the cart, and waits if the cart is below the minimum order.
- **Free gift:** shows in the cart and the WhatsApp message as a ₹0 line, and on the admin order card as "🎁 1 × <gift> (free gift, pack it too)". Ordinary offers can be a free gift too.
- Each code works once. It counts as used when the order is placed; cancel the order to free it. Codes skip look-alike characters (0/O, 1/I/L, 5/S) and can be typed with or without dashes.
- **Turn off all** on a batch stops every code in it (for example if a stack of slips goes missing).
- Run `supabase/vouchers.sql` once on an existing database (after `features.sql`). Until then ordinary offers keep working, and making vouchers shows a message asking for it.

## New-order alerts (added 10 Dec 2026)

- Every new WhatsApp order, and every online payment, is sent to Telegram with the items, any free gift, the customer's name, number and city, and buttons for **Open in Admin** and **WhatsApp customer**.
- Set it up in **Admin → Alerts**: make a bot with @BotFather, add `TELEGRAM_BOT_TOKEN` in Vercel, have each person press Start in the bot, use **Find chat IDs**, put them in `TELEGRAM_CHAT_IDS` (comma-separated), then **Send test alert**. Redeploy after changing either variable.
- If Telegram is down, the order still goes through; the failure is only logged.

## Faster photos (added 10 Dec 2026)

- Product photos go through Next's image optimiser (`src/lib/img.ts`): each screen gets an AVIF/WebP copy at the size it shows. A 400 KB photo becomes about 13 KB in a grid tile and about 70 KB on a product page. The full-screen viewer still shows the original.
- Works for our own `/products/` files, Supabase Storage and the supplier CDN (`next.config.ts`). If Vercel's image quota is ever a problem, set `NEXT_PUBLIC_RAW_IMAGES=1` to switch it off.

## Run it locally

```bash
npm install
cp .env.example .env.local   # optional at first
npm run dev                  # http://localhost:3000
```

With no Supabase keys the site runs in **demo mode**. It uses the sample catalogue and saves orders to `.data/db.json`. In dev the admin password is `admin`.

## Go live

> **Supabase is required in production.** Without it the site falls back to demo mode, which saves orders to a local file, and that doesn't work on Vercel.

1. **Supabase:** create a project. In the SQL editor, run `supabase/schema.sql` and then `supabase/seed.sql` (the sample catalogue; delete it later if you like). Put the Project URL and the service-role key in `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
2. **Admin:** set `ADMIN_PASSWORD` and a long random `ADMIN_SECRET`.
3. **Razorpay:** start with test keys in `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET`. Add a webhook at `https://<domain>/api/payments/webhook` for the events `payment.captured` and `order.paid`, with the secret in `RAZORPAY_WEBHOOK_SECRET`. Switch to live keys once a test order works end to end.
4. **Deploy** to Vercel and add the env vars. Set `NEXT_PUBLIC_SITE_URL` to the real domain.
5. **Fill in the shop's decisions** in `src/config/store.ts`: shipping fee or free-shipping threshold. Write the return policy in `src/app/(store)/help/page.tsx`.

## Before launch: to confirm
- Prices marked `TODO confirm price` in `src/data/seed.ts` (the clover pendant, stone bracelet and kurti). The other prices come from the shop's reels.
- The sample photos are low-resolution crops from Instagram reels. Replace them with real photos through **Admin → Add product**.

## Try-on notes
- The face model loads from Google's MediaPipe storage by default. To self-host it, download `face_landmarker.task` from Google's MediaPipe models page, put it in `public/mediapipe/`, and set `NEXT_PUBLIC_FACE_MODEL_URL=/mediapipe/face_landmarker.task`.
- The WebAssembly runtime is copied into `public/mediapipe/wasm` by `npm install` (postinstall).
- Placement tuning (earlobe position, sizes, swing) lives in `src/components/tryon/engine.ts`.

## Next up
- Ring try-on (hand tracking).
- A 3D showroom page, and proper `.glb` models for the hero pieces.
- Connecting the billing software, using the SKUs.

## Project map
```
src/app/(store)/      storefront pages (home, shop, product, cart, checkout, order, help)
src/app/admin/        admin pages
src/app/api/          orders, payments, restock, admin APIs
src/components/hero/  3D hero (Hero.tsx + stage.ts)
src/config/store.ts   shop settings, categories, combos
src/lib/db/           data layer (supabase.ts for live, local.ts for demo)
src/lib/pipeline.ts   background removal + AI listing drafts
supabase/             schema.sql, seed.sql, and one-off migrations (features.sql, vouchers.sql, …)
```
