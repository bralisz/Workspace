import { useI18n } from "@/lib/i18n";

export function LanguageToggle() {
  const { locale, setLocale } = useI18n();
  const base =
    "font-mono text-[10px] tracking-widest uppercase transition-colors duration-200";
  return (
    <div
      className="fixed top-4 left-4 z-50 flex items-center gap-1.5 select-none pointer-events-auto"
      aria-label="Language switcher"
    >
      <button
        type="button"
        onClick={() => setLocale("pt")}
        className={`${base} ${locale === "pt" ? "text-white/85" : "text-white/25 hover:text-white/55"}`}
      >
        PT
      </button>
      <span className="text-white/15 text-[10px]">·</span>
      <button
        type="button"
        onClick={() => setLocale("en")}
        className={`${base} ${locale === "en" ? "text-white/85" : "text-white/25 hover:text-white/55"}`}
      >
        EN
      </button>
    </div>
  );
}
