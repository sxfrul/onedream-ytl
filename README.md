# Beauteeq by Sarah — website

A premium, mobile-first site for a Malaysian beauty boutique (makeup,
skincare, shoes and bags), with English / Bahasa Melayu support, a public
product catalogue, and a staff admin page for managing stock.

Built with **Next.js** (App Router, plain JavaScript + JSX) and **no other
frameworks** — one commented CSS file, hand-written components. Products
live in a free **Supabase** database. Deployed free on Vercel.

## Run it locally

```bash
npm install     # first time only
npm run dev     # start the dev site
```

Open <http://localhost:3000>. Saved edits appear automatically.

**Before staff can save products**, the database needs a one-time setup
(~10 min, team lead only): follow [`SUPABASE-SETUP.md`](SUPABASE-SETUP.md).
Until then the site shows sample products, so it never looks broken.

## Key pages

| Page | What it is |
| --- | --- |
| `/` | Landing page (hero, categories, promotions, best sellers) |
| `/makeup` … `/bags` | Public catalogue — live stock, prices, discounts |
| `/admin` | Staff page — login once, then add/edit/delete products |
| product tap | Enlarged view with an **order via WhatsApp** button |

## Project map — where to change things

| I want to change…                        | Open this file                          |
| ---------------------------------------- | --------------------------------------- |
| Colours, fonts, spacing                  | `app/globals.css` (tokens at the top)   |
| Any visible text (EN and BM)             | `lib/i18n/en.js` + `lib/i18n/bm.js`     |
| WhatsApp number, address, opening hours  | `data/shopInfo.js`                      |
| Hero banner photos / order of slides     | `public/images/hero/` + `data/heroSlides.js` |
| Category tiles                           | `public/images/categories/` + `data/categories.js` |
| **Promotions (staff!)**                  | `data/promotions.js` + text in `lib/i18n/en.js`/`bm.js` |
| Best-seller products                     | `data/featuredProducts.js`              |
| Placeholder images → real photos         | see `public/images/README.md`           |
| The products database / staff login      | see `SUPABASE-SETUP.md`                 |

## Adding text in both languages

Never type visible words directly in a component. Add a key to
`lib/i18n/en.js` **and** `lib/i18n/bm.js`, then use
`const { t } = useLanguage()` in the component and read `t.someSection.someKey`.

## Deploying (free live link)

1. Push this repo to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new), import the repo.
3. Add the two Supabase values as Environment Variables (see
   SUPABASE-SETUP.md step 6), then click Deploy — Vercel gives a free
   `https://….vercel.app` link.

`.env.local` stays on your laptop only — never commit it.

## Roadmap (not built yet, by design)

- Cart + checkout
- Online payment via a Malaysian gateway in test mode
- Admin editing of promotions + hero slides (same pattern as products:
  move the data files into database tables)

## Regenerating placeholder images

```
node scripts/make-placeholders.mjs
```
