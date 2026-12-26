# ReliefAdda — CNC Relief Design Store

Storefront for selling CNC relief design files with INR pricing.

> **Demo designs and demo packs have been removed.** The catalogue is empty
> until Rahul's real designs are uploaded — only his real designs will be listed.
Domain `reliefadda.in` to be attached later. No paid services required to run.

**Stack:** Next.js 15 (App Router) + TypeScript + custom CSS (clay-relief theme),
Turso/libSQL-ready data layer; catalogue currently empty (real designs pending).

## Run locally
```bash
npm install
cp .env.example .env.local   # optional — site runs with no env at all
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
```
Without Turso env vars the catalogue serves from `src/lib/data.ts` (currently `products=[]`, `packs=[]`).
Cart persists in `localStorage`. Checkout records a pending order via
`POST /api/orders` (prices re-validated server-side) and offers WhatsApp
order / copy-order. Set `NEXT_PUBLIC_WHATSAPP_NUMBER=91XXXXXXXXXX` to enable
the direct WhatsApp button.

## Project map
- `src/app/page.tsx` — hero, trust strip, catalog, packs (empty state until real designs added)
- `src/components/Catalog.tsx` — category filter + search + sort
- `src/app/products/[slug]/page.tsx` — product detail + Product JSON-LD
- `src/app/cart/page.tsx` — cart, order form, WhatsApp checkout placeholder
- `src/app/licence`, `src/app/faq` — licence & FAQ
- `src/app/sitemap.ts`, `src/app/robots.ts`, metadata in `src/app/layout.tsx` — SEO
- `src/lib/data.ts` — catalogue (currently empty; add Rahul's real designs/packs here)
- `src/lib/db.ts` — Turso/libSQL layer, data.ts fallback when env absent
- `src/components/ReliefArt.tsx` — SVG clay-style artwork (replace with real covers)
- `schema.sql` — Turso schema; `seed.sql` — empty (demo inserts removed)

## Launch checklist (exact steps)

### 1. GitHub
```bash
cd reliefadda && git init && git add -A && git commit -m "ReliefAdda store v1"
# create empty repo "reliefadda" on github.com (Rahul's account), then:
git remote add origin https://github.com/<username>/reliefadda.git
git branch -M main && git push -u origin main
```
Then in Muse's GitHub app installation, grant access to the `reliefadda` repo.

### 2. Turso (free tier)
1. Sign up at turso.tech with the same Gmail; create database `reliefadda` (region: Mumbai `bom` if offered).
2. Apply schema + seed:
   ```bash
   turso db shell reliefadda < schema.sql
   ```
   (or paste both files into the dashboard SQL console)
3. Get URL + token: `turso db show reliefadda --url` and `turso db tokens create reliefadda`.
4. Set env vars (locally in `.env.local`, on Vercel in project settings):
   `TURSO_DATABASE_URL=libsql://...` and `TURSO_AUTH_TOKEN=...`
   The site switches from data.ts to Turso automatically. Never commit the token.

### 3. Vercel (free Hobby tier)
1. Import the GitHub repo at vercel.com/new (framework auto-detected: Next.js).
2. Add env vars: `NEXT_PUBLIC_SITE_URL=https://reliefadda.in`,
   `NEXT_PUBLIC_WHATSAPP_NUMBER=91...`, `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN`.
3. Deploy; verify the `*.vercel.app` URL (home, a product page, cart, `/api/products`).
4. Domain (after Rahul buys `reliefadda.in`, e.g. GoDaddy ₹99 promo):
   Vercel project → Settings → Domains → add `reliefadda.in` + `www.reliefadda.in`;
   at the registrar set the DNS records Vercel shows (A `76.76.21.21` / CNAME `cname.vercel-dns.com` — use Vercel's displayed values, they are authoritative).
5. Submit `https://reliefadda.in/sitemap.xml` in Google Search Console.

### 4. Payments — Razorpay / UPI (TODO, needs Rahul's KYC)
- **Launch-simple (now):** WhatsApp order + manual UPI payment + send download link.
  Already wired in the cart page; only `NEXT_PUBLIC_WHATSAPP_NUMBER` is needed.
- **Razorpay (later):** Rahul creates a Razorpay account (PAN + bank account for
  settlements; GST optional for small turnover — confirm current rules).
  Then: create order in `POST /api/orders` via Razorpay Orders API, open
  Razorpay Checkout with `NEXT_PUBLIC_RAZORPAY_KEY_ID`, verify signature in a
  webhook route, set `orders.status='paid'`, insert `downloads` rows with
  expiring tokens, email/WhatsApp the links. Keys go in env vars only
  (`RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`) — never in code or chat.
- **File delivery:** store design ZIPs in private object storage (e.g. Cloudflare
  R2 free tier / Vercel Blob) keyed by `products.file_key`; serve via signed,
  expiring URLs from the `downloads` token. Do not put paid files in `public/`.

### 5. Before taking money — content & rights
- [ ] Replace SVG placeholder artwork with real matte-clay cover renders per design
      (`products.cover_url`), exported from Rahul's own library.
- [ ] Upload the actual design files and set `file_key` per product/pack.
- [ ] **Rights confirmation:** only list designs Rahul owns or has resale rights to.
      Catalogue-sourced designs (incl. deity artwork) must be confirmed before listing.
- [ ] Confirm final prices, pack contents and licence terms.
- [ ] Add real WhatsApp number, support email, refund policy page, GST invoice flow if applicable.

## Admin (for now)
Catalogue edits = edit `src/lib/data.ts` + `seed.sql`, or update Turso rows directly:
```sql
UPDATE products SET price=<price> WHERE slug='<real-design-slug>';
SELECT * FROM orders ORDER BY created_at DESC LIMIT 20;
```
A password-protected `/admin` UI can be added once Turso + auth are connected.
