
-- Roles
CREATE TYPE public.app_role AS ENUM ('admin');

CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

CREATE POLICY "Admins can read roles" ON public.user_roles
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Site settings (single row)
CREATE TABLE public.site_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL DEFAULT 'Seu Nome',
  role TEXT NOT NULL DEFAULT 'Criador Digital',
  bio TEXT NOT NULL DEFAULT 'Construindo presença digital, comunidade e produtos com propósito.',
  avatar_url TEXT DEFAULT '',
  hero_button_text TEXT NOT NULL DEFAULT 'Conhecer meu trabalho',
  hero_button_link TEXT NOT NULL DEFAULT '#produtos',
  products_intro TEXT NOT NULL DEFAULT 'Projetos e produtos que venho construindo.',
  products_cta_link TEXT NOT NULL DEFAULT 'https://example.com',
  journey_intro TEXT NOT NULL DEFAULT 'Cada passo da minha trajetória na internet.',
  particles_enabled BOOLEAN NOT NULL DEFAULT true,
  particles_intensity INT NOT NULL DEFAULT 60,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read site_settings" ON public.site_settings
  FOR SELECT USING (true);
CREATE POLICY "Admins can insert site_settings" ON public.site_settings
  FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update site_settings" ON public.site_settings
  FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete site_settings" ON public.site_settings
  FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Products
CREATE TABLE public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  banner_url TEXT NOT NULL DEFAULT '',
  position INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read products" ON public.products FOR SELECT USING (true);
CREATE POLICY "Admins manage products insert" ON public.products FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage products update" ON public.products FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage products delete" ON public.products FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Journey
CREATE TABLE public.journey (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  period TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  image_url TEXT DEFAULT '',
  link_url TEXT DEFAULT '',
  link_label TEXT DEFAULT '',
  position INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.journey ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read journey" ON public.journey FOR SELECT USING (true);
CREATE POLICY "Admins manage journey insert" ON public.journey FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage journey update" ON public.journey FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage journey delete" ON public.journey FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Seed default settings
INSERT INTO public.site_settings (name, role, bio) VALUES ('Seu Nome', 'Criador Digital', 'Construindo presença digital, comunidade e produtos com propósito.');

-- Seed sample products
INSERT INTO public.products (title, description, banner_url, position) VALUES
('Comunidade Digital', 'Um espaço para criadores trocarem ideias e crescerem juntos.', '', 0),
('Curso de Presença Online', 'Aprenda a construir autoridade na internet do zero.', '', 1);

-- Seed sample journey
INSERT INTO public.journey (title, period, description, position) VALUES
('Primeiros passos', '2018', 'Comecei a explorar o mundo digital, criando minhas primeiras páginas e perfis.', 0),
('Construindo comunidade', '2020', 'Lancei minha primeira comunidade online e iniciei colaborações.', 1),
('Criando produtos', '2022', 'Desenvolvi e lancei meus primeiros produtos digitais.', 2),
('Hoje', '2024+', 'Mentoro criadores e construo projetos com presença sólida.', 3);
