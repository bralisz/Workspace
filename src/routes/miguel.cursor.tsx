import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AdminShell } from "@/features/admin/components/AdminShell";
import { useCursorConfig, useSaveCursorConfig, useUploadFile } from "@/features/admin/hooks";
import type { CursorConfig } from "@/features/admin/types";
import { Upload as UploadIcon, RotateCcw, Save, MousePointer } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/miguel/cursor")({
  component: CursorPage,
});

const ACCEPT = ".cur,application/octet-stream";

const emptyCfg: CursorConfig = {
  enabled: false,
  default_url: null,
  link_url: null,
  button_url: null,
  loading_url: null,
};

type FieldKey = "default_url" | "link_url" | "button_url" | "loading_url";

const fields: { key: FieldKey; label: string; hint: string }[] = [
  { key: "default_url", label: "Cursor padrão", hint: "Aplicado em toda a página." },
  { key: "link_url", label: "Cursor de link (hover)", hint: "Ao passar sobre <a> e links." },
  { key: "button_url", label: "Cursor de botão (hover)", hint: "Ao passar sobre botões." },
  { key: "loading_url", label: "Cursor de loading", hint: "Elementos com aria-busy ou data-cursor=loading." },
];

function CursorPage() {
  const { data, isLoading } = useCursorConfig();
  const save = useSaveCursorConfig();
  const upload = useUploadFile();
  const [cfg, setCfg] = useState<CursorConfig>(emptyCfg);

  useEffect(() => {
    if (data) setCfg({ ...emptyCfg, ...data });
  }, [data]);

  const setField = (k: keyof CursorConfig, v: any) =>
    setCfg((prev) => ({ ...prev, [k]: v }));

  const handleUpload = async (file: File, key: FieldKey) => {
    const isCur =
      file.name.toLowerCase().endsWith(".cur") ||
      file.type === "application/octet-stream" ||
      file.type === "image/x-icon";
    if (!isCur) {
      toast.error("Envie um arquivo .cur válido.");
      return;
    }
    try {
      const up = await upload.mutateAsync(file);
      setField(key, up.url);
    } catch {
      // hook already toasts
    }
  };

  const restoreDefault = () => {
    setCfg(emptyCfg);
    save.mutate(emptyCfg);
  };

  const cursorFor = (u: string | null | undefined, fallback: string) =>
    u ? `url("${u}") 0 0, ${fallback}` : fallback;

  const previewCss = cfg.enabled
    ? {
        default: cursorFor(cfg.default_url, "auto"),
        link: cursorFor(cfg.link_url || cfg.default_url, "pointer"),
        button: cursorFor(cfg.button_url || cfg.link_url || cfg.default_url, "pointer"),
        loading: cursorFor(cfg.loading_url, "wait"),
      }
    : { default: "auto", link: "pointer", button: "pointer", loading: "wait" };

  return (
    <AdminShell
      title="Cursor"
      actions={
        <>
          <button
            onClick={restoreDefault}
            className="rounded-md border border-neutral-800 px-3 py-1.5 text-sm flex items-center gap-2 hover:bg-neutral-900"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Restaurar padrão
          </button>
          <button
            onClick={() => save.mutate(cfg)}
            disabled={save.isPending}
            className="rounded-md bg-white text-neutral-900 px-3 py-1.5 text-sm font-medium flex items-center gap-2"
          >
            <Save className="w-3.5 h-3.5" /> {save.isPending ? "Salvando..." : "Salvar"}
          </button>
        </>
      }
    >
      {isLoading ? (
        <div className="text-sm text-neutral-500">Carregando...</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="rounded-xl border border-neutral-900 bg-neutral-900/40 p-5">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={cfg.enabled}
                  onChange={(e) => setField("enabled", e.target.checked)}
                  className="w-4 h-4 accent-blue-500"
                />
                <div>
                  <div className="text-sm font-medium">Cursor personalizado ativado</div>
                  <div className="text-xs text-neutral-500">Desative para restaurar o cursor padrão do navegador em todo o site.</div>
                </div>
              </label>
            </div>

            {fields.map((f) => (
              <div key={f.key} className="rounded-xl border border-neutral-900 bg-neutral-900/40 p-5">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div>
                    <div className="text-sm font-medium">{f.label}</div>
                    <div className="text-xs text-neutral-500 mt-0.5">{f.hint}</div>
                  </div>
                  {cfg[f.key] && (
                    <img
                      src={cfg[f.key] as string}
                      alt=""
                      className="w-8 h-8 object-contain bg-neutral-800 rounded border border-neutral-800 p-1"
                    />
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <label className="rounded-md border border-neutral-800 px-3 py-1.5 text-xs flex items-center gap-2 cursor-pointer hover:bg-neutral-900">
                    <UploadIcon className="w-3.5 h-3.5" />
                    {upload.isPending ? "Enviando..." : "Enviar arquivo (.cur, .png, .svg)"}
                    <input
                      type="file"
                      accept={ACCEPT}
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleUpload(file, f.key);
                        e.currentTarget.value = "";
                      }}
                    />
                  </label>
                  <div className="relative flex-1 min-w-[220px]">
                    <LinkIcon className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-neutral-500" />
                    <input
                      value={cfg[f.key] ?? ""}
                      onChange={(e) => setField(f.key, e.target.value || null)}
                      placeholder="ou cole uma URL"
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-md pl-8 pr-3 py-1.5 text-xs"
                    />
                  </div>
                  {cfg[f.key] && (
                    <button
                      onClick={() => setField(f.key, null)}
                      className="text-xs text-neutral-500 hover:text-red-400 px-2"
                    >
                      Limpar
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            <div className="rounded-xl border border-neutral-900 bg-neutral-900/40 p-5 sticky top-6">
              <div className="text-xs uppercase tracking-wider text-neutral-500 mb-3 flex items-center gap-2">
                <MousePointer className="w-3.5 h-3.5" /> Pré-visualização
              </div>
              <div
                className="rounded-lg border border-neutral-800 bg-neutral-950 p-6 space-y-3"
                style={{ cursor: previewCss.default }}
                onMouseDown={(e) => {
                  const t = e.currentTarget;
                  t.dataset.busy = "1";
                  t.style.cursor = previewCss.loading;
                }}
                onMouseUp={(e) => {
                  const t = e.currentTarget;
                  t.style.cursor = previewCss.default;
                }}
              >
                <div className="text-sm text-neutral-400">Mova o mouse dentro desta área para testar o cursor.</div>
                <a
                  href="#"
                  onClick={(e) => e.preventDefault()}
                  className="inline-block text-blue-400 underline"
                  style={{ cursor: previewCss.link }}
                >
                  Link de exemplo
                </a>
                <div>
                  <button
                    type="button"
                    onClick={() => toast.info("Botão clicado no preview.")}
                    className="rounded-md bg-white text-neutral-900 px-3 py-1.5 text-xs font-medium"
                    style={{ cursor: previewCss.button }}
                  >
                    Botão de exemplo
                  </button>
                </div>
                <div
                  className="rounded-md border border-neutral-800 px-3 py-2 text-xs text-neutral-400"
                  aria-busy="true"
                  style={{ cursor: previewCss.loading }}
                >
                  Área com estado de loading
                </div>
              </div>
              <div className="text-[11px] text-neutral-500 mt-3">
                Alterações refletem imediatamente no site após salvar.
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
