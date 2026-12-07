# 💄 Beauteeq by Sarah — Website

**A e-commerce site for Beauteeq by Sarah**, which is a beauty boutique at Plaza Simanggang, Sri Aman,
selling makeup, skincare, fragrance and bags. This is the shop's website.

You can browse what's in stock, see what's on sale, and try lipstick shades
on with your phone camera before you buy. When you've found what you like,
order it online and either collect it from the shop or have it delivered
anywhere in Malaysia. Payment and any questions go through WhatsApp, so
you're always talking to a real person at the shop. The whole site is in
English and Bahasa Melayu.

Sarah and her staff is responsible to update products, prices, banners and promotions
themselves through the developed Admin Dashboard, so the site always shows what's actually on the shelf.


**[🎬 CLICK BELOW FOR DEMO VIDEO](https://drive.google.com/file/d/1tf7aqpXA328KKQRMZ70FeaIxxHNyub56/view?usp=sharing)**

[<img width="720" height="409" alt="Beauteeq by Sarah Demo Video" src="https://github.com/user-attachments/assets/08ead1a9-feb1-46ce-9fb4-778fcbf2bda9" />](https://drive.google.com/file/d/1tf7aqpXA328KKQRMZ70FeaIxxHNyub56/view?usp=sharing)

<img width="720" height="409" alt="image" src="https://github.com/user-attachments/assets/f20a6947-7d3f-4320-8810-f2a3ea839e85" />

## Tech Stack

| Category | Technology | Purpose |
|---|---|---|
| **Frontend** | Next.js 14 | React-based web framework |
| | React 18 | UI component library |
| | JavaScript (JSX) | Application logic and UI development |
| | CSS | Styling and layout |
| | MediaPipe | Camera-based virtual lipstick try-on |
| | pdfjs-dist | PDF rendering and downloads |
| | Custom i18n | English and Bahasa Melayu language support |
| **Backend** | Next.js API Routes | Backend API endpoints |
| | Supabase (PostgreSQL) | Database management |
| | Supabase Auth | Staff authentication and login |
| **Deployment** | Vercel | Website hosting and deployment |


## Features

### For customers

| Page | What it does |
| --- | --- |
| `/` | Landing page: hero banner carousel, category tiles, promotions (with flyers), best sellers, try-on call-to-action |
| `/makeup`, `/skincare`, `/fragrance`, `/bags`, … | Catalogue pages: live stock, prices and sale prices, paginated |
| `/product/[id]` | Product page with description, enlarged photo and add-to-cart |
| `/search?q=…` | Live search by product name or brand, shareable as a link |
| `/tryon` | Virtual lipstick try-on with the phone camera. Uses Google's **MediaPipe** Face Landmarker to track the lips live in the browser. Nothing is uploaded. |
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
