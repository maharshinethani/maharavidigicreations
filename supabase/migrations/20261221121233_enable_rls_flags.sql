/*
# Enable RLS on remaining tables and lock down trigger function

1. Security
- Enables Row Level Security on: services, project_categories, projects, case_studies,
  testimonials, faqs, packages, blog_categories, blog_tags, blog_posts, seo_settings,
  admin_activity_logs, enquiries, contact_messages. (Policies already existed; RLS flag was off.)
- Revokes EXECUTE on handle_new_user() from PUBLIC/anon/authenticated (only the Supabase
  auth system needs it internally, it runs as the trigger owner).
- Revokes EXECUTE on is_admin() from anon (authenticated keep access; it returns only a
  boolean about their own role and is used by policies).

2. Notes
- No data or schema changes beyond security flags.
*/

ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.case_studies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blog_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.seo_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.admin_activity_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC, anon;
