# Beauteeq by Sarah - website

The live, mobile-first website for **Beauteeq by Sarah**, a beauty boutique
in Sri Aman, Sarawak (makeup, skincare, fragrance, shoes and bags). Every
page works in English and Bahasa Melayu.

Customers can browse the catalogue, search, try lipstick shades on with
their camera, and place orders for pickup or delivery. Staff run everything
(products, banners, promotions, orders) from one admin page, with no code
changes needed.

Built with **Next.js 14** (App Router, plain JavaScript + JSX) and **no UI
framework**: one commented CSS file and hand-written components. Data lives
in a free **Supabase** database, and the site is deployed free on **Vercel**.

## Features

### For customers

| Page | What it does |
| --- | --- |
| `/` | Landing page: hero banner carousel, category tiles, promotions (with flyers), best sellers, try-on call-to-action |
| `/makeup`, `/skincare`, `/fragrance`, `/bags`, … | Catalogue pages: live stock, prices and sale prices, paginated |
| `/product/[id]` | Product page with description, enlarged photo and add-to-cart |
| `/search?q=…` | Live search by product name or brand, shareable as a link |
| `/tryon` | Virtual lipstick try-on with the phone camera (runs on the device, nothing uploaded) |
| `/cart` | Cart and guest checkout (no account needed) |

**Checkout flow**

1. The customer adds items (the cart is saved in the browser).
2. At checkout they enter their name and phone number and pick a delivery option:
   - Pickup in store (free)
   - Sri Aman delivery: RM5
   - Sarawak: RM10 (max 3 items)
   - Peninsular / Sabah: RM15 (max 2 items)
   - Other / custom: postage arranged on WhatsApp
3. The server checks live stock and uses the real prices, not the ones the browser sent.
4. The success screen shows the order number, the **payment QR**, and a
   WhatsApp button so the customer can send their order summary and proof
   of payment to the shop.

A floating WhatsApp button and an EN/BM toggle appear on every page.

### For staff (`/admin`)

Log in once with the staff account. The tabs are:

- **Orders**: new orders arrive with a chime. One big button per order
  moves it to the next step, and pre-written WhatsApp messages go to the
  customer. Marking an order completed reduces stock automatically.
  Finished orders can be deleted.
- **Products**: add, edit and delete products with photo upload, sale
  prices (type RM3.99 directly), stock, and EN/BM descriptions. Includes a
  searchable table.
- **Banners**: upload hero slides, link them, reorder them, show/hide, delete.
- **Promotions**: manage promotion cards and upload PDF flyers. Each page
  is turned into an image in the browser so it displays well on phones.

Public pages fall back to built-in sample content if the database can't be
reached, so the site never looks broken.

## Run it locally

```bash
npm install
```

```bash
npm run dev
```

Open <http://localhost:3000>. Saved edits appear automatically.

Copy `.env.local.example` to `.env.local` and fill in the two Supabase
values. `.env.local` stays on your laptop only. Never commit it.

## Database setup (one-time)

Follow [`SUPABASE-SETUP.md`](SUPABASE-SETUP.md) to create the project and
the staff login. In the Supabase SQL editor, run the files in `supabase/`
in this order:

1. `schema.sql`: products table, staff-only write rules, photo storage
2. `fix-grants.sql`
3. `migrate-decimal-discounts.sql`
4. `banners-table.sql`
5. `orders-table.sql`
6. `migrate-descriptions.sql`
7. `promotions-table.sql`
8. `migrate-delivery.sql`

## Project map: where to change things

| I want to change…                        | Open this file                          |
| ---------------------------------------- | --------------------------------------- |
| Colours, fonts, spacing                  | `app/globals.css` (tokens at the top)   |
| Any visible text (EN and BM)             | `lib/i18n/en.js` + `lib/i18n/bm.js`     |
| WhatsApp number, address, opening hours, socials | `data/shopInfo.js`              |
| Payment QR image                         | `public/images/qr.jpeg`                 |
| Delivery fees and item limits            | `DELIVERY_OPTIONS` in `app/cart/page.jsx` (the server checks them in `app/api/orders/route.js`) |
| WhatsApp order message wording           | `lib/orderMessages.js`                  |
| Category tiles / hide a category         | `data/categories.js` (`visible: false`) |
| Try-on lipstick shades                   | `data/tryonShades.js`                   |
| Products, banners, promotions, orders    | The `/admin` page (no code needed)      |
| Fallback content if the database is offline | `data/heroSlides.js`, `data/promotions.js`, `data/featuredProducts.js` |
| Image credits / replacing photos         | `public/images/CREDITS.md`, `public/images/README.md` |

### Code layout

```
app/              pages (App Router) + api/ routes
  api/auth        staff login / session refresh
  api/products    product CRUD (writes need staff login)
  api/banners     banner CRUD
  api/promotions  promotion CRUD
  api/orders      place order (public) + manage orders (staff)
components/       customer-facing UI
components/admin/ admin tabs and shared admin helpers
lib/              Supabase client, products, cart, i18n, order messages, PDF→image
data/             shop facts + fallback content
supabase/         SQL to set up and migrate the database
```

## Adding text in both languages

Never type visible words directly in a component. Add a key to
`lib/i18n/en.js` **and** `lib/i18n/bm.js`, then use
`const { t } = useLanguage()` in the component and read `t.someSection.someKey`.

## Deploying

1. Push to GitHub.
2. Import the repo at [vercel.com/new](https://vercel.com/new).
3. Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` as
   Environment Variables, then deploy.

After that, every merge to `main` redeploys automatically.

## Regenerating placeholder images

```bash
node scripts/make-placeholders.mjs
```
