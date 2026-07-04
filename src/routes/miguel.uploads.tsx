import { createFileRoute } from "@tanstack/react-router";
import { AdminShell } from "@/features/admin/components/AdminShell";
import { useUploads, useUploadFile, useDeleteUpload } from "@/features/admin/hooks";
import { Upload as UploadIcon, Trash2, Copy } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/miguel/uploads")({
  component: UploadsPage,
});

function UploadsPage() {
  const q = useUploads();
  const upload = useUploadFile();
  const del = useDeleteUpload();
  const items = q.data ?? [];

  return (
    <AdminShell
      title="Uploads"
      actions={
        <label className="rounded-md bg-white text-neutral-900 px-3 py-1.5 text-sm font-medium flex items-center gap-2 cursor-pointer">
          <UploadIcon className="w-4 h-4" />
          {upload.isPending ? "Enviando..." : "Enviar arquivo"}
          <input type="file" className="hidden" accept="image/*"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) upload.mutate(f); e.currentTarget.value = ""; }} />
        </label>
      }
    >
      {items.length === 0 && (
        <div className="rounded-xl border border-dashed border-neutral-800 py-16 text-center text-sm text-neutral-500">
          Nenhum arquivo enviado.
        </div>
      )}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {items.map((f) => (
          <div key={f.path} className="group relative rounded-lg border border-neutral-900 bg-neutral-900/40 overflow-hidden">
            <img src={f.url} alt="" className="w-full aspect-square object-cover" />
            <div className="p-2 text-[10px] text-neutral-500 truncate">{f.name}</div>
            <div className="absolute top-1.5 right-1.5 flex gap-1 opacity-0 group-hover:opacity-100 transition">
              <button onClick={() => { navigator.clipboard.writeText(f.url); toast.success("URL copiada."); }}
                className="p-1.5 rounded bg-neutral-950/80 text-neutral-300 hover:text-white"><Copy className="w-3.5 h-3.5" /></button>
              <button onClick={() => { if (confirm("Excluir arquivo?")) del.mutate(f.path); }}
                className="p-1.5 rounded bg-neutral-950/80 text-neutral-300 hover:text-red-400"><Trash2 className="w-3.5 h-3.5" /></button>
            </div>
          </div>
        ))}
      </div>
    </AdminShell>
  );
}
