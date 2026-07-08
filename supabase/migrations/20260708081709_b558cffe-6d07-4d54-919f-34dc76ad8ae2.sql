
-- contact_submissions: admin-only for read/update/delete
DROP POLICY IF EXISTS "Authenticated read submissions" ON public.contact_submissions;
DROP POLICY IF EXISTS "Authenticated update submissions" ON public.contact_submissions;
DROP POLICY IF EXISTS "Authenticated delete submissions" ON public.contact_submissions;
CREATE POLICY "Admins read submissions" ON public.contact_submissions
  FOR SELECT TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins update submissions" ON public.contact_submissions
  FOR UPDATE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins delete submissions" ON public.contact_submissions
  FOR DELETE TO authenticated USING (has_role(auth.uid(), 'admin'::app_role));

-- Content tables: admin-only management
DROP POLICY IF EXISTS "Auth manage categories" ON public.categories;
CREATE POLICY "Admins manage categories" ON public.categories
  FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Auth manage projects" ON public.projects;
CREATE POLICY "Admins manage projects" ON public.projects
  FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Auth manage settings" ON public.app_settings;
CREATE POLICY "Admins manage settings" ON public.app_settings
  FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Auth manage tracks" ON public.music_tracks;
CREATE POLICY "Admins manage tracks" ON public.music_tracks
  FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Auth manage socials" ON public.social_profiles;
CREATE POLICY "Admins manage socials" ON public.social_profiles
  FOR ALL TO authenticated USING (has_role(auth.uid(), 'admin'::app_role)) WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

-- Storage: project-assets bucket admin-only writes
DROP POLICY IF EXISTS "Auth upload project assets" ON storage.objects;
DROP POLICY IF EXISTS "Auth update project assets" ON storage.objects;
DROP POLICY IF EXISTS "Auth delete project assets" ON storage.objects;
CREATE POLICY "Admins upload project assets" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'project-assets' AND has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins update project assets" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'project-assets' AND has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins delete project assets" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'project-assets' AND has_role(auth.uid(), 'admin'::app_role));

-- Prevent bucket listing (direct URLs still work for public buckets).
-- Replace broad SELECT policies with admin-only SELECT for listing.
DROP POLICY IF EXISTS "Public read site-uploads" ON storage.objects;
DROP POLICY IF EXISTS "Public read project assets" ON storage.objects;
CREATE POLICY "Admins list site-uploads" ON storage.objects
  FOR SELECT TO authenticated USING (bucket_id = 'site-uploads' AND has_role(auth.uid(), 'admin'::app_role));
CREATE POLICY "Admins list project assets" ON storage.objects
  FOR SELECT TO authenticated USING (bucket_id = 'project-assets' AND has_role(auth.uid(), 'admin'::app_role));

-- Restrict has_role RPC to authenticated users
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, app_role) TO authenticated, service_role;
