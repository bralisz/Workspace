
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS journey_cta_title TEXT NOT NULL DEFAULT 'Minha jornada continua…',
  ADD COLUMN IF NOT EXISTS journey_cta_text TEXT NOT NULL DEFAULT 'Se você chegou até aqui, talvez seja hora da gente construir algo juntos.',
  ADD COLUMN IF NOT EXISTS journey_cta_button TEXT NOT NULL DEFAULT 'Bora trabalhar junto',
  ADD COLUMN IF NOT EXISTS journey_cta_action TEXT NOT NULL DEFAULT 'top',
  ADD COLUMN IF NOT EXISTS journey_cta_link TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS social_instagram TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS social_youtube TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS social_twitter TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS social_tiktok TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS social_github TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS social_linkedin TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS social_discord TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS social_whatsapp TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS social_email TEXT NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS social_website TEXT NOT NULL DEFAULT '';
