# Project memory

## Product intent & audience

- Maharavi Digi Solutions — production-ready digital agency website with full custom admin CMS; core delivery complete, plus SEO master phase, SEO audit passes, Capacitor Android admin app, and push notifications (`device_tokens` table with RLS, `send-admin-notification` edge function, app-side token registration, token deletion on logout).
- Public site + admin panel: dashboard, media library, testimonials, FAQs, blog, enquiries, SEO, analytics, settings, users, case studies, services, projects, portfolio.
- Audience: agency owner/admins (CMS, Android admin app, push) and prospective clients (public site).

## Brand personality & voice

- Professional agency tone; "nothing fake" principle — llms.txt/schema written only from real, published content; no fabricated metrics. AURORA case study clearly labeled concept project.
- Maharavi "M" mark, navy/blue/cyan/indigo palette carried into Android icons, splash screens, preloaders.

## Visual design & UX direction

- Typography: Playfair Display (display) + Inter (body) via Google Fonts — font import must precede Tailwind statements.
- JSX + Tailwind + lucide-react icons (per `.bolt/prompt`); `@/` path alias for imports.
- Public UX delivered: animated 404; sticky mobile action bar (WhatsApp + Start a Project, notch-aware, hidden in admin); skeleton loaders; branded Thank You page with unique enquiry reference and copy button.
- Contact form: inline validation, hidden spam trap, double-submit protection.
- Cookie banner: Accept All / Reject Optional / Customize, blocks analytics until consent, re-openable from footer and Cookie Policy page.
- Case Study Builder Style controls: per-block typography, image block controls, section background/padding/content width, reset option; styles persist in block data; existing case studies unaffected.
- AURORA case study (published): 18 sections, 34 blocks; route `/portfolio/aurora`.
- Homepage hero responsive fix (latest): mobile-first layout — fluid smaller heading, vertically stacked full-width highlight pills and CTA buttons; desktop row layout activates at `md` (768px) not `sm`, since navbar switches at `md` and `sm` breakpoints caused right-side clipping on ~704px mobile viewports; `min-w-0` overflow protection on hero content.
- Android admin app: separate `admin-app.html` entry; preserves `/admin/...` routes; navy status bar, safe-area padding, branded launcher icons, navy splash screens, standalone preloader — public preloader untouched.
- Mobile scroll artifact fix limited to app-entry CSS + WebView overscroll disabled in MainActivity; desktop/public unaffected.

## Decisions, constraints & rationale

- Stack: Vite + React; Supabase backend (five migrations + `device_tokens`); Supabase client responses lack `.finally()` — use explicit success/failure handling.
- Admin auth: single admin account (username `admin`); documented instruction to rotate password post-login. No credentials stored in memory.
- Android app: Capacitor (app-lifecycle, splash-screen, status-bar plugins); app "Maharavi Admin", ID `com.maharavidigisolutions.admin`; only `INTERNET` permission; reuses Supabase auth/RLS/role checks; Android back-handler included.
- Push: Firebase Cloud Messaging (free project); Android 13+ permission flow, token registration, server-side function notifies on new enquiry/message with tap navigation; Firebase credentials stay server-side.
- Environment blocked full APK build: Capacitor CLI needs Node 24 (env has Node 22); Java/Gradle unavailable. Sync done manually; missing CLI files recreated. Post-handover: Node 24+, Java 21+, Android SDK → bundle/sync, Gradle debug build in Android Studio. Scroll fix and push need rebuilt APK.
- Fast Refresh warnings fixed without disabling ESLint: `AuthContext`/`useAuth` split into `src/lib/authContext.ts`; `useSiteSettings`/`WithSettings` split into separate files (imports unchanged via `@/lib/useSiteSettings`).
- Deployment: Netlify (SPA redirect, security + cache headers); robots.txt blocks admin; admin/thank-you/404 noindex; README covers deploy, env vars, owner + QA checklists.
- Production URL: `https://maharavidigicreations.netlify.app` — canonicals, OG/Twitter tags, 17 sitemap entries, robots.txt, schema. OG image 1200×630 PNG. Immutable caching for hashed assets.
- SEO: all 14 public page types have unique titles/descriptions/canonicals/social tags (metadata replaces, never accumulates); sitemap regenerated at build; llms.txt + AI-crawler allowances confirmed.
- Structured data: homepage (Organization + WebSite), service pages (Service + Breadcrumbs + FAQ), blog (Article + Breadcrumbs), case studies (Breadcrumbs); consistent `@id`s; service targeting India/UAE.
- Supabase `Failed to fetch` in preview is a separate environment issue, unrelated to code changes.
- Quality gate green after latest hero fix: typecheck, lint (zero warnings), website build, Android web bundle, assets sync all PASS.

## Open questions & assumptions

- AURORA case study, Case Study Builder Style controls, and new hero responsive fix verified in code/build only — no live-browser check; awaiting user visual confirmation (hero fix in particular).
- Placeholder content/settings await genuine client data; real phone/WhatsApp details needed in admin Settings so schema contact info matches reality — until then, contact-related elements stay hidden.
- Post-handover admin password rotation and additional user accounts unconfirmed.
- Firebase project creation and Android config file provision by user pending (needed for FCM in a rebuilt APK).
- No Lighthouse, live-browser, device, or emulator verification available; no real sign-in round-trip tested on Android.
- Manual post-deploy steps pending: Google Search Console + Bing Webmaster Tools registration with sitemap URL; verify WhatsApp/Facebook link preview image; generate and install APK on a real device.
- APK build untested until Node 24+, Java 21+, and Android SDK are available.