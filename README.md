# gro.ai — Full-Stack Cloudflare Pages + D1 + Razorpay Production Setup

## Folder Structure
- `index.html` — Frontend Creator Studio + SEO Schema + Razorpay Checkout
- `privacy.html` & `terms.html` — India DPDP-compliant Privacy Policy & Terms
- `robots.txt` & `sitemap.xml` — Google Search Console indexing files
- `_headers` — Edge security headers (HSTS, X-Frame-Options, nosniff)
- `wrangler.toml` & `schema.sql` — Cloudflare D1 SQLite database config
- `functions/api/auth/` — PBKDF2 password hashing + HttpOnly session cookies (`register.js`, `login.js`, `me.js`, `logout.js`)
- `functions/api/billing/` — Razorpay Subscriptions (`create-subscription.js`) + HMAC-SHA256 webhook (`webhook.js`)
- `functions/api/studio/generate.js` — Server-verified Pro paywall & hidden AI API proxy

## Deployment Steps
1. Upload all files/folders to your GitHub repository.
2. In Cloudflare Dashboard -> **Storage & Databases** -> **D1 SQL Database**, create `gro-ai-db`, run `schema.sql` in the Console tab, and copy the Database ID into `wrangler.toml`.
3. In Cloudflare Pages -> **Settings** -> **Bindings**, bind D1 variable `DB` to `gro-ai-db`.
4. In Cloudflare Pages -> **Settings** -> **Environment Variables (Secrets)**, add:
   - `RAZORPAY_KEY_ID`
   - `RAZORPAY_KEY_SECRET`
   - `RAZORPAY_WEBHOOK_SECRET`
   - `RAZORPAY_MONTHLY_PLAN_ID` (₹399/mo plan ID from Razorpay)
   - `RAZORPAY_YEARLY_PLAN_ID` (₹1,299/yr plan ID from Razorpay)
   - `AI_VIDEO_API_KEY` (your chosen lip-sync/video provider key)
5. In Razorpay Dashboard -> **Webhooks**, set URL to `https://yourdomain.com/api/billing/webhook` and enable `subscription.activated`, `subscription.charged`, and `subscription.cancelled`.
6. Submit `https://yourdomain.com/sitemap.xml` in Google Search Console.
