import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AdminShell } from "@/features/admin/components/AdminShell";
import {
  useMusicAdmin, useUpsertMusic, useDeleteMusic, useReorderMusic, useUploadFile,
} from "@/features/admin/hooks";
import type { MusicTrack } from "@/features/admin/types";
import { Plus, GripVertical, Pencil, Trash2, X, Upload as UploadIcon, Music2 } from "lucide-react";
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors, type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, useSortable, arrayMove, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export const Route = createFileRoute("/miguel/music")({
  component: MusicAdminPage,
});

const EMPTY: Partial<MusicTrack> = {
  title: "",
  artist: "",
  cover_url: "",
  track_url: "",
  external_link: "",
  is_active: true,
};

function MusicAdminPage() {
  const query = useMusicAdmin();
  const upsert = useUpsertMusic();
  const del = useDeleteMusic();
  const reorder = useReorderMusic();

  const [editorOpen, setEditorOpen] = useState(false);
  const [current, setCurrent] = useState<Partial<MusicTrack> | null>(null);

  const items = query.data ?? [];

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));
  function onDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex((p) => p.id === active.id);
    const newIndex = items.findIndex((p) => p.id === over.id);
    const next = arrayMove(items, oldIndex, newIndex);
    reorder.mutate(next.map((p) => p.id));
  }

  return (
    <AdminShell
      title="Música"
      actions={
        <button
          onClick={() => { setCurrent({ ...EMPTY }); setEditorOpen(true); }}
          className="rounded-md bg-white text-neutral-900 px-3 py-1.5 text-sm font-medium flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Nova música
        </button>
      }
    >
      <div className="rounded-xl border border-neutral-900 bg-neutral-900/40 overflow-hidden">
        <div className="grid grid-cols-[32px_56px_1fr_1fr_80px_120px] gap-4 px-4 py-2.5 text-[10px] uppercase tracking-wider text-neutral-500 border-b border-neutral-900">
          <div></div><div></div><div>Título</div><div>Artista</div><div>Ativo</div><div className="text-right">Ações</div>
        </div>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
            {items.map((m) => (
              <MusicRow
                key={m.id}
                track={m}
                onEdit={() => { setCurrent(m); setEditorOpen(true); }}
                onDelete={() => { if (confirm(`Excluir "${m.title}"?`)) del.mutate(m.id); }}
              />
            ))}
            {items.length === 0 && (
              <div className="px-4 py-10 text-center text-sm text-neutral-500">
                Nenhuma música cadastrada. Adicione a primeira para aparecer no player.
              </div>
            )}
          </SortableContext>
        </DndContext>
      </div>

      {editorOpen && current && (
        <MusicEditor
          initial={current}
          onClose={() => setEditorOpen(false)}
          onSave={(data) => {
            upsert.mutate(data as any, { onSuccess: () => setEditorOpen(false) });
          }}
        />
      )}
    </AdminShell>
  );
}

function MusicRow({ track, onEdit, onDelete }: {
  track: MusicTrack; onEdit: () => void; onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: track.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };
  return (
    <div
      ref={setNodeRef} style={style}
      className="grid grid-cols-[32px_56px_1fr_1fr_80px_120px] gap-4 items-center px-4 py-3 border-b border-neutral-900 last:border-b-0 text-sm"
    >
      <button {...attributes} {...listeners} className="p-1 text-neutral-600 cursor-grab active:cursor-grabbing">
        <GripVertical className="w-4 h-4" />
      </button>
      <div className="w-10 h-10 rounded overflow-hidden bg-neutral-900 flex items-center justify-center">
        {track.cover_url
          ? <img src={track.cover_url} alt="" className="w-full h-full object-cover" />
          : <Music2 className="w-4 h-4 text-neutral-600" />}
      </div>
      <div className="truncate">{track.title}</div>
      <div className="text-neutral-400 truncate">{track.artist || "—"}</div>
      <div>
        <span className={`inline-block text-[10px] px-2 py-0.5 rounded ${
          track.is_active ? "bg-emerald-500/10 text-emerald-400" : "bg-neutral-800 text-neutral-500"
        }`}>{track.is_active ? "Sim" : "Não"}</span>
      </div>
      <div className="flex items-center justify-end gap-1">
        <button onClick={onEdit} className="p-1.5 text-neutral-500 hover:text-neutral-200"><Pencil className="w-4 h-4" /></button>
        <button onClick={onDelete} className="p-1.5 text-neutral-500 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
      </div>
    </div>
  );
}

function MusicEditor({ initial, onClose, onSave }: {
  initial: Partial<MusicTrack>;
  onClose: () => void;
  onSave: (data: Partial<MusicTrack> & { title: string; track_url: string }) => void;
}) {
  const [form, setForm] = useState<Partial<MusicTrack>>(initial);
  const upload = useUploadFile();
  const isEditing = !!initial.id;
  const set = (k: keyof MusicTrack, v: any) => setForm((f) => ({ ...f, [k]: v }));

  async function handleUpload(field: "cover_url" | "track_url", file: File) {
    if (field === "track_url") {
      const isMp3 =
        file.type === "audio/mpeg" ||
        file.type === "audio/mp3" ||
        file.name.toLowerCase().endsWith(".mp3");
      if (!isMp3) {
        alert("Envie um arquivo .mp3 válido.");
        return;
      }
    }
    const u = await upload.mutateAsync(file);
    set(field, u.url);
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-start justify-center overflow-auto p-6" onClick={onClose}>
      <div className="w-full max-w-xl bg-neutral-950 border border-neutral-800 rounded-xl my-8" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-900">
          <h2 className="text-base font-medium">{isEditing ? "Editar música" : "Nova música"}</h2>
          <button onClick={onClose} className="p-1 text-neutral-500 hover:text-neutral-200"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-6 space-y-4">
          <Field label="Título" required>
            <input value={form.title ?? ""} onChange={(e) => set("title", e.target.value)}
              className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm" />
          </Field>
          <Field label="Artista">
            <input value={form.artist ?? ""} onChange={(e) => set("artist", e.target.value)}
              className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm" />
          </Field>
          <FileField
            label="Capa (imagem)"
            value={form.cover_url ?? ""}
            onChange={(v) => set("cover_url", v)}
            onUpload={(f) => handleUpload("cover_url", f)}
            uploading={upload.isPending}
            accept="image/*"
            allowUrl
          />
          <Mp3Field
            label="Áudio (.mp3)"
            required
            value={form.track_url ?? ""}
            onUpload={(f) => handleUpload("track_url", f)}
            onClear={() => set("track_url", "")}
            uploading={upload.isPending}
          />
          <Field label="Link externo (Spotify, YouTube, Bandcamp, etc.)">
            <input value={form.external_link ?? ""} onChange={(e) => set("external_link", e.target.value)}
              placeholder="https://..."
              className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm" />
          </Field>
          <label className="flex items-center gap-2 text-sm text-neutral-300">
            <input type="checkbox" checked={form.is_active ?? true}
              onChange={(e) => set("is_active", e.target.checked)} />
            Ativa (aparece no player público)
          </label>
        </div>
        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-neutral-900">
          <button onClick={onClose} className="px-4 py-2 text-sm text-neutral-400 hover:text-neutral-100">Cancelar</button>
          <button
            onClick={() => {
              if (!form.title?.trim()) return;
              if (!form.track_url?.trim()) return;
              onSave(form as any);
            }}
            className="rounded-md bg-white text-neutral-900 px-4 py-2 text-sm font-medium">Salvar</button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children, required }: any) {
  return (
    <label className="block">
      <span className="block text-xs text-neutral-400 mb-1.5">{label}{required && <span className="text-red-400"> *</span>}</span>
      {children}
    </label>
  );
}

function FileField({ label, value, onChange, onUpload, uploading, accept, required, allowUrl = true }: {
  label: string; value: string; onChange: (v: string) => void;
  onUpload: (f: File) => void; uploading: boolean; accept?: string; required?: boolean; allowUrl?: boolean;
}) {
  return (
    <Field label={label} required={required}>
      <div className="flex items-center gap-2">
        {allowUrl && (
          <input value={value} onChange={(e) => onChange(e.target.value)}
            placeholder="URL ou envie um arquivo"
            className="flex-1 rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm" />
        )}
        <label className="rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-xs cursor-pointer hover:bg-neutral-800 flex items-center gap-1.5">
          <UploadIcon className="w-3.5 h-3.5" /> {uploading ? "..." : "Upload"}
          <input type="file" accept={accept} hidden
            onChange={(e) => { const f = e.target.files?.[0]; if (f) onUpload(f); e.currentTarget.value = ""; }} />
        </label>
      </div>
      {value && accept?.startsWith("image") && (
        <img src={value} alt="" className="mt-2 w-24 h-24 rounded-md object-cover border border-neutral-800" />
      )}
    </Field>
  );
}

function Mp3Field({ label, value, onUpload, onClear, uploading, required }: {
  label: string; value: string; onUpload: (f: File) => void; onClear: () => void;
  uploading: boolean; required?: boolean;
}) {
  return (
    <Field label={label} required={required}>
      <div className="flex items-center gap-2">
        <label className="rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-xs cursor-pointer hover:bg-neutral-800 flex items-center gap-1.5">
          <UploadIcon className="w-3.5 h-3.5" /> {uploading ? "Enviando..." : value ? "Substituir MP3" : "Enviar MP3"}
          <input
            type="file"
            accept=".mp3,audio/mpeg"
            hidden
            onChange={(e) => { const f = e.target.files?.[0]; if (f) onUpload(f); e.currentTarget.value = ""; }}
          />
        </label>
        {value && (
          <button type="button" onClick={onClear} className="text-xs text-neutral-500 hover:text-red-400 px-2">
            Remover
          </button>
        )}
      </div>
      {value ? (
        <audio src={value} controls className="mt-2 w-full h-8" />
      ) : (
        <div className="mt-2 text-[11px] text-neutral-600">Somente arquivos .mp3.</div>
      )}
    </Field>
  );
}
