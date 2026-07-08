ALTER TABLE public.categories
  ADD COLUMN IF NOT EXISTS name_pt text,
  ADD COLUMN IF NOT EXISTS name_en text;

UPDATE public.categories SET name_pt = name WHERE name_pt IS NULL OR name_pt = '';