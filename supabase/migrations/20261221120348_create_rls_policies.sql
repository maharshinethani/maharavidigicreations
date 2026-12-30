/*
# RLS policies for all content tables

1. Security
- Adds the four CRUD policies per content table.
- Public SELECT limited to status='published' rows (except settings/categories which are fully public).
- All writes require the caller to be an admin (profiles.role = 'admin' via is_admin()).
- Enquiries and contact messages: anyone can INSERT (public forms), only admins can SELECT/UPDATE/DELETE.
- admin_activity_logs: admins insert and select only.

2. Notes
- Policies are idempotent (drop first, then create).
*/

-- SERVICES
DROP POLICY IF EXISTS "services public read" ON public.services;
CREATE POLICY "services public read" ON public.services
FOR SELECT TO anon, authenticated USING (status = 'published' OR public.is_admin());

DROP POLICY IF EXISTS "services admin insert" ON public.services;
CREATE POLICY "services admin insert" ON public.services
FOR INSERT TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "services admin update" ON public.services;
CREATE POLICY "services admin update" ON public.services
FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "services admin delete" ON public.services;
CREATE POLICY "services admin delete" ON public.services
FOR DELETE TO authenticated USING (public.is_admin());

-- PROJECT CATEGORIES (public read-all, admin write)
DROP POLICY IF EXISTS "categories public read" ON public.project_categories;
CREATE POLICY "categories public read" ON public.project_categories
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "categories admin insert" ON public.project_categories;
CREATE POLICY "categories admin insert" ON public.project_categories
FOR INSERT TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "categories admin update" ON public.project_categories;
CREATE POLICY "categories admin update" ON public.project_categories
FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "categories admin delete" ON public.project_categories;
CREATE POLICY "categories admin delete" ON public.project_categories
FOR DELETE TO authenticated USING (public.is_admin());

-- PROJECTS
DROP POLICY IF EXISTS "projects public read" ON public.projects;
CREATE POLICY "projects public read" ON public.projects
FOR SELECT TO anon, authenticated USING (status = 'published' OR public.is_admin());

DROP POLICY IF EXISTS "projects admin insert" ON public.projects;
CREATE POLICY "projects admin insert" ON public.projects
FOR INSERT TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "projects admin update" ON public.projects;
CREATE POLICY "projects admin update" ON public.projects
FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "projects admin delete" ON public.projects;
CREATE POLICY "projects admin delete" ON public.projects
FOR DELETE TO authenticated USING (public.is_admin());

-- CASE STUDIES (published readable by project association)
DROP POLICY IF EXISTS "case studies public read" ON public.case_studies;
CREATE POLICY "case studies public read" ON public.case_studies
FOR SELECT TO anon, authenticated USING (status = 'published' OR public.is_admin());

DROP POLICY IF EXISTS "case studies admin insert" ON public.case_studies;
CREATE POLICY "case studies admin insert" ON public.case_studies
FOR INSERT TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "case studies admin update" ON public.case_studies;
CREATE POLICY "case studies admin update" ON public.case_studies
FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "case studies admin delete" ON public.case_studies;
CREATE POLICY "case studies admin delete" ON public.case_studies
FOR DELETE TO authenticated USING (public.is_admin());

-- TESTIMONIALS
DROP POLICY IF EXISTS "testimonials public read" ON public.testimonials;
CREATE POLICY "testimonials public read" ON public.testimonials
FOR SELECT TO anon, authenticated USING (status = 'published' OR public.is_admin());

DROP POLICY IF EXISTS "testimonials admin insert" ON public.testimonials;
CREATE POLICY "testimonials admin insert" ON public.testimonials
FOR INSERT TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "testimonials admin update" ON public.testimonials;
CREATE POLICY "testimonials admin update" ON public.testimonials
FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "testimonials admin delete" ON public.testimonials;
CREATE POLICY "testimonials admin delete" ON public.testimonials
FOR DELETE TO authenticated USING (public.is_admin());

-- FAQS
DROP POLICY IF EXISTS "faqs public read" ON public.faqs;
CREATE POLICY "faqs public read" ON public.faqs
FOR SELECT TO anon, authenticated USING (status = 'published' OR public.is_admin());

DROP POLICY IF EXISTS "faqs admin insert" ON public.faqs;
CREATE POLICY "faqs admin insert" ON public.faqs
FOR INSERT TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "faqs admin update" ON public.faqs;
CREATE POLICY "faqs admin update" ON public.faqs
FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "faqs admin delete" ON public.faqs;
CREATE POLICY "faqs admin delete" ON public.faqs
FOR DELETE TO authenticated USING (public.is_admin());

-- PACKAGES
DROP POLICY IF EXISTS "packages public read" ON public.packages;
CREATE POLICY "packages public read" ON public.packages
FOR SELECT TO anon, authenticated USING (status = 'published' OR public.is_admin());

DROP POLICY IF EXISTS "packages admin insert" ON public.packages;
CREATE POLICY "packages admin insert" ON public.packages
FOR INSERT TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "packages admin update" ON public.packages;
CREATE POLICY "packages admin update" ON public.packages
FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "packages admin delete" ON public.packages;
CREATE POLICY "packages admin delete" ON public.packages
FOR DELETE TO authenticated USING (public.is_admin());

-- ENQUIRIES: public insert only, admin manage
DROP POLICY IF EXISTS "enquiries public insert" ON public.enquiries;
CREATE POLICY "enquiries public insert" ON public.enquiries
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "enquiries admin select" ON public.enquiries;
CREATE POLICY "enquiries admin select" ON public.enquiries
FOR SELECT TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "enquiries admin update" ON public.enquiries;
CREATE POLICY "enquiries admin update" ON public.enquiries
FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "enquiries admin delete" ON public.enquiries;
CREATE POLICY "enquiries admin delete" ON public.enquiries
FOR DELETE TO authenticated USING (public.is_admin());

-- CONTACT MESSAGES: public insert only, admin manage
DROP POLICY IF EXISTS "messages public insert" ON public.contact_messages;
CREATE POLICY "messages public insert" ON public.contact_messages
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "messages admin select" ON public.contact_messages;
CREATE POLICY "messages admin select" ON public.contact_messages
FOR SELECT TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "messages admin update" ON public.contact_messages;
CREATE POLICY "messages admin update" ON public.contact_messages
FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "messages admin delete" ON public.contact_messages;
CREATE POLICY "messages admin delete" ON public.contact_messages
FOR DELETE TO authenticated USING (public.is_admin());

-- BLOG CATEGORIES (public read-all)
DROP POLICY IF EXISTS "blog categories public read" ON public.blog_categories;
CREATE POLICY "blog categories public read" ON public.blog_categories
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "blog categories admin insert" ON public.blog_categories;
CREATE POLICY "blog categories admin insert" ON public.blog_categories
FOR INSERT TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "blog categories admin update" ON public.blog_categories;
CREATE POLICY "blog categories admin update" ON public.blog_categories
FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "blog categories admin delete" ON public.blog_categories;
CREATE POLICY "blog categories admin delete" ON public.blog_categories
FOR DELETE TO authenticated USING (public.is_admin());

-- BLOG TAGS
DROP POLICY IF EXISTS "blog tags public read" ON public.blog_tags;
CREATE POLICY "blog tags public read" ON public.blog_tags
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "blog tags admin write" ON public.blog_tags;
CREATE POLICY "blog tags admin write" ON public.blog_tags
FOR INSERT TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "blog tags admin delete" ON public.blog_tags;
CREATE POLICY "blog tags admin delete" ON public.blog_tags
FOR DELETE TO authenticated USING (public.is_admin());

-- BLOG POSTS
DROP POLICY IF EXISTS "blog posts public read" ON public.blog_posts;
CREATE POLICY "blog posts public read" ON public.blog_posts
FOR SELECT TO anon, authenticated
USING (
  (status = 'published' AND (publish_at IS NULL OR publish_at <= now()))
  OR public.is_admin()
);

DROP POLICY IF EXISTS "blog posts admin insert" ON public.blog_posts;
CREATE POLICY "blog posts admin insert" ON public.blog_posts
FOR INSERT TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "blog posts admin update" ON public.blog_posts;
CREATE POLICY "blog posts admin update" ON public.blog_posts
FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "blog posts admin delete" ON public.blog_posts;
CREATE POLICY "blog posts admin delete" ON public.blog_posts
FOR DELETE TO authenticated USING (public.is_admin());

-- SEO SETTINGS
DROP POLICY IF EXISTS "seo public read" ON public.seo_settings;
CREATE POLICY "seo public read" ON public.seo_settings
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "seo admin insert" ON public.seo_settings;
CREATE POLICY "seo admin insert" ON public.seo_settings
FOR INSERT TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "seo admin update" ON public.seo_settings;
CREATE POLICY "seo admin update" ON public.seo_settings
FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "seo admin delete" ON public.seo_settings;
CREATE POLICY "seo admin delete" ON public.seo_settings
FOR DELETE TO authenticated USING (public.is_admin());

-- ACTIVITY LOGS: admin only
DROP POLICY IF EXISTS "logs admin select" ON public.admin_activity_logs;
CREATE POLICY "logs admin select" ON public.admin_activity_logs
FOR SELECT TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "logs admin insert" ON public.admin_activity_logs;
CREATE POLICY "logs admin insert" ON public.admin_activity_logs
FOR INSERT TO authenticated WITH CHECK (public.is_admin());
