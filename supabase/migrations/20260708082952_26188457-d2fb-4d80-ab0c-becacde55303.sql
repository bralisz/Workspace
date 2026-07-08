ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS name_pt text,
  ADD COLUMN IF NOT EXISTS name_en text,
  ADD COLUMN IF NOT EXISTS description_pt text,
  ADD COLUMN IF NOT EXISTS description_en text;

UPDATE public.projects SET name_pt = name WHERE name_pt IS NULL;
UPDATE public.projects SET description_pt = description WHERE description_pt IS NULL AND description IS NOT NULL;