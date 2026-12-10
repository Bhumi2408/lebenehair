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
- **Pages** – SEO for every page; About Us content; policy pages and new pages
- **Blog Posts**, **Coupons**, **Reviews** (approval), **Orders** (status, tracking, refunds, invoices)
- **SEO & Analytics** – site URL, titles, social image, Google/Bing verification, GA4/GTM/Pixel, robots, sitemap, 301 redirects
- **Settings** – store details, socials, footer, payments, shipping & tax, shop page banners

## Deployment notes

- Set `JWT_SECRET` (the app refuses to start admin sessions in production without it).
- On serverless hosts (e.g. Vercel) set the `CLOUDINARY_*` variables, because uploaded files can't be stored on disk there.
- Set the Website URL in **Admin → SEO** so canonical URLs and the sitemap use your domain.
