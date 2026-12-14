# Lebene – Store & Admin

Next.js 16 (App Router) e-commerce site for Lebene hair extensions, with a built-in admin panel at `/admin`.

## Setup

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in at least `MONGODB_URI` and `JWT_SECRET`.
3. `npm run dev` and open http://localhost:3000
4. Open http://localhost:3000/admin – the first time, it asks you to create the **first admin account**.
5. (Optional) On the dashboard, click **Import Demo Content** to load sample categories, products, blogs and a `WELCOME10` coupon.

The database must be reachable during `next build`, because product, category and blog pages are pre-rendered.

## Who can access the admin panel?

| Account | How it is created | Admin access |
| --- | --- | --- |
| First admin | `/admin/login` – only while **no admin exists** | Full |
| Admin / Manager | By an Admin in **Customers → Admin & Staff** | Admin: full · Manager: limited |
| Customer | Registers on the website | **None** – admin login is refused |

- Once an admin exists, the "create admin" screen is permanently closed.
- **Managers** can handle orders, products, content and customers, but **cannot** change payment keys, SEO scripts, shipping/tax, staff accounts or import demo data.
- Blocking an account or removing its role takes effect immediately; the role is re-checked on every admin request.
- Login is rate-limited (8 failed attempts per 15 minutes per email + IP).
- For a fresh deployment you can set `ADMIN_SETUP_KEY`; the first admin can then only be created by someone who knows the key.

## Payments (Razorpay)

Add keys in **Admin → Settings → Payments** (or `RAZORPAY_*` env vars). In the Razorpay dashboard, add the webhook
`https://YOUR-DOMAIN/api/payment/webhook` with the same webhook secret (events: `payment.captured`, `payment.failed`, `refund.processed`).
Cash on Delivery can be switched on/off with an optional charge and maximum order value.

## Where things are managed

- **Homepage** – every section (banner, products, deal of the week with countdown, FAQ, reviews…)
- **Products** – images, variants, stock, Trending / Featured / New flags, FAQs and SEO per product
- **Categories** – banners, menu/homepage visibility and SEO per category
- **About Us** – all text, photos, stats and FAQs of the About Us page
- **Pages & Policies** – full text of Privacy, Terms, Shipping, Refund… pages, new pages, and SEO for every page
- **Image alt text** – every image picker (products, blog covers, categories, homepage, About Us, logo, banners) has an *Alt text* box under the image. Images inside page/blog text: double-click the image in the editor to change its alt. The *default alt text* set in the Media Library is filled in automatically when you pick that image.
- **Blog Posts**, **Coupons**, **Reviews** (approval), **Orders** (status, tracking, refunds, invoices). Orders cannot be deleted – cancel them instead.
- **Return / refund requests** – Orders → *Return / refund requests* tab: see the customer's photos/videos, then approve (optionally refunding) or reject.

## Cancellations, returns & refunds

- Customers can **cancel** an order themselves (My Account, Track Order or the order-success page) until it is **shipped**. Stock is restored and paid online orders are refunded through Razorpay automatically.
- Within **7 days of delivery** customers can request a **Return** or **Refund**, with up to 6 photos/videos (photos ≤ 8MB, videos ≤ 50MB). Nothing happens until an admin approves it. The window counts from when the order is marked *Delivered*. Only **one** request is allowed per order – once it is approved or rejected, no new request can be submitted.

## Login: forgot password & Google

- **Forgot password** (customer *My Account* and admin login) emails a one-time link valid for 30 minutes. It needs email to be set up: with Gmail, set `SMTP_USER` (your Gmail) and `SMTP_PASS` (an [App Password](https://myaccount.google.com/apppasswords), needs 2-Step Verification). A reset signs the admin out of other devices.
- **Continue with Google** works once `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are set (until then the button shows "Google login is not available right now"). In Google Cloud Console → Credentials → OAuth client ID (*Web application*) add these **Authorized redirect URIs**:
  - `https://www.lebenehair.com/api/auth/google/callback` (and the non-www version if the site opens on both)
  - `http://localhost:3000/api/auth/google/callback` for local testing
- Google login is for customers only (My Account page). A Google login with the same email as an existing customer account signs into that account. Admin / manager accounts cannot use Google – they always log in with email + password.
- Approving a *Return* marks the order Returned and adds the stock back. A refund is sent through Razorpay for online payments, or just marked as refunded for COD (pay the customer yourself).
- The customer's photos/videos are **deleted automatically 2 days after** the request is approved or rejected (only files in the `returns` folder – never product images). On a normal server this runs every hour by itself; on serverless hosts schedule `GET /api/cron/return-media` with the header `Authorization: Bearer <CRON_SECRET>`.
- **SEO & Analytics** – site URL, titles, social image, Google/Bing verification, GA4/GTM/Pixel, robots, sitemap, 301 redirects
- **Settings** – store details, socials, footer, payments, shipping & tax, shop page banners

## Deployment notes

- Set `JWT_SECRET` (the app refuses to start admin sessions in production without it).
- On serverless hosts (e.g. Vercel) set the `CLOUDINARY_*` variables, because uploaded files (images and customers' return photos/videos) can't be stored on disk there. Vercel also limits uploads to about 4.5MB per request, so large return videos need a VPS-style host (or Cloudinary direct uploads).
- On a VPS / Node host, keep the `uploads/` folder between deployments (don't delete it when you redeploy).
- Set the Website URL in **Admin → SEO** so canonical URLs and the sitemap use your domain.

### Admin changes go live immediately – no rebuild needed

Products, categories, blogs, pages, homepage and settings are cached for speed, but every save in the admin panel
clears the matching cache, so the next visitor sees the change right away (see the `site` profile in `next.config.mjs`).
As a safety net the cache also refreshes itself every 60 seconds. Run **one** `next start` process (or Vercel);
if you run several instances behind a load balancer, changes can take up to a minute to reach all of them.
