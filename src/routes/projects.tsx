import { respImg, respIcon } from "@/lib/img";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { Calendar, ArrowRight, ExternalLink, ChevronLeft } from "lucide-react";
import { PageShell } from "@/components/site/PageShell";
import { useT, useI18n, useContent } from "@/lib/i18n";
import { usePublicProjects } from "@/features/projects/usePublicProjects";
import { pickLocalized } from "@/features/projects/localize";
import type { Category, Project, RelatedLink } from "@/features/admin/types";
import { pickCategoryName } from "@/features/projects/localizeCategory";
import { pt } from "@/content";
import { GameEmulatorButton } from "@/components/site/GameEmulator";

export const Route = createFileRoute("/projects")({
  head: () => {
    const m = pt.meta.projects;
    const url = "https://bralis.site/projects";
    return {
      meta: [
        { title: m.title },
        { name: "description", content: m.description },
        { property: "og:title", content: m.ogTitle ?? m.title },
        { property: "og:description", content: m.ogDescription ?? m.description },
        { property: "og:url", content: url },
        { property: "og:type", content: "website" },
        { name: "twitter:card", content: "summary_large_image" },
      ],
      links: [{ rel: "canonical", href: url }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: m.title,
            description: m.description,
            url,
          }),
        },
      ],
    };
  },
  component: ProjectsPage,
});

const UNCATEGORIZED = "__uncategorized__";

function ProjectsPage() {
  const { data, isLoading } = usePublicProjects();
  const [selected, setSelected] = useState<Project | null>(null);
  const [openFolderId, setOpenFolderId] = useState<string | null>(null);
  const content = useContent();
  const { locale } = useI18n();
  const t = useT();

  const projects = data?.projects ?? [];
  const categories = data?.categories ?? [];

  const folderLabels = content.projects.folders ?? {
    uncategorized: locale === "en" ? "Uncategorized" : "Sem categoria",
    back: locale === "en" ? "Back" : "Voltar",
    emptyFolder: locale === "en" ? "No projects in this folder yet." : "Nenhum projeto nesta pasta.",
    projectOne: locale === "en" ? "project" : "projeto",
    projectMany: locale === "en" ? "projects" : "projetos",
  };

  // Build folder list: active categories + uncategorized bucket
  const folders = useMemo(() => {
    const counts = new Map<string, number>();
    let uncategorized = 0;
    for (const p of projects) {
      if (p.category_id) counts.set(p.category_id, (counts.get(p.category_id) ?? 0) + 1);
      else uncategorized += 1;
    }
    const list = categories
      .filter((c) => c.is_active)
      .map((c) => ({ id: c.id, name: pickCategoryName(c, locale), count: counts.get(c.id) ?? 0 }));
    if (uncategorized > 0) {
      list.push({ id: UNCATEGORIZED, name: folderLabels.uncategorized, count: uncategorized });
    }
    return list;
  }, [projects, categories, folderLabels.uncategorized, locale]);

  const openFolder = useMemo(() => {
    if (!openFolderId) return null;
    if (openFolderId === UNCATEGORIZED) {
      return { id: UNCATEGORIZED, name: folderLabels.uncategorized };
    }
    const c = categories.find((cat) => cat.id === openFolderId);
    return c ? { id: c.id, name: pickCategoryName(c, locale) } : null;
  }, [openFolderId, categories, folderLabels.uncategorized, locale]);

  const folderProjects = useMemo(() => {
    if (!openFolder) return [];
    if (openFolder.id === UNCATEGORIZED) return projects.filter((p) => !p.category_id);
    return projects.filter((p) => p.category_id === openFolder.id);
  }, [openFolder, projects]);

  return (
    <PageShell>
      <div className="relative px-4 md:px-10 py-16 md:py-24 min-h-[80vh]">
        <h1 className="text-2xl md:text-3xl font-medium tracking-tight text-white mb-8">
          {t("projects.title")}
        </h1>
        {/* Desktop area — folders live here on the background */}
        <div className="relative">
          {!isLoading && folders.length === 0 && (
            <div className="text-white/70 text-sm font-mono">
              {locale === "en" ? "No folders yet." : "Nenhuma pasta ainda."}
            </div>
          )}
          <div
            className="grid gap-4 sm:gap-6 max-w-4xl"
            style={{ gridTemplateColumns: "repeat(auto-fill, minmax(112px, 1fr))" }}
          >
            {isLoading
              ? Array.from({ length: 6 }).map((_, i) => <FolderTileSkeleton key={i} />)
              : folders.map((f) => (
                  <FolderTile
                    key={f.id}
                    name={f.name}
                    count={f.count}
                    countLabel={f.count === 1 ? folderLabels.projectOne : folderLabels.projectMany}
                    onOpen={() => setOpenFolderId(f.id)}
                  />
                ))}
          </div>
        </div>

        {/* Explorer window — appears only when a folder is opened */}
        <AnimatePresence>
          {openFolder && (
            <FolderWindow
              key={openFolder.id}
              folderName={openFolder.name}
              projects={folderProjects}
              locale={locale}
              labels={folderLabels}
              onClose={() => setOpenFolderId(null)}
              onOpenProject={(p) => setSelected(p)}
            />
          )}
        </AnimatePresence>
      </div>
      <ProjectDialog project={selected} onClose={() => setSelected(null)} />
      <GameEmulatorButton />
    </PageShell>
  );
}

/* ------------------------------ Folder window (opens on folder click) ------------------------------ */

function FolderWindow({
  folderName,
  projects,
  locale,
  labels,
  onClose,
  onOpenProject,
}: {
  folderName: string;
  projects: Project[];
  locale: "pt" | "en";
  labels: { back: string; emptyFolder: string; projectOne: string; projectMany: string; uncategorized: string };
  onClose: () => void;
  onOpenProject: (p: Project) => void;
}) {
  const t = useT();
  const dragControls = useDragControls();
  const totalCount = projects.length;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (typeof document === "undefined") return null;
  return createPortal(
    <motion.div
      className="fixed inset-0 z-[90] flex items-start justify-center pt-16 md:pt-24 px-4 pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
    >
      <motion.div
        className="absolute inset-0 pointer-events-auto"
        style={{ background: "rgba(5,5,8,0.35)", backdropFilter: "blur(6px)" }}
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      />

      <motion.div
        drag
        dragListener={false}
        dragControls={dragControls}
        dragMomentum={false}
        dragElastic={0}
        initial={{ opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 12, scale: 0.97 }}
        transition={{ type: "spring", damping: 26, stiffness: 240 }}
        className="glass-panel rounded-md overflow-hidden w-full max-w-5xl max-h-[80vh] flex flex-col pointer-events-auto relative"
      >
        {/* Titlebar — folder name replaces ".exe"; a single "Back" button replaces min/max/close */}
        <div
          onPointerDown={(e) => dragControls.start(e)}
          className="luna-titlebar h-8 flex items-center justify-between px-3 cursor-grab active:cursor-grabbing select-none touch-none"
        >
          <div className="flex items-center gap-2 text-xs font-medium min-w-0">
            <FolderGlyph size={14} />
            <h2 className="truncate m-0 text-xs font-medium">{folderName}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            onPointerDown={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1 px-2 h-6 rounded-sm text-[11px] bg-white/10 hover:bg-white/20 border border-white/20 text-white"
            aria-label={labels.back}
            title={labels.back}
          >
            <ChevronLeft size={12} />
            <span>{labels.back}</span>
          </button>
        </div>

        {/* Address bar */}
        <div
          className="flex items-center gap-2 px-4 py-2 text-[11px] font-mono text-white/70"
          style={{
            background: "linear-gradient(180deg, rgba(255,255,255,0.03), rgba(255,255,255,0.01))",
            borderBottom: "1px solid rgba(255,255,255,0.06)",
          }}
        >
          <div
            className="flex items-center gap-2 px-2.5 py-1 rounded-md flex-1 min-w-0"
            style={{ background: "rgba(0,0,0,0.28)", border: "1px solid rgba(255,255,255,0.08)" }}
          >
            <FolderGlyph size={12} />
            <span className="truncate text-white/85">
              {t("projects.address.value")} \ {folderName}
            </span>
          </div>
          <span className="text-white/65 shrink-0">
            {totalCount} {totalCount === 1 ? labels.projectOne : labels.projectMany}
          </span>
        </div>

        {/* File area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-white/[0.02] backdrop-blur-md">
          {totalCount === 0 ? (
            <div className="text-white/70 text-sm font-mono py-6">{labels.emptyFolder}</div>
          ) : (
            <div className="grid gap-4 sm:gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((p) => (
                <ProjectCard key={p.id} project={p} locale={locale} onOpen={() => onOpenProject(p)} />
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}

/* ------------------------------ Folder tile ------------------------------ */

function FolderTile({
  name, count, countLabel, onOpen,
}: {
  name: string;
  count: number;
  countLabel: string;
  onOpen: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onOpen}
      whileHover={{ scale: 1.04 }}
      whileTap={{ scale: 0.97 }}
      transition={{ type: "spring", stiffness: 380, damping: 26 }}
      className="group relative flex flex-col items-center gap-1.5 px-2 py-2 rounded-md focus:outline-none"
    >
      <div className="relative w-16 h-14 sm:w-[68px] sm:h-[58px] transition-transform duration-200 group-hover:-translate-y-0.5">
        <FolderGlyph size={68} withGlow />
      </div>
      <h2
        className="text-[12px] leading-tight text-center px-1.5 py-0.5 rounded-sm max-w-full break-words m-0 font-normal"
        style={{ color: "rgba(255,255,255,0.92)", textShadow: "0 1px 0 rgba(0,0,0,0.55)", letterSpacing: 0 }}
      >
        {name}
      </h2>
      <div className="text-[10px] font-mono text-white/65">
        {count} {countLabel}
      </div>
    </motion.button>
  );
}

function FolderTileSkeleton() {
  return (
    <div className="flex flex-col items-center gap-1.5 px-2 py-2 rounded-md animate-pulse">
      <div className="w-16 h-14 sm:w-[68px] sm:h-[58px] rounded-md bg-white/10" />
      <div className="h-3 w-16 rounded-sm bg-white/10" />
      <div className="h-2.5 w-10 rounded-sm bg-white/5" />
    </div>
  );
}

/* ------------------------------ Project card (inside folder) ------------------------------ */

function ProjectCard({
  project, locale, onOpen,
}: {
  project: Project;
  locale: "pt" | "en";
  onOpen: () => void;
}) {
  const { name, description } = pickLocalized(project, locale);
  const hasBanner = !!project.banner_url;
  const hasIcon = !!project.icon_url;
  const initial = name.slice(0, 1).toUpperCase();

  return (
    <motion.button
      type="button"
      onClick={onOpen}
      whileHover={{ y: -3 }}
      transition={{ type: "spring", stiffness: 300, damping: 24 }}
      className="text-left w-full rounded-xl overflow-hidden border border-white/10 bg-white/[0.03] hover:border-white/25 hover:bg-white/[0.05] transition-colors focus:outline-none"
    >
      {hasBanner ? (
        <div className="relative aspect-[16/9] overflow-hidden">
          <img
            {...respImg(project.banner_url ?? undefined, "(max-width: 768px) 100vw, 480px")}
            alt=""
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
          {hasIcon && (
            <img
              {...respIcon(project.icon_url ?? undefined, 36)}
              alt=""
              loading="lazy"
              decoding="async"
              className="absolute left-3 bottom-3 w-9 h-9 rounded-md object-cover border border-white/25 shadow-md"
            />
          )}
        </div>
      ) : (
        <div className="flex items-center gap-3 px-4 pt-4">
          {hasIcon ? (
            <img
              {...respIcon(project.icon_url ?? undefined, 40)}
              alt=""
              loading="lazy"
              decoding="async"
              className="w-10 h-10 rounded-md object-cover border border-white/15 shrink-0"
            />
          ) : (
            <div
              className="w-10 h-10 rounded-md grid place-items-center text-sm font-mono text-white/70 shrink-0"
              style={{ background: "linear-gradient(135deg, rgba(140,190,255,0.18), rgba(255,255,255,0.03))", border: "1px solid rgba(255,255,255,0.12)" }}
            >
              {initial}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="text-[10px] uppercase tracking-wider text-white/65 font-mono">
              {project.status === "current"
                ? (locale === "en" ? "In progress" : "Em andamento")
                : (locale === "en" ? "Finished" : "Finalizado")}
            </div>
          </div>
        </div>
      )}
      <div className="p-4 space-y-2">
        <h3 className="text-base font-medium text-white leading-snug line-clamp-2">{name}</h3>
        {description && (
          <p className="text-sm text-white/60 leading-relaxed line-clamp-3">{description}</p>
        )}
        {(project.technologies?.length ?? 0) > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {project.technologies!.slice(0, 4).map((tech, i) => (
              <span
                key={i}
                className="text-[10px] px-1.5 py-0.5 rounded text-white/70 border border-white/10 bg-white/5"
              >
                {tech}
              </span>
            ))}
          </div>
        )}
      </div>
    </motion.button>
  );
}

/* ------------------------------ Folder icon (SVG) ------------------------------ */

function FolderGlyph({
  size = 64,
  withGlow = false,
}: {
  size?: number;
  withGlow?: boolean;
}) {
  const w = size;
  const h = Math.round(size * 0.86);
  return (
    <div className="relative" style={{ width: w, height: h }}>
      {withGlow && (
        <div
          className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 blur-2xl"
          style={{ background: "radial-gradient(circle at 50% 60%, rgba(140,190,255,0.45), transparent 70%)" }}
        />
      )}
      <svg viewBox="0 0 100 86" width={w} height={h} className="relative drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)]">
        <defs>
          <linearGradient id="tab" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffd980" />
            <stop offset="100%" stopColor="#e5a03a" />
          </linearGradient>
          <linearGradient id="body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffe08a" />
            <stop offset="55%" stopColor="#f6c15a" />
            <stop offset="100%" stopColor="#d99128" />
          </linearGradient>
          <linearGradient id="shine" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>
        <path d="M6 14 Q6 8 12 8 H36 L44 16 H86 Q92 16 92 22 V26 H6 Z" fill="url(#tab)" />
        <path
          d="M6 24 Q6 20 10 20 H90 Q94 20 94 24 V76 Q94 82 88 82 H12 Q6 82 6 76 Z"
          fill="url(#body)"
          stroke="rgba(120,70,10,0.4)"
          strokeWidth="0.6"
        />
        <path d="M8 24 H92 V34 Q50 46 8 34 Z" fill="url(#shine)" opacity="0.7" />
      </svg>
    </div>
  );
}

/* ------------------------------ Popup ------------------------------ */

function formatDate(d: string | null, locale: "pt" | "en") {
  if (!d) return null;
  const date = new Date(d);
  return date.toLocaleDateString(locale === "en" ? "en-US" : "pt-BR", { month: "short", year: "numeric" });
}

function ProjectDialog({ project, onClose }: { project: Project | null; onClose: () => void }) {
  const t = useT();
  const { locale } = useI18n();
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [project, onClose]);

  const localized = project ? pickLocalized(project, locale) : { name: "", description: null };
  const start = formatDate(project?.start_date ?? null, locale);
  const end = project?.status === "current" ? t("projects.date.current") : formatDate(project?.end_date ?? null, locale);
  const showPeriod = !!(start || end);
  const hasBanner = !!project?.banner_url;

  if (typeof document === "undefined") return null;
  return createPortal(
    <AnimatePresence>
      {project && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <motion.div
            className="absolute inset-0"
            style={{ background: "rgba(5,5,8,0.55)", backdropFilter: "blur(18px) saturate(120%)" }}
            onClick={onClose}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={localized.name}
            initial={{ opacity: 0, scale: 0.9, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-[min(560px,92vw)] md:max-w-xl lg:max-w-2xl max-h-[82vh] overflow-hidden rounded-xl flex flex-col"
            style={{
              background: "linear-gradient(180deg, rgba(28,30,42,0.72) 0%, rgba(14,15,22,0.72) 100%)",
              border: "1px solid rgba(255,255,255,0.14)",
              backdropFilter: "blur(30px) saturate(160%)",
              boxShadow:
                "0 40px 120px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04), inset 0 1px 0 rgba(255,255,255,0.14)",
            }}
          >
            <div className="luna-titlebar h-8 flex items-center justify-between px-3 select-none">
              <div className="flex items-center gap-2 text-xs font-medium min-w-0">
                <div className="w-4 h-4 rounded-sm bg-white/20 border border-white/40 shrink-0" />
                <span className="truncate">{localized.name}</span>
              </div>
              <div className="flex gap-1 shrink-0">
                <button className="win-btn" onClick={onClose} aria-label="Minimizar">_</button>
                <button className="win-btn">□</button>
                <button className="win-btn win-btn-close" onClick={onClose} aria-label={t("projects.aria.close")}>×</button>
              </div>
            </div>

            <div className="overflow-y-auto">
              {/* Banner */}
              <div className="relative">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.05 }}
                  className={`relative ${hasBanner ? "h-32 md:h-40" : "h-16 md:h-20"} overflow-hidden`}
                  style={{
                    background: "linear-gradient(135deg, rgba(110,168,255,0.2), rgba(255,255,255,0.02))",
                  }}
                >
                  {hasBanner && (
                    <img
                      {...respImg(project.banner_url ?? undefined, "(max-width: 768px) 100vw, 960px")}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  )}
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{ background: "radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,0.55) 100%)" }}
                  />
                </motion.div>

                {showPeriod && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.15, duration: 0.4 }}
                    className="absolute top-4 right-4 rounded-xl px-3 py-2 flex items-center gap-2 text-[11px] font-mono"
                    style={{
                      background: "rgba(15,16,20,0.55)",
                      border: "1px solid rgba(255,255,255,0.14)",
                      backdropFilter: "blur(16px) saturate(140%)",
                      boxShadow: "inset 0 1px 0 rgba(255,255,255,0.1)",
                    }}
                  >
                    <Calendar size={12} className="text-white/60" />
                    <span className="text-white/80">{start ?? "—"}</span>
                    <ArrowRight size={10} className="text-white/65" />
                    <span className={project.status === "current" ? "text-emerald-300" : "text-white/80"}>
                      {end ?? "—"}
                    </span>
                  </motion.div>
                )}

                <motion.div
                  initial={{ opacity: 0, y: 12, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: 0.2, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute left-5 md:left-7 -bottom-6 w-14 h-14 md:w-16 md:h-16 rounded-xl overflow-hidden border"
                  style={{
                    borderColor: "rgba(255,255,255,0.2)",
                    background: "linear-gradient(180deg, rgba(30,32,40,0.95), rgba(15,16,20,0.95))",
                    boxShadow: "0 18px 40px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.15)",
                  }}
                >
                  {project.icon_url ? (
                    <img
                      {...respIcon(project.icon_url, 64)}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-2xl font-mono text-white/70">
                      {localized.name.slice(0, 1).toUpperCase()}
                    </div>
                  )}
                </motion.div>
              </div>

              {/* Content */}
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.28, duration: 0.4 }}
                className="pt-10 md:pt-11 px-5 md:px-7 pb-6 space-y-5"
              >
                <div>
                  <h2 className="text-xl md:text-2xl font-medium tracking-tight text-white">{localized.name}</h2>
                  {(project.company || project.role) && (
                    <div className="mt-2 text-sm text-white/70">
                      {project.role}
                      {project.role && project.company ? " · " : ""}
                      {project.company && <span className="text-white/90">{project.company}</span>}
                    </div>
                  )}
                </div>

                {localized.description && (
                  <Section label={t("projects.section.description")}>
                    <p className="text-sm text-white/80 leading-relaxed whitespace-pre-line">{localized.description}</p>
                  </Section>
                )}

                {project.technologies && project.technologies.length > 0 && (
                  <Section label={t("projects.section.tech")}>
                    <ChipList items={project.technologies} />
                  </Section>
                )}

                {project.tools && project.tools.length > 0 && (
                  <Section label={t("projects.section.tools")}>
                    <ChipList items={project.tools} />
                  </Section>
                )}

                {(project.external_url ||
                  (project.related_links && project.related_links.length > 0)) && (
                  <Section label={t("projects.section.links")}>
                    <div className="flex flex-wrap gap-2.5">
                      {project.external_url && (
                        <LinkPill label={t("projects.link.open")} url={project.external_url} />
                      )}
                      {(project.related_links ?? [])
                        .filter((l: RelatedLink) => l.url)
                        .map((l, i) => (
                          <LinkPill key={i} label={l.label || l.url} url={l.url} />
                        ))}
                    </div>
                  </Section>
                )}

                {project.notes && (
                  <Section label={t("projects.section.notes")}>
                    <p className="text-white/70 leading-relaxed whitespace-pre-line text-sm">{project.notes}</p>
                  </Section>
                )}
              </motion.div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section>
      <div className="text-[10px] uppercase tracking-[0.18em] text-white/70 font-mono mb-3">{label}</div>
      {children}
    </section>
  );
}

function ChipList({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((t, i) => (
        <span
          key={i}
          className="px-2.5 py-1 rounded-md text-xs text-white/85"
          style={{
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.1)",
            backdropFilter: "blur(8px)",
          }}
        >
          {t}
        </span>
      ))}
    </div>
  );
}

function LinkPill({ label, url }: { label: string; url: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="group inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm text-white transition-all hover:-translate-y-0.5"
      style={{
        background: "rgba(255,255,255,0.06)",
        border: "1px solid rgba(255,255,255,0.14)",
        backdropFilter: "blur(10px)",
      }}
    >
      <ExternalLink size={14} className="opacity-70 group-hover:opacity-100" />
      <span className="truncate max-w-[220px]">{label}</span>
    </a>
  );
}
