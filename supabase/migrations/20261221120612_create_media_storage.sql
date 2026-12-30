/*
# Storage bucket and media table for the Media Library

1. New Tables
- `media_assets` - rows for each uploaded file: storage path, name, mime type, size, alt text, caption.

2. Storage
- Creates a public bucket `media` for website images/videos/pdf uploads.

3. Security
- RLS enabled on media_assets; public read, admin-only writes.
- Storage policies: public read on the bucket; admin-only upload/update/delete (checked via profiles.role through is_admin()).
- Grants for media_assets to anon + authenticated.

4. Notes
- Storage policy creation is idempotent via drop-then-create.
*/

CREATE TABLE IF NOT EXISTS public.media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name text NOT NULL,
  storage_path text UNIQUE NOT NULL,
  mime_type text NOT NULL,
  size_bytes bigint NOT NULL DEFAULT 0,
  alt_text text,
  caption text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "media public read" ON public.media_assets;
CREATE POLICY "media public read" ON public.media_assets
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "media admin insert" ON public.media_assets;
CREATE POLICY "media admin insert" ON public.media_assets
FOR INSERT TO authenticated WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "media admin update" ON public.media_assets;
CREATE POLICY "media admin update" ON public.media_assets
FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "media admin delete" ON public.media_assets;
CREATE POLICY "media admin delete" ON public.media_assets
FOR DELETE TO authenticated USING (public.is_admin());

GRANT SELECT ON public.media_assets TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.media_assets TO authenticated;

INSERT INTO storage.buckets (id, name, public)
VALUES ('media', 'media', true)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "media public read" ON storage.objects;
CREATE POLICY "media public read" ON storage.objects
FOR SELECT TO anon, authenticated
USING (bucket_id = 'media');

DROP POLICY IF EXISTS "media admin upload" ON storage.objects;
CREATE POLICY "media admin upload" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'media' AND public.is_admin());

DROP POLICY IF EXISTS "media admin update" ON storage.objects;
CREATE POLICY "media admin update" ON storage.objects
FOR UPDATE TO authenticated
USING (bucket_id = 'media' AND public.is_admin())
WITH CHECK (bucket_id = 'media' AND public.is_admin());

DROP POLICY IF EXISTS "media admin delete" ON storage.objects;
CREATE POLICY "media admin delete" ON storage.objects
FOR DELETE TO authenticated
USING (bucket_id = 'media' AND public.is_admin());
