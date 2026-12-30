# Maharavi Digi Solutions — Platform Documentation

Premium digital agency website + Supabase-powered admin CMS.

**Innovate. Design. Deliver.**

---

## 1. What was built

### Public website
- Home (hero with golden-M 3D globe, animated counters, about preview, 8 services, featured projects, FAQs, CTA)
- About, Services overview, 8 individual SEO service pages
- Portfolio with category filters + dynamic case study pages
- Contact page with enquiry form (stored in Supabase)
- Blog index + article pages, Privacy Policy, Terms, 404
- Floating WhatsApp button on every public page
- Premium preloader, glass navbar with mobile slide-out menu

### Admin panel (`/admin`)
- Login at `/admin/login` — username `admin` maps to the Supabase Auth account
- Dashboard overview (real counts only)
- Services, Portfolio + categories, Case Study builder (drag-and-drop, 15 block types)
- Media Library (image/video/PDF uploads to Supabase Storage)
- Testimonials, FAQs, Blog, Enquiries, Messages, SEO Manager, Analytics, Settings (incl. password change), Admin Users

### Special components (image-only, sandboxed iframes)
- 3D Coin Viewer (2 images, auto-rotation, click-to-flip)
- 5-image 3D Book Viewer (cover + two page turns)
- Animated Project Hub Diagram (six orbit nodes, data pulses)

---

## 2. Admin login

| Field | Value |
|---|---|
| URL | `/admin/login` |
| Username | `admin` |
| Password | `Maharavi@Admin2026` |

The username maps to the Supabase Auth user `admin@maharavidigisolutions.com`.
Public sign-up is disabled — accounts exist only if created by the super admin.
Change the password in **Admin → Settings** (or **Admin Users**) after first login.

> Security note: the password above was used to provision the account. Store it in a
> password manager and rotate it, since it also existed in the build conversation.

---

## 3. Supabase configuration

The database is already provisioned and migrated:

| Migration | Purpose |
|---|---|
| `create_core_tables` | 17 tables: profiles, services, projects, case_studies, faqs, enquiries, blog, SEO, settings, logs… |
| `create_rls_policies` | Row Level Security: public read of published content, admin-only writes |
| `seed_default_content` | 8 services, 6 portfolio categories, 8 FAQs, settings, global SEO |
| `create_media_storage` | `media` storage bucket + media_assets table |
| `enable_rls_flags` | Final RLS hardening + function lockdown |

Frontend environment variables (see `.env.example`):

```
VITE_SUPABASE_URL=<your project URL>
VITE_SUPABASE_ANON_KEY=<your public anon key>
```

Only the **anon key** is used in the frontend — never the service role key.
All authorization is enforced by database RLS, not by the UI.

---

## 4. Content setup checklist (owner actions)

Open **Admin → Settings** and replace these placeholder values with real data:

1. **Contact info** — email, phone, WhatsApp number (digits with country code), address
2. **Social links** — Instagram, LinkedIn, X, YouTube, Facebook
3. **Counters** — projects completed, industries served, client satisfaction (leave 0 until genuine)
4. **About content** — Who We Are, Vision, Mission, Philosophy, Why Maharavi
5. **GA4 Measurement ID** — starts with `G-…`, enables site-wide tracking
6. **Portfolio** — add real projects, then build case studies per project
7. **Blog** — add categories and write first articles
8. **SEO Manager** — review per-page titles and descriptions

Nothing fake is displayed anywhere: counters default to 0 and sections stay hidden
until you add genuine content.

---

## 5. Deployment (Netlify)

1. Push this project to a Git repository and connect it to Netlify, or drag-and-drop `dist/` after running `npm run build`.
2. Build command: `npm run build` — Publish directory: `dist`.
3. A `netlify.toml` is already included in the project root — it sets the SPA redirect (so client-side routes like `/services/web-development` work on refresh) plus security headers, and marks `/admin/*` as noindex for crawlers.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Netlify → Site settings → Environment variables. When these are present at build time, the build regenerates `sitemap.xml` from your published services, projects and blog posts automatically; without them, the checked-in sitemap is used.
5. Point the custom domain and update the canonical URL in `src/lib/seo.ts` and `public/sitemap.xml` to the live domain.
6. Verify the site in Google Search Console using the sitemap at `/sitemap.xml`.

---

## 6. Testing checklist

**Public site**
- All five navbar links + "Let's Talk" CTA
- All 8 service cards open dedicated pages
- Portfolio filters and case study routes
- Contact form submits and appears in Admin → Enquiries
- FAQ accordions, WhatsApp button, footer links

**Case study builder**
- Add / edit / duplicate / delete / drag-reorder blocks
- Upload images, video, PDF through block settings
- Autosave status, undo/redo, preview toggle
- Publish → visible at `/portfolio/<slug>`; Unpublish → hidden

**Admin**
- Wrong password rejected; correct login reaches dashboard
- Logout returns to login and protected pages redirect
- CRUD on services, projects, testimonials, FAQs, blog

**3D components**
- Coin: auto-rotation, click to flip, prev/next, image-only
- Book: cover → two page turns → reverse navigation
- Hub diagram: six nodes, pulses, responsive below 600px

**Responsive**: verified layouts from 320px through 4K breakpoints via mobile-first CSS.
