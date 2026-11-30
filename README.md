# Beauteeq by Sarah — website

A premium, mobile-first landing page for a Malaysian beauty boutique
(makeup, skincare, shoes and bags), with English / Bahasa Melayu support.

Built with **Next.js** (App Router, plain JavaScript + JSX) and **no other
frameworks** — one commented CSS file, hand-written components. Deployed
free on Vercel.

## Run it locally

```bash
npm install     # first time only
npm run dev     # start the dev site
```

Open <http://localhost:3000>. Saved edits appear automatically.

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

## Adding text in both languages

Never type visible words directly in a component. Add a key to
`lib/i18n/en.js` **and** `lib/i18n/bm.js`, then use
`const { t } = useLanguage()` in the component and read `t.someSection.someKey`.

## Deploying (free live link)

1. Push this repo to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new), import the repo.
3. Click Deploy — Vercel gives a free `https://….vercel.app` link.

No environment variables are needed for the landing page. When the payment
step arrives, keys go in `.env.local` (copy from `.env.local.example`),
which is git-ignored — never commit secrets.

## Roadmap (not built yet, by design)

- Product catalogue pages (`/makeup`, `/skincare`, …)
- Cart + checkout
- Online payment via a Malaysian gateway in test mode
- Admin page for staff to edit promotions (the data shape in
  `data/promotions.js` is already designed for this)

## Regenerating placeholder images

```
node scripts/make-placeholders.mjs
```
