# Trusted Hands Medical Services — Website & Admin

Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS v4 · MongoDB Atlas + Mongoose · Zod · React Hook Form · Lucide icons. Built to deploy on Vercel.

## What's included
- **Public pages:** `/`, `/about`, `/services`, `/testimonials`, `/contact`. There's also a site-wide booking modal ("Book Online").
- **Forms:** service and quote requests, booking requests, and testimonial submissions. They're validated in the browser and on the server, rate-limited, protected by a honeypot, and saved to MongoDB *before* any email is sent.
- **Non-Medical Home Care:** licensing is shown as pending everywhere, and the server blocks bookings for it. A service marked "pending" can never be booked. Visitors can only request information.
- **Admin (`/admin`):** dashboard with live statistics; bookings (search, filter, status, notes, date changes, delete, confirmation email); inquiries (read/unread, status, notes, delete); testimonials (approve, reject, publish, unpublish, edit, add, delete); services (full CRUD, licensing, booking toggle); page content and SEO for all 5 pages; media library; site settings.
- **Images:** stored as binary data in MongoDB, so they survive redeploys. Files over 3 MB upload in chunks to stay under Vercel's 4.5 MB request limit (8 MB maximum). The server checks each file's actual content signature and rejects SVG files and executables. Filenames are unique, so images can be cached long-term. An image that's still in use can't be deleted. Replacing an image uploads the new one first and then updates every reference to it.
- **Caching:** public content uses `'use cache'` with cache tags. Each admin save invalidates the affected content (`revalidateTag(tag, { expire: 0 })`), so changes show immediately. Admin pages, sessions, bookings, and inquiries are never cached.
- **Security:** bcrypt password hashing (12 rounds); random session tokens, stored only as hashes in the database; HttpOnly, SameSite=Lax cookies (Secure, with the `__Host-` prefix, in production); session expiry and logout invalidation; a CSRF token plus a same-origin check on every admin change; login and form rate limits stored in MongoDB; every admin page and API route checks the session itself (`proxy.ts` is only a fast redirect).
- **SEO:** a title and description per page (editable), canonical URLs, Open Graph and Twitter tags, `sitemap.xml`, `robots.txt` (blocks `/admin` and `/api`), Organization and Service structured data, and `noindex` on admin pages.

## Setup
1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in the values. Use `.env` instead if you want the CLI scripts to read the file automatically.
3. **MongoDB Atlas:** create a cluster and a database user. Under Network Access, allow `0.0.0.0/0` (needed for Vercel). Copy the connection string into `MONGODB_URI`.
4. `npm run seed` adds the default settings, pages, and 3 services. It's safe to re-run: it **never overwrites** content an admin has edited, and it creates no fake reviews.
5. `npm run admin:create` creates the administrator. It prompts for the email and password, or you can set `ADMIN_EMAIL`/`ADMIN_PASSWORD`. The password needs 12+ characters, upper- and lowercase letters, and a number. Re-running it for the same email resets the password and signs out all sessions.
6. `npm run dev` and open http://localhost:3000. The admin is at `/admin`.

## Email (SMTP)
Set `SMTP_HOST`, `SMTP_PORT` (587 = STARTTLS, 465 = SSL), `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, and `BUSINESS_EMAIL`. Any SMTP provider works (Google Workspace, Microsoft 365, SendGrid, Postmark, Resend SMTP, and others). Without SMTP, submissions are still saved and the dashboard shows "Email notifications are off". Each submission records its real email result (`sent` / `failed` / `skipped`). A failure is never reported as sent.

Emails sent: new booking (to the business), new inquiry (to the business), acknowledgement (to the customer), and booking confirmation (to the customer, when an admin sets the status to Confirmed).

## Deploying to Vercel
1. Push the code to a Git repository and import it in Vercel. The Next.js preset needs no extra configuration.
2. Add the environment variables from `.env.example` for Production (and Preview if you use it). `NEXT_PUBLIC_SITE_URL=https://trustedhandsmedicalservices.org`.
3. Deploy, then run `npm run seed` and `npm run admin:create` once from your machine against the production `MONGODB_URI`.
4. **Domain:** in Vercel, go to Project, then Settings, then Domains, and add `trustedhandsmedicalservices.org` and `www.trustedhandsmedicalservices.org`. Then add the DNS records Vercel shows at your registrar (an A record `76.76.21.21` for the apex domain and a CNAME `cname.vercel-dns.com` for `www`).

## Scripts
`npm run typecheck` · `npm run lint` · `npm test` (Vitest) · `npm run build` · `npm run check` (all four)

## Notes and open items
- **Content still needed from the client:** an address, business hours, and social links (all optional and editable in Settings; none are shown until provided). The photos are free-licence Unsplash images used as starter visuals; replace them with real team photos when available.
- Once non-medical home care licensing is approved, go to Admin → Services → Non-Medical Home Care, set Licensing to **Licensed**, and turn on **Online booking**. Then update the wording in the description and on the About page.
- Locally, `next start` streams image responses, so `Content-Length` may not appear on `/api/uploads/...` even though the handler sets it.
- Rate limiting reads the client IP from `x-forwarded-for`. Vercel sets that header itself; behind other proxies, make sure it can be trusted.
