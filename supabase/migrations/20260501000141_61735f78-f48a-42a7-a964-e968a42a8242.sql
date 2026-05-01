-- Add avatar_url to journey for profile photo overlay on banner
ALTER TABLE public.journey ADD COLUMN IF NOT EXISTS avatar_url text DEFAULT '';

-- Create public storage bucket for site uploads (banners, avatars, gifs, images)
INSERT INTO storage.buckets (id, name, public)
VALUES ('site-uploads', 'site-uploads', true)
ON CONFLICT (id) DO NOTHING;

-- Public read for site-uploads
CREATE POLICY "Public read site-uploads"
ON storage.objects FOR SELECT
USING (bucket_id = 'site-uploads');

-- Admins can insert files
CREATE POLICY "Admins upload site-uploads"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'site-uploads' AND public.has_role(auth.uid(), 'admin'));

-- Admins can update files
CREATE POLICY "Admins update site-uploads"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'site-uploads' AND public.has_role(auth.uid(), 'admin'));

-- Admins can delete files
CREATE POLICY "Admins delete site-uploads"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'site-uploads' AND public.has_role(auth.uid(), 'admin'));