import type { Project } from "@/features/admin/types";
import type { Locale } from "@/lib/i18n";

/**
 * Pick the localized name/description for a project with a safe fallback chain.
 *
 * Priority (per field):
 *   1. `<field>_<locale>` (e.g. `name_en`)
 *   2. `<field>_pt` (PT is the source of truth)
 *   3. the original untyped field (`name` / `description`)
 *
 * This preserves every project created before the i18n columns existed.
 */
export function pickLocalized(project: Project, locale: Locale): {
  name: string;
  description: string | null;
} {
  const nameLocalized = locale === "en" ? project.name_en : project.name_pt;
  const descLocalized = locale === "en" ? project.description_en : project.description_pt;

  const name =
    (nameLocalized && nameLocalized.trim()) ||
    (project.name_pt && project.name_pt.trim()) ||
    project.name ||
    "—";

  const description =
    (descLocalized && descLocalized.trim()) ||
    (project.description_pt && project.description_pt.trim()) ||
    project.description ||
    null;

  return { name, description };
}
