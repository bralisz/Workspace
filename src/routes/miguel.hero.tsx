import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AdminShell } from "@/features/admin/components/AdminShell";
import { adminApi } from "@/features/admin/api";
import { toast } from "sonner";
import { Save, RotateCcw } from "lucide-react";

export const Route = createFileRoute("/miguel/hero")({
  component: HeroAdmin,
});

interface HeroTitleStyle {
  text?: string;
  size?: number;
  family?: string;
  weight?: number;
  letterSpacing?: number;
}

const FAMILIES = [
  { label: "Inter / SF", value: "'Inter Display','Inter','SF Pro Display',system-ui,sans-serif" },
  { label: "Space Grotesk", value: "'Space Grotesk','Helvetica Neue',sans-serif" },
  { label: "Playfair Display (Serif)", value: "'Playfair Display','Georgia',serif" },
  { label: "DM Serif Display", value: "'DM Serif Display','Georgia',serif" },
  { label: "Bebas Neue (Condensed)", value: "'Bebas Neue','Impact',sans-serif" },
  { label: "JetBrains Mono", value: "'JetBrains Mono','IBM Plex Mono',monospace" },
];

const DEFAULTS: Required<HeroTitleStyle> = {
  text: "Miguel Rodrigues",
  size: 11,
  family: FAMILIES[0].value,
  weight: 500,
  letterSpacing: -0.055,
};

function HeroAdmin() {
  const [form, setForm] = useState<Required<HeroTitleStyle>>(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const val = await adminApi.getSetting<HeroTitleStyle>("hero_title_style");
        if (val && typeof val === "object") {
          setForm({ ...DEFAULTS, ...val });
        }
      } catch (e: any) {
        toast.error(e?.message ?? "Erro ao carregar.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      await adminApi.setSetting("hero_title_style", form);
      toast.success("Título salvo.");
    } catch (e: any) {
      toast.error(e?.message ?? "Erro ao salvar.");
    } finally {
      setSaving(false);
    }
  };

  const reset = () => setForm(DEFAULTS);

  return (
    <AdminShell
      title="Título principal"
      actions={
        <>
          <button
            onClick={reset}
            className="text-xs px-3 py-1.5 rounded-md border border-neutral-800 text-neutral-400 hover:text-neutral-100 hover:bg-neutral-900 flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Padrão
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
      {loading ? (
        <div className="text-sm text-neutral-500">Carregando…</div>
      ) : (
        <div className="max-w-3xl space-y-6">
          <div className="rounded-lg border border-neutral-900 bg-neutral-950 p-6">
            <label className="block text-xs text-neutral-400 mb-1.5">Texto do título</label>
            <input
              value={form.text}
              onChange={(e) => setForm({ ...form, text: e.target.value })}
              className="w-full px-3 py-2 rounded bg-neutral-900 border border-neutral-800 text-neutral-100 text-sm"
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
              <div>
                <label className="block text-xs text-neutral-400 mb-1.5">Fonte</label>
                <select
                  value={form.family}
                  onChange={(e) => setForm({ ...form, family: e.target.value })}
                  className="w-full px-3 py-2 rounded bg-neutral-900 border border-neutral-800 text-neutral-100 text-sm"
                >
                  {FAMILIES.map((f) => (
                    <option key={f.value} value={f.value}>{f.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-neutral-400 mb-1.5">
                  Peso: <span className="text-neutral-200">{form.weight}</span>
                </label>
                <input
                  type="range" min={100} max={900} step={100}
                  value={form.weight}
                  onChange={(e) => setForm({ ...form, weight: Number(e.target.value) })}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-400 mb-1.5">
                  Tamanho: <span className="text-neutral-200">{form.size}vw</span>
                </label>
                <input
                  type="range" min={4} max={20} step={0.5}
                  value={form.size}
                  onChange={(e) => setForm({ ...form, size: Number(e.target.value) })}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-xs text-neutral-400 mb-1.5">
                  Espaçamento: <span className="text-neutral-200">{form.letterSpacing.toFixed(3)}em</span>
                </label>
                <input
                  type="range" min={-0.1} max={0.1} step={0.005}
                  value={form.letterSpacing}
                  onChange={(e) => setForm({ ...form, letterSpacing: Number(e.target.value) })}
                  className="w-full"
                />
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="rounded-lg border border-neutral-900 bg-black p-8 overflow-hidden">
            <div className="text-[10px] uppercase tracking-widest text-neutral-500 mb-4">Prévia</div>
            <div
              className="text-white/95"
              style={{
                fontFamily: form.family,
                fontWeight: form.weight,
                fontSize: `clamp(2.5rem, ${form.size}vw, 12rem)`,
                letterSpacing: `${form.letterSpacing}em`,
                lineHeight: 0.9,
              }}
            >
              {form.text || "Miguel Rodrigues"}
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
