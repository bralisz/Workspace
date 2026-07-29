import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  resolveContent,
  type ContentOverrides,
  type Locale,
  type SiteContent,
} from "@/content";

export type { Locale };

/**
 * Legacy flat-key API mapping.
 *
 * Historic components call `t("home.s01.title")` etc. These keys are
 * projected on top of the new nested `SiteContent`, so old call sites keep
 * working while new components use `useContent()` for typed access.
 */
function projectFlatKeys(c: SiteContent): Record<string, string> {
  const home = c.home.blocks;
  const p = c.projects;
  const s = c.sites;
  const pf = c.profile;
  const ct = c.contact;
  const pl = c.globals.player;

  const flat: Record<string, string> = {
    "nav.home": c.nav.home,
    "nav.projects": c.nav.projects,
    "nav.sites": c.nav.sites,
    "nav.contact": c.nav.contact,
    "nav.profile": c.nav.profile,

    "sidebar.tagline": c.sidebar.tagline,
    "sidebar.navigation": c.sidebar.navigation,

    "hero.tagline": c.hero.tagline,
    "hero.subline": c.hero.subline,
    "hero.location": c.hero.locationLabel,
    "hero.locationValue": c.hero.locationValue,
    "hero.system": c.hero.system,
    "hero.scroll": c.hero.scroll,

    "projects.section": p.section,
    "projects.title": p.title,
    "projects.open": p.open,
    "projects.window.title": p.windowTitle,
    "projects.menu.file": p.menu.file,
    "projects.menu.edit": p.menu.edit,
    "projects.menu.view": p.menu.view,
    "projects.menu.favorites": p.menu.favorites,
    "projects.address.label": p.address.label,
    "projects.address.value": p.address.value,
    "projects.loading": p.loading,
    "projects.empty": p.empty,
    "projects.status.location": p.statusLocation,
    "projects.item.one": p.itemOne,
    "projects.item.many": p.itemMany,
    "projects.object.one": p.objectOne,
    "projects.object.many": p.objectMany,
    "projects.date.current": p.dateCurrent,
    "projects.section.description": p.sections.description,
    "projects.section.tech": p.sections.tech,
    "projects.section.tools": p.sections.tools,
    "projects.section.links": p.sections.links,
    "projects.section.notes": p.sections.notes,
    "projects.link.open": p.linkOpen,
    "projects.aria.close": p.closeAria,

    "sites.title": s.title,
    "sites.empty": s.empty,

    "profile.section": pf.section,

    "profile.title": pf.title,
    "profile.visit": pf.visit,
    "profile.ready": pf.ready,
    "profile.connected": pf.connected,
    "profile.window.title": pf.windowTitle,
    "profile.menu.file": pf.menu.file,
    "profile.menu.view": pf.menu.view,
    "profile.menu.order": pf.menu.order,
    "profile.loading": pf.loading,
    "profile.empty.prefix": pf.empty.prefix,
    "profile.empty.path": pf.empty.path,
    "profile.item.one": pf.itemOne,
    "profile.item.many": pf.itemMany,

    "contact.section": ct.section,
    "contact.title": ct.title,
    "contact.resume.title": ct.resume.title,
    "contact.resume.preview": ct.resume.preview,
    "contact.resume.download": ct.resume.download,
    "contact.linksTitle": ct.linksTitle,
    "contact.form.title": ct.form.title,
    "contact.form.to": ct.form.to,
    "contact.form.name": ct.form.name,
    "contact.form.email": ct.form.email,
    "contact.form.company": ct.form.company,
    "contact.form.phone": ct.form.phone,
    "contact.form.topic": ct.form.topic,
    "contact.form.subject": ct.form.subject,
    "contact.form.subject.select": ct.form.subjectPlaceholder,
    "contact.form.subject.commercial": ct.form.subjectOptions.commercial,
    "contact.form.subject.collab": ct.form.subjectOptions.collab,
    "contact.form.subject.contractual": ct.form.subjectOptions.contractual,
    "contact.form.subject.website": ct.form.subjectOptions.website,
    "contact.form.subject.hire": ct.form.subjectOptions.hire,
    "contact.form.subject.other": ct.form.subjectOptions.other,
    "contact.form.message": ct.form.message,
    "contact.form.message.placeholder": ct.form.messagePlaceholder,
    "contact.form.send": ct.form.send,
    "contact.form.sending": ct.form.sending,
    "contact.form.success": ct.form.success,
    "contact.form.error": ct.form.error,
    "contact.form.required": ct.form.required,
    "contact.form.optional": ct.form.optional,

    "player.title": pl.title,
    "player.cover": pl.cover,
    "player.play": pl.play,
    "player.pause": pl.pause,
    "player.stop": pl.stop,
    "player.prev": pl.prev,
    "player.next": pl.next,
    "player.volume": pl.volume,
  };

  home.forEach((b, i) => {
    const n = String(i + 1).padStart(2, "0");
    flat[`home.s${n}.section`] = b.section;
    flat[`home.s${n}.title`] = b.title;
    b.paragraphs.forEach((p, j) => {
      flat[`home.s${n}.p${j + 1}`] = p;
    });
  });

  return flat;
}

interface I18nCtx {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: string) => string;
  content: SiteContent;
}

const I18nContext = createContext<I18nCtx | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("en");
  const [overrides, setOverrides] = useState<ContentOverrides>({});

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = window.localStorage.getItem("locale") as Locale | null;
    if (stored === "pt" || stored === "en") setLocaleState(stored);
  }, []);

  // Load admin overrides once. The new format is `{ pt: {...}, en: {...} }`.
  // Legacy flat format is ignored (kept in the DB but unused).
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/public/settings?key=i18n_overrides");
        if (!res.ok) return;
        const json = await res.json();
        const val = json?.data;
        if (cancelled || !val || typeof val !== "object") return;
        const looksNested =
          "pt" in (val as object) || "en" in (val as object);
        if (looksNested) setOverrides(val as ContentOverrides);
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale === "pt" ? "pt-BR" : "en";
    }
  }, [locale]);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    if (typeof window !== "undefined") window.localStorage.setItem("locale", l);
  }, []);

  const content = useMemo(
    () => resolveContent(locale, overrides),
    [locale, overrides],
  );
  const flat = useMemo(() => projectFlatKeys(content), [content]);
  const t = useCallback((key: string) => flat[key] ?? key, [flat]);

  return (
    <I18nContext.Provider value={{ locale, setLocale, t, content }}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={locale}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}

export function useT() {
  return useI18n().t;
}

/** Typed accessor for the structured content of the current locale. */
export function useContent(): SiteContent {
  return useI18n().content;
}
