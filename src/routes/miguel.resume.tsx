import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AdminShell } from "@/features/admin/components/AdminShell";
import { adminApi } from "@/features/admin/api";
import { useUploadFile } from "@/features/admin/hooks";
import { Upload as UploadIcon, Save, X, FileText, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/miguel/resume")({
  component: ResumeAdminPage,
});

export interface ResumeConfig {
  file_url: string | null;
  preview_url: string | null;
  label: string | null;
}

const EMPTY: ResumeConfig = { file_url: null, preview_url: null, label: null };

function ResumeAdminPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "resume"],
    queryFn: () => adminApi.getSetting<ResumeConfig>("resume"),
  });
  const [form, setForm] = useState<ResumeConfig>(EMPTY);
  const upload = useUploadFile();

  useEffect(() => {
    if (data) setForm({ ...EMPTY, ...data });
  }, [data]);

  const save = useMutation({
    mutationFn: (value: ResumeConfig) => adminApi.setSetting("resume", value),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "resume"] });
      qc.invalidateQueries({ queryKey: ["public", "resume"] });
      toast.success("Currículo atualizado.");
    },
    onError: (e: any) => toast.error(e?.message ?? "Erro ao salvar."),
  });

  const set = <K extends keyof ResumeConfig>(k: K, v: ResumeConfig[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  async function uploadFile(file: File) {
    const u = await upload.mutateAsync(file);
    set("file_url", u.url);
  }
  async function uploadPreview(file: File) {
    const u = await upload.mutateAsync(file);
    set("preview_url", u.url);
  }

  return (
    <AdminShell
      title="Currículo"
      actions={
        <button
          onClick={() => save.mutate(form)}
          disabled={save.isPending}
          className="rounded-md bg-white text-neutral-900 px-3 py-1.5 text-sm font-medium flex items-center gap-2"
        >
          <Save className="w-3.5 h-3.5" /> {save.isPending ? "Salvando..." : "Salvar"}
        </button>
      }
    >
      {isLoading ? (
        <div className="text-sm text-neutral-500">Carregando...</div>
      ) : (
        <div className="max-w-3xl space-y-4">
          <div className="rounded-xl border border-neutral-900 bg-neutral-900/40 p-5">
            <div className="text-xs text-neutral-500">
              Este currículo só aparece no formulário de contato quando o visitante
              seleciona a opção <span className="text-neutral-200">Me contratar</span>.
            </div>
          </div>

          <div className="rounded-xl border border-neutral-900 bg-neutral-900/40 p-5 space-y-3">
            <div className="text-sm font-medium flex items-center gap-2">
              <FileText className="w-4 h-4" /> Arquivo do currículo (download)
            </div>
            {form.file_url ? (
              <div className="flex items-center gap-3 rounded-md border border-neutral-800 bg-neutral-950 px-3 py-2 text-xs">
                <FileText className="w-4 h-4 text-neutral-500" />
                <a href={form.file_url} target="_blank" rel="noreferrer"
                  className="flex-1 truncate text-blue-400 hover:underline">
                  {form.file_url.split("/").pop() ?? form.file_url}
                </a>
                <button onClick={() => set("file_url", null)}
                  className="text-neutral-500 hover:text-red-400"><X className="w-4 h-4" /></button>
              </div>
            ) : (
              <div className="text-xs text-neutral-600">Nenhum arquivo enviado.</div>
            )}
            <label className="inline-flex items-center gap-2 rounded-md border border-neutral-800 px-3 py-1.5 text-xs cursor-pointer hover:bg-neutral-900 w-fit">
              <UploadIcon className="w-3.5 h-3.5" />
              {upload.isPending ? "Enviando..." : form.file_url ? "Substituir arquivo" : "Enviar arquivo"}
              <input
                type="file"
                accept=".pdf,application/pdf,.doc,.docx,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                hidden
                onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadFile(f); e.currentTarget.value = ""; }}
              />
            </label>
          </div>

          <div className="rounded-xl border border-neutral-900 bg-neutral-900/40 p-5 space-y-3">
            <div className="text-sm font-medium flex items-center gap-2">
              <ImageIcon className="w-4 h-4" /> Preview visual (imagem)
            </div>
            {form.preview_url ? (
              <div className="relative rounded-md overflow-hidden border border-neutral-800 bg-neutral-950">
                <img src={form.preview_url} alt="" className="w-full max-h-80 object-contain" />
                <button
                  onClick={() => set("preview_url", null)}
                  className="absolute top-2 right-2 p-1 rounded-md bg-black/60 text-white/80 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="h-40 rounded-md border border-dashed border-neutral-800 flex items-center justify-center text-xs text-neutral-600">
                Nenhuma prévia enviada
              </div>
            )}
            <div className="flex items-center gap-2 flex-wrap">
              <label className="inline-flex items-center gap-2 rounded-md border border-neutral-800 px-3 py-1.5 text-xs cursor-pointer hover:bg-neutral-900">
                <UploadIcon className="w-3.5 h-3.5" />
                {upload.isPending ? "Enviando..." : form.preview_url ? "Substituir prévia" : "Enviar prévia"}
                <input
                  type="file" accept="image/*" hidden
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) uploadPreview(f); e.currentTarget.value = ""; }}
                />
              </label>
              <input
                value={form.preview_url ?? ""}
                onChange={(e) => set("preview_url", e.target.value || null)}
                placeholder="ou cole uma URL"
                className="flex-1 min-w-[200px] bg-neutral-950 border border-neutral-800 rounded-md px-3 py-1.5 text-xs"
              />
            </div>
          </div>

          <div className="rounded-xl border border-neutral-900 bg-neutral-900/40 p-5 space-y-3">
            <div className="text-sm font-medium">Rótulo (opcional)</div>
            <input
              value={form.label ?? ""}
              onChange={(e) => set("label", e.target.value || null)}
              placeholder="Ex: Miguel Bralis — Currículo 2026"
              className="w-full rounded-md bg-neutral-950 border border-neutral-800 px-3 py-2 text-sm"
            />
          </div>
        </div>
      )}
    </AdminShell>
  );
}
