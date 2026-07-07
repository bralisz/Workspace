import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AdminShell } from "@/features/admin/components/AdminShell";
import { adminApi } from "@/features/admin/api";
import { pt, en, type SiteContent } from "@/content";
import { toast } from "sonner";
import { Search, RotateCcw, Save, Plus, Trash2 } from "lucide-react";

export const Route = createFileRoute("/miguel/texts")({
  component: TextsAdmin,
});

/* ---------------------------- Path walking ---------------------------- */

type LeafKind = "string" | "string[]" | "linkList";
interface Leaf {
  path: string[];
  kind: LeafKind;
  ptValue: unknown;
  enValue: unknown;
  section: string;
}

// Contact links get a dedicated editor (list of objects).
const CONTACT_LINKS_PATH = ["contact", "links"] as const;
function isContactLinksPath(path: string[]) {
  return path[0] === CONTACT_LINKS_PATH[0] && path[1] === CONTACT_LINKS_PATH[1];
}

/**
 * Walk the PT tree and yield one Leaf per editable field.
 * Section = top-level key ("hero", "contact", …); order preserved.
 */
function collectLeaves(): Leaf[] {
  const out: Leaf[] = [];
  const walk = (
    node: unknown,
    path: string[],
    enNode: unknown,
  ) => {
    if (path.length >= 2 && isContactLinksPath(path)) {
      out.push({
        path,
        kind: "linkList",
        ptValue: node,
        enValue: enNode,
        section: path[0],
      });
      return;
    }
    if (Array.isArray(node)) {
      // String arrays → paragraphs editor
      if (node.every((v) => typeof v === "string")) {
        out.push({
          path,
          kind: "string[]",
          ptValue: node,
          enValue: Array.isArray(enNode) ? enNode : node,
          section: path[0],
        });
        return;
      }
      // Array of objects (blocks) → recurse per index
      node.forEach((child, i) => {
        const enChild = Array.isArray(enNode) ? enNode[i] : undefined;
        walk(child, [...path, String(i)], enChild);
      });
      return;
    }
    if (node && typeof node === "object") {
      for (const key of Object.keys(node)) {
        const enChild =
          enNode && typeof enNode === "object"
            ? (enNode as any)[key]
            : undefined;
        walk((node as any)[key], [...path, key], enChild);
      }
      return;
    }
    if (typeof node === "string") {
      out.push({
        path,
        kind: "string",
        ptValue: node,
        enValue: typeof enNode === "string" ? enNode : node,
        section: path[0],
      });
    }
  };
  for (const key of Object.keys(pt)) {
    walk((pt as any)[key], [key], (en as any)[key]);
  }
  return out;
}

/* ---------------------------- Override helpers ---------------------------- */

type Overrides = {
  pt?: Record<string, any>;
  en?: Record<string, any>;
};

function getAt(obj: any, path: string[]): any {
  let cur = obj;
  for (const k of path) {
    if (cur == null) return undefined;
    cur = cur[k];
  }
  return cur;
}

function setAt(obj: any, path: string[], value: any): any {
  const next = Array.isArray(obj) ? [...obj] : { ...(obj ?? {}) };
  let cur: any = next;
  for (let i = 0; i < path.length - 1; i++) {
    const key = path[i];
    const nextKey = path[i + 1];
    const isArr = /^\d+$/.test(nextKey);
    const existing = cur[key];
    cur[key] = existing == null
      ? (isArr ? [] : {})
      : Array.isArray(existing) ? [...existing] : { ...existing };
    cur = cur[key];
  }
  cur[path[path.length - 1]] = value;
  return next;
}

function deleteAt(obj: any, path: string[]): any {
  if (obj == null) return obj;
  const next = Array.isArray(obj) ? [...obj] : { ...obj };
  if (path.length === 1) {
    if (Array.isArray(next)) return next;
    delete (next as any)[path[0]];
    return next;
  }
  const [head, ...rest] = path;
  const child = (next as any)[head];
  if (child == null) return next;
  (next as any)[head] = deleteAt(child, rest);
  return next;
}

/* ---------------------------- Component ---------------------------- */

function TextsAdmin() {
  const [overrides, setOverrides] = useState<Overrides>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [q, setQ] = useState("");
  const [activeSection, setActiveSection] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const val = await adminApi.getSetting<Overrides>("i18n_overrides");
        if (val && typeof val === "object" && ("pt" in val || "en" in val)) {
          setOverrides(val);
        }
      } catch (e: any) {
        toast.error(e?.message ?? "Erro ao carregar textos.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const leaves = useMemo(collectLeaves, []);
  const sections = useMemo(() => {
    const seen = new Set<string>();
    const order: string[] = [];
    for (const l of leaves) if (!seen.has(l.section)) { seen.add(l.section); order.push(l.section); }
    return order;
  }, [leaves]);

  const query = q.trim().toLowerCase();
  const matches = (l: Leaf) => {
    if (!query) return true;
    if (l.path.join(".").toLowerCase().includes(query)) return true;
    const ptS = typeof l.ptValue === "string" ? l.ptValue : JSON.stringify(l.ptValue);
    const enS = typeof l.enValue === "string" ? l.enValue : JSON.stringify(l.enValue);
    return ptS.toLowerCase().includes(query) || enS.toLowerCase().includes(query);
  };

  const filtered = leaves.filter(
    (l) => (activeSection == null || l.section === activeSection) && matches(l),
  );

  const changedCount = useMemo(() => {
    let n = 0;
    const count = (o: any, prefix: string[] = []) => {
      if (o == null || typeof o !== "object") return;
      for (const k of Object.keys(o)) {
        const v = o[k];
        if (v && typeof v === "object") count(v, [...prefix, k]);
        else if (v != null && v !== "") n += 1;
      }
    };
    count(overrides.pt);
    count(overrides.en);
    return n;
  }, [overrides]);

  const updateOverride = (locale: "pt" | "en", path: string[], value: any) => {
    setOverrides((prev) => ({
      ...prev,
      [locale]: setAt(prev[locale] ?? {}, path, value),
    }));
  };

  const clearOverride = (locale: "pt" | "en", path: string[]) => {
    setOverrides((prev) => ({
      ...prev,
      [locale]: deleteAt(prev[locale] ?? {}, path),
    }));
  };

  const save = async () => {
    setSaving(true);
    try {
      await adminApi.setSetting("i18n_overrides", overrides);
      toast.success("Textos salvos.");
    } catch (e: any) {
      toast.error(e?.message ?? "Erro ao salvar.");
    } finally {
      setSaving(false);
    }
  };

  const resetAll = () => {
    if (!confirm("Restaurar todos os textos aos valores padrão?")) return;
    setOverrides({});
  };

  return (
    <AdminShell
      title="Textos do site"
      actions={
        <>
          <button
            onClick={resetAll}
            className="text-xs px-3 py-1.5 rounded-md border border-neutral-800 text-neutral-400 hover:text-neutral-100 hover:bg-neutral-900 flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Restaurar tudo
          </button>
          <button
            onClick={save}
            disabled={saving}
            className="text-xs px-3 py-1.5 rounded-md bg-white text-neutral-900 font-medium hover:bg-neutral-200 disabled:opacity-50 flex items-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" /> {saving ? "Salvando…" : "Salvar"}
          </button>
        </>
      }
    >
      <div className="max-w-5xl space-y-5">
        <div className="rounded-lg border border-neutral-900 bg-neutral-925 p-4">
          <p className="text-xs text-neutral-400 leading-relaxed">
            Edite os textos exibidos no site em <strong>Português</strong> e <strong>Inglês</strong>.
            Deixe um campo vazio para usar o valor padrão. Os textos são carregados por
            seção — use a busca para localizar qualquer campo específico.
          </p>
          {changedCount > 0 && (
            <p className="text-[11px] text-emerald-400 mt-2">
              {changedCount} campo{changedCount === 1 ? "" : "s"} personalizado{changedCount === 1 ? "" : "s"}.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveSection(null)}
            className={`text-[11px] px-2.5 py-1 rounded-md border ${
              activeSection == null
                ? "bg-neutral-100 text-neutral-900 border-neutral-100"
                : "border-neutral-800 text-neutral-400 hover:text-neutral-100"
            }`}
          >
            Tudo
          </button>
          {sections.map((s) => (
            <button
              key={s}
              onClick={() => setActiveSection(s)}
              className={`text-[11px] px-2.5 py-1 rounded-md border capitalize ${
                activeSection === s
                  ? "bg-neutral-100 text-neutral-900 border-neutral-100"
                  : "border-neutral-800 text-neutral-400 hover:text-neutral-100"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por chave ou conteúdo…"
            className="w-full pl-9 pr-3 py-2 rounded-md bg-neutral-950 border border-neutral-800 text-sm text-neutral-100 placeholder:text-neutral-600 focus:outline-none focus:border-neutral-600"
          />
        </div>

        {loading ? (
          <div className="text-sm text-neutral-500">Carregando…</div>
        ) : (
          <div className="space-y-3">
            {filtered.map((leaf) => (
              <LeafEditor
                key={leaf.path.join(".")}
                leaf={leaf}
                overrides={overrides}
                onChange={updateOverride}
                onReset={clearOverride}
              />
            ))}
            {filtered.length === 0 && (
              <div className="text-sm text-neutral-500 py-6 text-center">
                Nenhum campo encontrado.
              </div>
            )}
          </div>
        )}
      </div>
    </AdminShell>
  );
}

/* ---------------------------- Leaf editors ---------------------------- */

function LeafEditor({
  leaf,
  overrides,
  onChange,
  onReset,
}: {
  leaf: Leaf;
  overrides: Overrides;
  onChange: (locale: "pt" | "en", path: string[], value: any) => void;
  onReset: (locale: "pt" | "en", path: string[]) => void;
}) {
  const pathLabel = leaf.path.join(".");

  if (leaf.kind === "linkList") {
    return (
      <ContactLinksEditor
        path={leaf.path}
        pt={(overrides.pt ? getAt(overrides.pt, leaf.path) : undefined) ?? leaf.ptValue}
        en={(overrides.en ? getAt(overrides.en, leaf.path) : undefined) ?? leaf.enValue}
        onChange={onChange}
        onReset={onReset}
      />
    );
  }

  if (leaf.kind === "string[]") {
    return (
      <div className="rounded-md border border-neutral-900 bg-neutral-950 p-3 space-y-3">
        <div className="text-[10px] text-neutral-500 font-mono">{pathLabel}</div>
        <StringListEditor
          locale="pt"
          label="Português"
          defaults={leaf.ptValue as string[]}
          override={overrides.pt ? (getAt(overrides.pt, leaf.path) as string[] | undefined) : undefined}
          onChange={(v) => onChange("pt", leaf.path, v)}
          onReset={() => onReset("pt", leaf.path)}
        />
        <StringListEditor
          locale="en"
          label="English"
          defaults={leaf.enValue as string[]}
          override={overrides.en ? (getAt(overrides.en, leaf.path) as string[] | undefined) : undefined}
          onChange={(v) => onChange("en", leaf.path, v)}
          onReset={() => onReset("en", leaf.path)}
        />
      </div>
    );
  }

  // string kind — PT + EN side by side
  const ptDef = leaf.ptValue as string;
  const enDef = leaf.enValue as string;
  const ptCur = overrides.pt ? (getAt(overrides.pt, leaf.path) as string | undefined) : undefined;
  const enCur = overrides.en ? (getAt(overrides.en, leaf.path) as string | undefined) : undefined;
  const long = (ptDef?.length ?? 0) > 60 || (enDef?.length ?? 0) > 60;

  return (
    <div className="rounded-md border border-neutral-900 bg-neutral-950 p-3">
      <div className="text-[10px] text-neutral-500 font-mono mb-2">{pathLabel}</div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <StringField
          label="Português"
          def={ptDef}
          value={ptCur}
          long={long}
          onChange={(v) => onChange("pt", leaf.path, v)}
          onReset={() => onReset("pt", leaf.path)}
        />
        <StringField
          label="English"
          def={enDef}
          value={enCur}
          long={long}
          onChange={(v) => onChange("en", leaf.path, v)}
          onReset={() => onReset("en", leaf.path)}
        />
      </div>
    </div>
  );
}

function StringField({
  label,
  def,
  value,
  long,
  onChange,
  onReset,
}: {
  label: string;
  def: string;
  value: string | undefined;
  long: boolean;
  onChange: (v: string) => void;
  onReset: () => void;
}) {
  const isCustom = value != null && value !== def;
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-[10px] uppercase tracking-widest text-neutral-500">{label}</span>
        {isCustom && (
          <button
            onClick={onReset}
            className="text-[10px] text-neutral-500 hover:text-neutral-200 flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" /> padrão
          </button>
        )}
      </div>
      {long ? (
        <textarea
          value={value ?? def}
          onChange={(e) => onChange(e.target.value)}
          rows={2}
          className={`w-full px-2.5 py-1.5 rounded bg-neutral-900 border text-sm text-neutral-100 focus:outline-none focus:border-neutral-600 resize-y ${
            isCustom ? "border-emerald-800/60" : "border-neutral-800"
          }`}
        />
      ) : (
        <input
          value={value ?? def}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full px-2.5 py-1.5 rounded bg-neutral-900 border text-sm text-neutral-100 focus:outline-none focus:border-neutral-600 ${
            isCustom ? "border-emerald-800/60" : "border-neutral-800"
          }`}
        />
      )}
    </div>
  );
}

function StringListEditor({
  locale,
  label,
  defaults,
  override,
  onChange,
  onReset,
}: {
  locale: "pt" | "en";
  label: string;
  defaults: string[];
  override: string[] | undefined;
  onChange: (v: string[]) => void;
  onReset: () => void;
}) {
  const value = override ?? defaults;
  const isCustom = override != null;
  const update = (i: number, v: string) => {
    const next = [...value];
    next[i] = v;
    onChange(next);
  };
  const remove = (i: number) => {
    const next = value.filter((_, j) => j !== i);
    onChange(next);
  };
  const add = () => onChange([...value, ""]);

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-[10px] uppercase tracking-widest text-neutral-500">{label}</span>
        <div className="flex items-center gap-2">
          <button onClick={add} className="text-[10px] text-neutral-400 hover:text-neutral-100 flex items-center gap-1">
            <Plus className="w-3 h-3" /> parágrafo
          </button>
          {isCustom && (
            <button onClick={onReset} className="text-[10px] text-neutral-500 hover:text-neutral-200 flex items-center gap-1">
              <RotateCcw className="w-3 h-3" /> padrão
            </button>
          )}
        </div>
      </div>
      <div className="space-y-1.5">
        {value.map((line, i) => (
          <div key={i} className="flex items-start gap-1.5">
            <textarea
              value={line}
              onChange={(e) => update(i, e.target.value)}
              rows={2}
              className="flex-1 px-2.5 py-1.5 rounded bg-neutral-900 border border-neutral-800 text-sm text-neutral-100 focus:outline-none focus:border-neutral-600 resize-y"
            />
            <button
              onClick={() => remove(i)}
              className="mt-1 p-1 text-neutral-500 hover:text-red-400"
              aria-label="Remover"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

interface Link {
  id: string;
  label: string;
  value: string;
  url?: string;
  helper?: string;
  hidden?: boolean;
}

function ContactLinksEditor({
  path,
  pt,
  en,
  onChange,
  onReset,
}: {
  path: string[];
  pt: unknown;
  en: unknown;
  onChange: (locale: "pt" | "en", path: string[], value: any) => void;
  onReset: (locale: "pt" | "en", path: string[]) => void;
}) {
  const ptLinks = (Array.isArray(pt) ? pt : []) as Link[];
  const enLinks = (Array.isArray(en) ? en : []) as Link[];
  const rows = Math.max(ptLinks.length, enLinks.length);

  const update = (locale: "pt" | "en", i: number, patch: Partial<Link>) => {
    const list = (locale === "pt" ? ptLinks : enLinks).slice();
    const existing = list[i] ?? { id: crypto.randomUUID(), label: "", value: "" };
    list[i] = { ...existing, ...patch };
    onChange(locale, path, list);
  };
  const remove = (i: number) => {
    onChange("pt", path, ptLinks.filter((_, j) => j !== i));
    onChange("en", path, enLinks.filter((_, j) => j !== i));
  };
  const add = () => {
    const id = crypto.randomUUID();
    onChange("pt", path, [...ptLinks, { id, label: "", value: "" }]);
    onChange("en", path, [...enLinks, { id, label: "", value: "" }]);
  };

  return (
    <div className="rounded-md border border-neutral-900 bg-neutral-950 p-3 space-y-3">
      <div className="flex items-center justify-between">
        <div className="text-[10px] text-neutral-500 font-mono">{path.join(".")}</div>
        <div className="flex items-center gap-2">
          <button onClick={add} className="text-[11px] text-neutral-300 hover:text-white flex items-center gap-1">
            <Plus className="w-3 h-3" /> link
          </button>
          <button
            onClick={() => { onReset("pt", path); onReset("en", path); }}
            className="text-[10px] text-neutral-500 hover:text-neutral-200 flex items-center gap-1"
          >
            <RotateCcw className="w-3 h-3" /> padrão
          </button>
        </div>
      </div>
      {rows === 0 && (
        <div className="text-xs text-neutral-500 py-3 text-center">
          Nenhum link. Use “+ link” para adicionar contatos exibidos no cabeçalho do formulário.
        </div>
      )}
      {Array.from({ length: rows }).map((_, i) => {
        const p = ptLinks[i] ?? { id: `new-${i}`, label: "", value: "" };
        const e = enLinks[i] ?? { id: p.id, label: "", value: "" };
        return (
          <div key={p.id ?? i} className="rounded border border-neutral-900 bg-neutral-925 p-2.5 space-y-2">
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <input
                value={p.label}
                onChange={(ev) => update("pt", i, { label: ev.target.value })}
                placeholder="Label PT (ex.: E-mail)"
                className="px-2 py-1 rounded bg-neutral-900 border border-neutral-800 text-neutral-100"
              />
              <input
                value={e.label}
                onChange={(ev) => update("en", i, { label: ev.target.value })}
                placeholder="Label EN (e.g. Email)"
                className="px-2 py-1 rounded bg-neutral-900 border border-neutral-800 text-neutral-100"
              />
              <input
                value={p.value}
                onChange={(ev) => update("pt", i, { value: ev.target.value })}
                placeholder="Valor PT"
                className="px-2 py-1 rounded bg-neutral-900 border border-neutral-800 text-neutral-100"
              />
              <input
                value={e.value}
                onChange={(ev) => update("en", i, { value: ev.target.value })}
                placeholder="Valor EN"
                className="px-2 py-1 rounded bg-neutral-900 border border-neutral-800 text-neutral-100"
              />
            </div>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <input
                value={p.url ?? ""}
                onChange={(ev) => {
                  update("pt", i, { url: ev.target.value });
                  update("en", i, { url: ev.target.value });
                }}
                placeholder="URL (opcional, aplicada a ambos)"
                className="col-span-2 px-2 py-1 rounded bg-neutral-900 border border-neutral-800 text-neutral-100"
              />
            </div>
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-[11px] text-neutral-400">
                <input
                  type="checkbox"
                  checked={p.hidden ?? false}
                  onChange={(ev) => {
                    update("pt", i, { hidden: ev.target.checked });
                    update("en", i, { hidden: ev.target.checked });
                  }}
                />
                Ocultar
              </label>
              <button
                onClick={() => remove(i)}
                className="text-[11px] text-neutral-500 hover:text-red-400 flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" /> remover
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
