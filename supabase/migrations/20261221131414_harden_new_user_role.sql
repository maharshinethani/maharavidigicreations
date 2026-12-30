-- Security fix: new users must never default to admin.
-- The admin account is provisioned out-of-band (Supabase dashboard invite);
-- any other account creation path must land as a non-privileged role that
-- RLS denies write access to.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, username, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', split_part(NEW.email, '@', 1)),
    'editor'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

-- Close the same hole in the table default.
ALTER TABLE public.profiles ALTER COLUMN role SET DEFAULT 'editor';