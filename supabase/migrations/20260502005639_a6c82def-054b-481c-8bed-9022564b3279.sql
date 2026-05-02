-- 1. site_settings: tabs config + sites + hero subtitle
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS tab_inicio_label text NOT NULL DEFAULT 'Início',
  ADD COLUMN IF NOT EXISTS tab_inicio_visible boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS tab_inicio_order integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS tab_produtos_label text NOT NULL DEFAULT 'Produtos',
  ADD COLUMN IF NOT EXISTS tab_produtos_visible boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS tab_produtos_order integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS tab_sites_label text NOT NULL DEFAULT 'Sites',
  ADD COLUMN IF NOT EXISTS tab_sites_visible boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS tab_sites_order integer NOT NULL DEFAULT 2,
  ADD COLUMN IF NOT EXISTS tab_trajetoria_label text NOT NULL DEFAULT 'Minha Trajetória',
  ADD COLUMN IF NOT EXISTS tab_trajetoria_visible boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS tab_trajetoria_order integer NOT NULL DEFAULT 3,
  ADD COLUMN IF NOT EXISTS sites_intro text NOT NULL DEFAULT 'Sites que desenvolvi e mantenho.',
  ADD COLUMN IF NOT EXISTS hero_subtitle text NOT NULL DEFAULT '';

-- 2. info_cards (Início)
CREATE TABLE IF NOT EXISTS public.info_cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  icon text NOT NULL DEFAULT 'Sparkles',
  position integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);
ALTER TABLE public.info_cards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read info_cards" ON public.info_cards FOR SELECT USING (true);
CREATE POLICY "Admins manage info_cards insert" ON public.info_cards FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(),'admin'::app_role));
CREATE POLICY "Admins manage info_cards update" ON public.info_cards FOR UPDATE TO authenticated USING (has_role(auth.uid(),'admin'::app_role));
CREATE POLICY "Admins manage info_cards delete" ON public.info_cards FOR DELETE TO authenticated USING (has_role(auth.uid(),'admin'::app_role));

-- 3. sites
CREATE TABLE IF NOT EXISTS public.sites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL DEFAULT '',
  description text NOT NULL DEFAULT '',
  banner_url text NOT NULL DEFAULT '',
  url text NOT NULL DEFAULT '',
  position integer NOT NULL DEFAULT 0,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);
ALTER TABLE public.sites ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read sites" ON public.sites FOR SELECT USING (true);
CREATE POLICY "Admins manage sites insert" ON public.sites FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(),'admin'::app_role));
CREATE POLICY "Admins manage sites update" ON public.sites FOR UPDATE TO authenticated USING (has_role(auth.uid(),'admin'::app_role));
CREATE POLICY "Admins manage sites delete" ON public.sites FOR DELETE TO authenticated USING (has_role(auth.uid(),'admin'::app_role));

-- 4. Seed alguns info_cards iniciais (apenas se vazio)
INSERT INTO public.info_cards (title, description, icon, position)
SELECT * FROM (VALUES
  ('Comunidade', 'Construindo espaços digitais com propósito e engajamento real.', 'Users', 0),
  ('Conteúdo', 'Criação consistente em múltiplas plataformas com identidade própria.', 'Sparkles', 1),
  ('Produtos', 'Projetos digitais que unem tecnologia, dados e criatividade.', 'Rocket', 2)
) AS v(title, description, icon, position)
WHERE NOT EXISTS (SELECT 1 FROM public.info_cards);