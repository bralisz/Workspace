import { useQuery } from "@tanstack/react-query";

export interface SectionImages {
  hero?: string | null;
  section_02?: string | null;
  section_03?: string | null;
  section_04?: string | null;
  section_05_a?: string | null;
  section_05_b?: string | null;
  section_05_c?: string | null;
}

async function fetchSectionImages(): Promise<SectionImages> {
  try {
    const res = await fetch("/api/public/settings?key=section_images");
    if (!res.ok) return {};
    const json = await res.json();
    return (json?.data as SectionImages) ?? {};
  } catch {
    return {};
  }
}

export function useSectionImages() {
  return useQuery({
    queryKey: ["public", "section_images"],
    queryFn: fetchSectionImages,
    staleTime: 60_000,
  });
}

export const SECTION_IMAGE_SLOTS: Array<{ key: keyof SectionImages; label: string; hint: string }> = [
  { key: "hero", label: "Home — Janela ao lado do nome MIGUEL", hint: "Janela estilo Windows 2000 na primeira seção." },
  { key: "section_02", label: "Seção 02 — Banner horizontal", hint: "Card panorâmico ao lado do texto." },
  { key: "section_03", label: "Seção 03 — Imagem parcialmente fora da tela", hint: "Composição artística cortada pela borda." },
  { key: "section_04", label: "Seção 04 — Banner horizontal", hint: "Card panorâmico minimalista." },
  { key: "section_05_a", label: "Seção 05 — Imagem canto superior direito", hint: "Elemento pequeno do agrupamento." },
  { key: "section_05_b", label: "Seção 05 — Imagem canto inferior direito", hint: "Elemento médio do agrupamento." },
  { key: "section_05_c", label: "Seção 05 — Imagem lado esquerdo", hint: "Elemento maior do agrupamento." },
];
