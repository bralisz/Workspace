import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, useDragControls, AnimatePresence } from "framer-motion";
import { Download, Check, AlertCircle, ExternalLink } from "lucide-react";
import { z } from "zod";
import { PageShell } from "@/components/site/PageShell";
import { useT, useI18n, useContent } from "@/lib/i18n";
import type { ResumeConfig } from "./miguel.resume";
import { pt } from "@/content";

async function fetchResume(): Promise<ResumeConfig | null> {
  try {
    const res = await fetch("/api/public/settings?key=resume");
    if (!res.ok) return null;
    const json = await res.json();
    return (json?.data as ResumeConfig) ?? null;
  } catch {
    return null;
  }
}

export const Route = createFileRoute("/contact")({
  head: () => {
    const m = pt.meta.contact;
    return {
      meta: [
        { title: m.title },
        { name: "description", content: m.description },
        { property: "og:title", content: m.ogTitle ?? m.title },
        { property: "og:description", content: m.ogDescription ?? m.description },
      ],
    };
  },
  component: ContactPage,
});


const contactSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(255),
  company: z.string().trim().max(120).optional().or(z.literal("")),
  phone: z.string().trim().max(60).optional().or(z.literal("")),
  topic: z.string().trim().max(120).optional().or(z.literal("")),
  subject: z.enum(["commercial", "collab", "contractual", "website", "hire", "other"]),
  message: z.string().trim().min(1).max(5000),
});

type FormState = "idle" | "sending" | "success" | "error";

function ContactPage() {
  const t = useT();
  const { locale } = useI18n();
  const content = useContent();
  const [state, setState] = useState<FormState>("idle");
  const [subject, setSubject] = useState<string>("commercial");
  const resumeDrag = useDragControls();
  const formDrag = useDragControls();
  const resumeQuery = useQuery({
    queryKey: ["public", "resume"],
    queryFn: fetchResume,
    staleTime: 60_000,
  });
  const resume = resumeQuery.data;
  const showResume = subject === "hire";
  // Only show links the user has actually filled in — hidden or empty
  // entries stay reserved in the config until content is added.
  const visibleLinks = content.contact.links.filter(
    (l) => !l.hidden && ((l.value && l.value.trim()) || (l.url && l.url.trim())),
  );




  const subjects = [
    { value: "commercial", label: t("contact.form.subject.commercial") },
    { value: "collab", label: t("contact.form.subject.collab") },
    { value: "contractual", label: t("contact.form.subject.contractual") },
    { value: "website", label: t("contact.form.subject.website") },
    { value: "hire", label: t("contact.form.subject.hire") },
    { value: "other", label: t("contact.form.subject.other") },
  ];

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const payload = {
      name: String(fd.get("name") ?? ""),
      email: String(fd.get("email") ?? ""),
      company: String(fd.get("company") ?? ""),
      phone: String(fd.get("phone") ?? ""),
      topic: String(fd.get("topic") ?? ""),
      subject: String(fd.get("subject") ?? "other"),
      message: String(fd.get("message") ?? ""),
    };

    const parsed = contactSchema.safeParse(payload);
    if (!parsed.success) {
      setState("error");
      return;
    }

    setState("sending");
    try {
      const res = await fetch("/api/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...parsed.data, locale }),
      });
      if (!res.ok) throw new Error("Request failed");
      setState("success");
      form.reset();
    } catch {
      setState("error");
    }
  };

  return (
    <PageShell>
      <div className="px-6 md:px-16 py-24 min-h-screen">
        <div className={`grid grid-cols-1 gap-8 xl:gap-12 max-w-6xl ${showResume ? "lg:grid-cols-2" : ""}`}>
          {/* LEFT — Resume window (only when "Me contratar" is selected) */}
          <AnimatePresence mode="wait">
            {showResume && (
              <motion.div
                key="resume"
                initial={{ opacity: 0, x: -24, filter: "blur(8px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, x: -24, filter: "blur(8px)" }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                drag
                dragListener={false}
                dragControls={resumeDrag}
                dragMomentum={false}
                dragElastic={0}
                whileDrag={{ scale: 1.005, cursor: "grabbing" }}
                className="glass-panel rounded-md overflow-hidden flex flex-col"
              >
                <div
                  onPointerDown={(e) => resumeDrag.start(e)}
                  className="luna-titlebar h-7 flex items-center justify-between px-2 text-[11px] font-medium cursor-grab active:cursor-grabbing select-none touch-none"
                >
                  <span className="tracking-wide">{resume?.label?.trim() || t("contact.resume.title")}</span>
                  <div className="flex gap-1">
                    <span className="win-btn" onPointerDown={(e) => e.stopPropagation()}>_</span>
                    <span className="win-btn" onPointerDown={(e) => e.stopPropagation()}>□</span>
                    <span className="win-btn win-btn-close" onPointerDown={(e) => e.stopPropagation()}>×</span>
                  </div>
                </div>

                <div className="bg-white/[0.03] backdrop-blur-md border-b border-white/5 px-3 py-1.5 flex items-center gap-4 mono-caption text-[9px]">
                  <span className="text-white/70">Arquivo</span>
                  <span className="text-white/70">Exibir</span>
                  <span className="ml-auto text-white/40">1 documento</span>
                </div>

                {/* Preview canvas */}
                <div className="p-4 bg-white/[0.02] backdrop-blur-md flex-1 flex flex-col gap-4">
                  <div className="relative rounded-sm border border-white/10 bg-gradient-to-b from-white/[0.05] to-transparent aspect-[8.5/11] w-full max-h-[520px] overflow-hidden shadow-inner">
                    {resume?.preview_url ? (
                      <img
                        src={resume.preview_url}
                        alt={t("contact.resume.preview")}
                        className="absolute inset-0 w-full h-full object-contain"
                      />
                    ) : (
                      <>
                        <div className="absolute inset-0 opacity-[0.06] bg-[repeating-linear-gradient(0deg,transparent_0_28px,rgba(255,255,255,0.5)_28px_29px)]" />
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-8">
                          <span className="mono-caption text-[10px] text-white/40">
                            {t("contact.resume.preview")}
                          </span>
                          <span className="mt-2 text-white/25 text-xs">preview.placeholder</span>
                        </div>
                      </>
                    )}
                    <div className="absolute inset-0 pointer-events-none ring-1 ring-inset ring-white/10 rounded-sm" />
                  </div>

                  {resume?.file_url ? (
                    <a
                      href={resume.file_url}
                      download
                      target="_blank"
                      rel="noreferrer"
                      className="win2k-button group inline-flex items-center justify-center gap-2 text-[11px] tracking-wide self-start px-4 py-2"
                    >
                      <Download size={12} className="transition-transform duration-200 group-hover:-translate-y-[1px]" />
                      <span>{t("contact.resume.download")}</span>
                    </a>
                  ) : (
                    <span className="mono-caption text-[10px] text-white/40 self-start">
                      —
                    </span>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* RIGHT — Email form */}
          <motion.div
            initial={{ opacity: 0, y: 28, filter: "blur(8px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.9, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            drag
            dragListener={false}
            dragControls={formDrag}
            dragMomentum={false}
            dragElastic={0}
            whileDrag={{ scale: 1.005, cursor: "grabbing" }}
            className="glass-panel rounded-md overflow-hidden flex flex-col"
          >
            <div
              onPointerDown={(e) => formDrag.start(e)}
              className="luna-titlebar h-7 flex items-center justify-between px-2 text-[11px] font-medium cursor-grab active:cursor-grabbing select-none touch-none"
            >
              <span className="tracking-wide">{t("contact.form.title")}</span>
              <div className="flex gap-1">
                <span className="win-btn" onPointerDown={(e) => e.stopPropagation()}>_</span>
                <span className="win-btn" onPointerDown={(e) => e.stopPropagation()}>□</span>
                <span className="win-btn win-btn-close" onPointerDown={(e) => e.stopPropagation()}>×</span>
              </div>
            </div>

            <div className="bg-white/[0.03] backdrop-blur-md border-b border-white/5 px-3 py-1.5 mono-caption text-[9px]">
              <span className="text-white/50">{t("contact.form.to")} </span>
              <span className="text-white/80">bralisofc@gmail.com</span>
            </div>

            {visibleLinks.length > 0 && (
              <div className="hidden sm:flex bg-white/[0.02] border-b border-white/5 px-4 py-2.5 flex-row flex-wrap gap-x-4 gap-y-2 text-[11px] text-white/70">
                {visibleLinks.map((l) => (
                  <a
                    key={l.id}
                    href={l.url || undefined}
                    target={l.url ? "_blank" : undefined}
                    rel={l.url ? "noreferrer" : undefined}
                    className="inline-flex items-center gap-1.5 hover:text-white transition-colors min-w-0"
                    title={l.helper}
                  >
                    <span className="text-white/45 shrink-0">{l.label}</span>
                    <span className="truncate">{l.value || l.url}</span>
                    {l.url && <ExternalLink size={10} className="opacity-50 shrink-0" />}
                  </a>
                ))}
              </div>
            )}



            <form onSubmit={onSubmit} className="p-5 flex flex-col gap-3.5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                <Field label={t("contact.form.name")} required={t("contact.form.required")}>
                  <input name="name" type="text" required maxLength={120} className="win2k-input" />
                </Field>
                <Field label={t("contact.form.email")} required={t("contact.form.required")}>
                  <input name="email" type="email" required maxLength={255} className="win2k-input" />
                </Field>
                <Field label={t("contact.form.company")} optional={t("contact.form.optional")}>
                  <input name="company" type="text" maxLength={120} className="win2k-input" />
                </Field>
                <Field label={t("contact.form.phone")} optional={t("contact.form.optional")}>
                  <input name="phone" type="tel" maxLength={60} className="win2k-input" />
                </Field>
                <Field label={t("contact.form.topic")} optional={t("contact.form.optional")}>
                  <input name="topic" type="text" maxLength={120} className="win2k-input" />
                </Field>
                <Field label={t("contact.form.subject")}>
                  <select name="subject" required value={subject} onChange={(e) => setSubject(e.target.value)} className="win2k-input">
                    {subjects.map((s) => (
                      <option key={s.value} value={s.value} className="bg-[#111]">
                        {s.label}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>

              <Field label={t("contact.form.message")}>
                <textarea
                  name="message"
                  required
                  maxLength={5000}
                  rows={9}
                  placeholder={t("contact.form.message.placeholder")}
                  className="win2k-input min-h-[180px] resize-y leading-relaxed"
                />
              </Field>

              <div className="flex items-center justify-between gap-3 mt-1">
                <div className="min-h-[18px] text-[11px]">
                  {state === "success" && (
                    <motion.span
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="inline-flex items-center gap-1.5 text-[color:var(--luna)]"
                    >
                      <Check size={12} /> {t("contact.form.success")}
                    </motion.span>
                  )}
                  {state === "error" && (
                    <motion.span
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="inline-flex items-center gap-1.5 text-red-400"
                    >
                      <AlertCircle size={12} /> {t("contact.form.error")}
                    </motion.span>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={state === "sending"}
                  className="win2k-button inline-flex items-center gap-2 text-[11px] tracking-wide px-4 py-2 disabled:opacity-50"
                >
                  {state === "sending" ? t("contact.form.sending") : t("contact.form.send")}
                </button>
              </div>
            </form>

            {/* Mobile: Currículo / LinkedIn below the New Email block */}
            {visibleLinks.length > 0 && (
              <div className="sm:hidden bg-white/[0.02] border-t border-white/5 px-4 py-3 flex flex-col gap-2 text-[12px] text-white/70">
                {visibleLinks.map((l) => (
                  <a
                    key={l.id}
                    href={l.url || undefined}
                    target={l.url ? "_blank" : undefined}
                    rel={l.url ? "noreferrer" : undefined}
                    className="inline-flex items-center gap-2 hover:text-white transition-colors min-w-0"
                    title={l.helper}
                  >
                    <span className="text-white/45 shrink-0">{l.label}</span>
                    <span className="truncate">{l.value || l.url || "—"}</span>
                    {l.url && <ExternalLink size={11} className="opacity-50 shrink-0" />}
                  </a>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </PageShell>
  );
}

function Field({
  label,
  required,
  optional,
  children,
}: {
  label: string;
  required?: string;
  optional?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="mono-caption text-[9px] flex items-center gap-1.5">
        {label}
        {required && <span className="text-[color:var(--luna)]/80 normal-case tracking-normal">· {required}</span>}
        {optional && <span className="text-white/30 normal-case tracking-normal">· {optional}</span>}
      </span>
      {children}
    </label>
  );
}
