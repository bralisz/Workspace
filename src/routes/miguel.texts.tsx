import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AdminShell } from "@/features/admin/components/AdminShell";
import { adminApi } from "@/features/admin/api";
import { PT_DEFAULTS } from "@/lib/i18n";
import { toast } from "sonner";
import { Search, RotateCcw, Save } from "lucide-react";

export const Route = createFileRoute("/miguel/texts")({
  component: TextsAdmin,
});

type Dict = Record<string, string>;

function groupOf(key: string) {
  return key.split(".")[0];
}

function TextsAdmin() {
  const [overrides, setOverrides] = useState<Dict>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [q, setQ] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const val = await adminApi.getSetting<Dict>("i18n_overrides");
        setOverrides(val && typeof val === "object" ? val : {});
      } catch (e: any) {
        toast.error(e?.message ?? "Erro ao carregar textos.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const groups = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const key of Object.keys(PT_DEFAULTS)) {
      const g = groupOf(key);
      if (!map.has(g)) map.set(g, []);
      map.get(g)!.push(key);
    }
    return Array.from(map.entries());
  }, []);

  const query = q.trim().toLowerCase();
  const matches = (key: string) => {
    if (!query) return true;
    const def = PT_DEFAULTS[key] || "";
    const cur = overrides[key] || "";
    return (
      key.toLowerCase().includes(query) ||
      def.toLowerCase().includes(query) ||
      cur.toLowerCase().includes(query)
    );
  };

  const changedCount = Object.entries(overrides).filter(
    ([k, v]) => v && v.trim() !== "" && v !== PT_DEFAULTS[k],
  ).length;

  const save = async () => {
    setSaving(true);
    try {
      // Prune empty / equal-to-default entries so the payload stays tidy.
      const cleaned: Dict = {};
      for (const [k, v] of Object.entries(overrides)) {
        if (!v) continue;
        const val = v.trim();
        if (!val) continue;
        if (val === PT_DEFAULTS[k]) continue;
        cleaned[k] = v;
      }
      await adminApi.setSetting("i18n_overrides", cleaned);
      setOverrides(cleaned);
      toast.success(`Textos salvos (${Object.keys(cleaned).length} personalizados).`);
    } catch (e: any) {
      toast.error(e?.message ?? "Erro ao salvar.");
    } finally {
      setSaving(false);
    }
  };

  const resetKey = (k: string) => {
    setOverrides((prev) => {
      const next = { ...prev };
      delete next[k];
      return next;
    });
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
      <div className="max-w-4xl space-y-6">
        <div className="rounded-lg border border-neutral-900 bg-neutral-925 p-4">
          <p className="text-xs text-neutral-400 leading-relaxed">
            Edite qualquer texto exibido no site em português. Deixe vazio para usar o valor padrão.
            Inclui títulos de janelas como <code className="text-neutral-300">projetos.exe</code>,
            <code className="text-neutral-300"> curriculo.exe</code>, menus e labels.
            A tradução em inglês (toggle de idioma) permanece estática no código.
          </p>
          {changedCount > 0 && (
            <p className="text-[11px] text-emerald-400 mt-2">
              {changedCount} texto{changedCount === 1 ? "" : "s"} personalizado{changedCount === 1 ? "" : "s"}.
            </p>
          )}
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
          <div className="space-y-8">
            {groups.map(([group, keys]) => {
              const visible = keys.filter(matches);
              if (visible.length === 0) return null;
              return (
                <section key={group}>
                  <h2 className="text-[11px] uppercase tracking-widest text-neutral-500 font-medium mb-3">
                    {group}
                  </h2>
                  <div className="space-y-3">
                    {visible.map((key) => {
                      const def = PT_DEFAULTS[key];
                      const cur = overrides[key] ?? "";
                      const isCustom = cur.trim() !== "" && cur !== def;
                      return (
                        <div
                          key={key}
                          className="rounded-md border border-neutral-900 bg-neutral-950 p-3"
                        >
                          <div className="flex items-start justify-between gap-3 mb-1.5">
                            <code className="text-[10px] text-neutral-500">{key}</code>
                            {isCustom && (
                              <button
                                onClick={() => resetKey(key)}
                                className="text-[10px] text-neutral-500 hover:text-neutral-200 flex items-center gap-1"
                              >
                                <RotateCcw className="w-3 h-3" /> padrão
                              </button>
                            )}
                          </div>
                          <div className="text-[11px] text-neutral-600 mb-1.5 italic truncate">
                            padrão: {def}
                          </div>
                          {def.length > 60 ? (
                            <textarea
                              value={cur || def}
                              onChange={(e) =>
                                setOverrides((p) => ({ ...p, [key]: e.target.value }))
                              }
                              rows={2}
                              className={`w-full px-2.5 py-1.5 rounded bg-neutral-900 border text-sm text-neutral-100 focus:outline-none focus:border-neutral-600 resize-y ${
                                isCustom ? "border-emerald-800/60" : "border-neutral-800"
                              }`}
                            />
                          ) : (
                            <input
                              value={cur || def}
                              onChange={(e) =>
                                setOverrides((p) => ({ ...p, [key]: e.target.value }))
                              }
                              className={`w-full px-2.5 py-1.5 rounded bg-neutral-900 border text-sm text-neutral-100 focus:outline-none focus:border-neutral-600 ${
                                isCustom ? "border-emerald-800/60" : "border-neutral-800"
                              }`}
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </AdminShell>
  );
}
