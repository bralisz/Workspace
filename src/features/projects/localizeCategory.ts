import type { Category } from "@/features/admin/types";
import type { Locale } from "@/lib/i18n";

export function pickCategoryName(category: Pick<Category, "name" | "name_pt" | "name_en">, locale: Locale): string {
  const localized = locale === "en" ? category.name_en : category.name_pt;
  return (
    (localized && localized.trim()) ||
    (category.name_pt && category.name_pt.trim()) ||
    category.name ||
    "—"
  );
}
