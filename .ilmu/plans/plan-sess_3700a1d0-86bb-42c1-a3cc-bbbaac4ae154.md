# Step 2 — Staff Admin (stock management) + Public Catalogue

## What you decided
- **Database: Supabase** (free tier) — holds products, stock, discounts, categories
- **Login: one shared staff account** (email + password, kept in Supabase, never in code)
- **Scope: admin + public catalogue**, so stock updates show up on the live site immediately

## Architecture (beginner-friendly, no new complexity for teammates)

```
Google Docs (your current stock list)
        ↓  (staff retypes once into the admin form)
/admin  (password-protected staff page)
        ↓  writes to
Supabase "products" table
        ↓  read by
/makeup, /skincare, ... (public catalogue pages, one per category)
        ↘ read by
Landing page Best Sellers row (now live from Supabase too)
```

The admin page saves to the database; the public pages read from it. **Nothing in `components/` gets rewritten** — the existing data files stay as fallbacks so the site still works if the database is unreachable.

## Data model (one `products` table)

| column | type | notes |
|---|---|---|
| id | auto | |
| name | text | product name (not translated) |
| brand | text | |
| category | text | `makeup` / `skincare` / `fragrance` / `shoes` / `bags` |
| price | numeric | RM |
| discount_percent | int | 0 = no discount; sale price computed automatically |
| stock_qty | int | 0 = shows "Out of stock" |
| image_url | text | path like `/images/products/xyz.jpg` or an uploaded URL |
| alt_en / alt_bm | text | screen-reader text, both languages |
| best_seller | boolean | ribbon on the card |
| is_active | boolean | staff can hide a product without deleting |
| created_at / updated_at | auto | so staff see "last updated" |

## Pages & features

**1. `/admin` — the staff page (mobile-friendly, big touch targets)**
- Simple email + password login → shared account
- **Product list**: searchable, filter by category, shows stock + price + discount at a glance
- **Add / edit / delete** products (delete asks "are you sure?" first)
- **Discount field**: enter 20% → the site computes and shows the reduced price with the old price crossed out (no mental math for staff)
- **Stock field**: plain number; 0 automatically shows "Out of stock" on the public side
- **Categories tab** (or filter dropdown): manage which categories exist
- **Images**: paste an image URL OR upload → stored in Supabase Storage, no technical knowledge needed
- All text in EN + BM dictionaries (staff page also bilingual — your mother's staff may be more comfortable in BM)

**2. Catalogue pages `/makeup`, `/skincare`, `/fragrance`, `/shoes`, `/bags`**
- One dynamic route `[category]` renders all five from the same code
- Product cards (same design as Best Sellers) with: image, brand, name, sale price (crossed-out original when discounted), "Out of stock" badge, "Best Seller" ribbon
- Clicking a product opens **enlarged view with a WhatsApp "Ask / order via WhatsApp" button** — real Malaysian small-shop behaviour, and it's your checkout-free way to sell during the hackathon
- Category tiles on the landing page now link to these real pages instead of `#featured`
- Loading and empty states ("no products in this category yet")

**3. Landing page Best Sellers** — switched from static `data/featuredProducts.js` to live Supabase data with the static file as offline fallback

**4. Promotions stay data-file-based** for now (per your earlier instruction) — they'll move into the admin in a later step, same pattern.

## Security
- Supabase project URL + anon key in `.env.local` (git-ignored, `.env.local.example` updated) — these are safe to expose publicly **only** combined with Row Level Security policies that I'll set up: public users can only READ products; writes require the staff login
- Staff password never in the code
- All admin API calls go through Next.js API routes (`app/api/products/route.js`) so the browser never talks to the database directly with write permissions

## New files (roughly)
```
app/admin/page.jsx            # login + product manager
app/[category]/page.jsx       # public catalogue (one code file, 5 categories)
app/api/products/route.js     # GET public list, POST/PUT/DELETE staff-only
app/api/auth/route.js         # shared staff login check
lib/supabase.js               # one client setup, env vars
lib/products.js               # shared read/write helpers
lib/i18n/en.js + bm.js        # new admin + catalogue strings
supabase/schema.sql           # the table + security policies (run once)
components/  admin/…          # LoginForm, ProductTable, ProductForm
```

## What I need from you (one-time, ~10 minutes)
After I build, you'll create the free Supabase project (supabase.com → sign in with GitHub → New project), paste 2 values from its dashboard into `.env.local`, and click "run" on my `supabase/schema.sql` in its SQL editor. I'll give exact click-by-click instructions.

## Git commits (small steps as before)
login/auth → database helpers → API routes → admin page → catalogue pages → landing page live-data switch → docs

## Not built this step
Cart, checkout, online payment, admin editing of promotions/hero slides (the foundations are ready for all of these, they're just later steps).