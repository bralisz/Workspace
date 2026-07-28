import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AdminShell } from "@/features/admin/components/AdminShell";
import { useUploadFile } from "@/features/admin/hooks";
import {
  useSitesAdmin,
  useUpsertSite,
  useDeleteSite,
  useReorderSites,
} from "@/features/sites/hooks";
import type { Site } from "@/features/sites/types";
import {
  Plus,
  GripVertical,
  Pencil,
  Trash2,
  X,
  Upload as UploadIcon,
  Search,
  Eye,
  EyeOff,
  ExternalLink,
} from "lucide-react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  arrayMove,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export const Route = createFileRoute("/miguel/sites")({
  component: SitesAdminPage,
});

const EMPTY: Partial<Site> = {
  name: "",
  url: "",
  icon_url: "",
  cover_url: "",
  description: "",
  is_active: true,
};

function SitesAdminPage() {
  const query = useSitesAdmin();
  const upsert = useUpsertSite();
  const del = useDeleteSite();
  const reorder = useReorderSites();

  const [editorOpen, setEditorOpen] = useState(false);
  const [current, setCurrent] = useState<Partial<Site> | null>(null);
  const [search, setSearch] = useState("");

  const all = query.data ?? [];
  const items = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return all;
    return all.filter((s) => s.name.toLowerCase().includes(q));
  }, [all, search]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  function onDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    if (search.trim()) return; // reordering only meaningful on the full list
    const oldIndex = all.findIndex((p) => p.id === active.id);
    const newIndex = all.findIndex((p) => p.id === over.id);
    const next = arrayMove(all, oldIndex, newIndex);
    reorder.mutate(next.map((p) => p.id));
  }

  return (
    <AdminShell
      title="Sites"
      actions={
        <button
          onClick={() => {
            setCurrent({ ...EMPTY });
            setEditorOpen(true);
          }}
          className="rounded-md bg-white text-neutral-900 px-3 py-1.5 text-sm font-medium flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Novo site
        </button>
      }
    >
      <div className="mb-4 relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Pesquisar por nome…"
          className="w-full rounded-md bg-neutral-900 border border-neutral-800 pl-9 pr-3 py-2 text-sm"
        />
      </div>

      <div className="rounded-xl border border-neutral-900 bg-neutral-900/40 overflow-hidden">
        <div className="grid grid-cols-[32px_56px_1fr_1fr_100px_110px] gap-4 px-4 py-2.5 text-[10px] uppercase tracking-wider text-neutral-500 border-b border-neutral-900">
          <div></div>
          <div>Capa</div>
          <div>Nome</div>
          <div>URL</div>
          <div>Status</div>
          <div className="text-right">Ações</div>
        </div>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
            {items.map((s) => (
              <SiteRow
                key={s.id}
                site={s}
                onEdit={() => {
                  setCurrent(s);
                  setEditorOpen(true);
                }}
                onToggle={() =>
                  upsert.mutate({ id: s.id, name: s.name, url: s.url, is_active: !s.is_active })
                }
                onDelete={() => {
                  if (confirm(`Excluir "${s.name}"?`)) del.mutate(s.id);
                }}
              />
            ))}
            {items.length === 0 && (
              <div className="px-4 py-10 text-center text-sm text-neutral-500">
                {search ? "Nenhum site encontrado." : "Nenhum site cadastrado."}
              </div>
            )}
          </SortableContext>
        </DndContext>
      </div>

      {editorOpen && current && (
        <SiteEditor
          initial={current}
          onClose={() => setEditorOpen(false)}
          onSave={(data) =>
            upsert.mutate(data as any, { onSuccess: () => setEditorOpen(false) })
          }
        />
      )}
    </AdminShell>
  );
}

function SiteRow({
  site,
  onEdit,
  onToggle,
  onDelete,
}: {
  site: Site;
  onEdit: () => void;
  onToggle: () => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: site.id,
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };
  return (
    <div
      ref={setNodeRef}
      style={style}
      className="grid grid-cols-[32px_56px_1fr_1fr_100px_110px] gap-4 items-center px-4 py-3 border-b border-neutral-900 last:border-b-0 text-sm"
    >
      <button
        {...attributes}
        {...listeners}
        className="p-1 text-neutral-600 cursor-grab active:cursor-grabbing"
      >
        <GripVertical className="w-4 h-4" />
      </button>
      <div className="w-10 h-14 rounded overflow-hidden bg-neutral-800/60 border border-neutral-800">
        {site.cover_url ? (
          <img src={site.cover_url} className="w-full h-full object-cover" alt="" />
        ) : null}
      </div>
      <div className="flex items-center gap-2 min-w-0">
        {site.icon_url && (
          <img src={site.icon_url} className="w-6 h-6 rounded-full object-cover shrink-0" alt="" />
        )}
        <div className="truncate">{site.name}</div>
      </div>
      <a
        href={site.url}
        target="_blank"
        rel="noreferrer"
        className="text-neutral-400 truncate hover:text-neutral-100 flex items-center gap-1"
      >
        <span className="truncate">{site.url}</span>
        <ExternalLink className="w-3 h-3 shrink-0 opacity-60" />
      </a>
      <div>
        <button
          onClick={onToggle}
          className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded ${
            site.is_active
              ? "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
              : "bg-neutral-800 text-neutral-400 hover:bg-neutral-700"
          }`}
        >
          {site.is_active ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
          {site.is_active ? "Publicado" : "Oculto"}
        </button>
      </div>
      <div className="flex items-center justify-end gap-1">
        <button
          onClick={onEdit}
          className="p-1.5 text-neutral-500 hover:text-neutral-200"
          title="Editar"
        >
          <Pencil className="w-4 h-4" />
        </button>
        <button
          onClick={onDelete}
          className="p-1.5 text-neutral-500 hover:text-red-400"
          title="Excluir"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

function SiteEditor({
  initial,
  onClose,
  onSave,
}: {
  initial: Partial<Site>;
  onClose: () => void;
  onSave: (data: Partial<Site> & { name: string; url: string }) => void;
}) {
  const [form, setForm] = useState<Partial<Site>>(initial);
  const upload = useUploadFile();
  const isEditing = !!initial.id;

  const set = (k: keyof Site, v: any) => setForm((f) => ({ ...f, [k]: v }));

  async function handleUpload(field: "icon_url" | "cover_url", file: File) {
    const u = await upload.mutateAsync(file);
    set(field, u.url);
  }

  const canSave = !!form.name?.trim() && !!form.url?.trim();

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 flex items-start justify-center overflow-auto p-6"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-neutral-950 border border-neutral-800 rounded-xl my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-900">
          <h2 className="text-base font-medium">{isEditing ? "Editar site" : "Novo site"}</h2>
          <button onClick={onClose} className="p-1 text-neutral-500 hover:text-neutral-200">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <Field label="Nome do site" required>
            <input
              value={form.name ?? ""}
              onChange={(e) => set("name", e.target.value)}
              placeholder="Your Movie Profile"
              className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm"
            />
          </Field>

          <Field label="URL do site" required>
            <input
              value={form.url ?? ""}
              onChange={(e) => set("url", e.target.value)}
              placeholder="https://..."
              className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm"
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <ImageField
              label="Ícone (logo)"
              value={form.icon_url ?? ""}
              onChange={(v) => set("icon_url", v)}
              onUpload={(f) => handleUpload("icon_url", f)}
              uploading={upload.isPending}
              aspect="square"
            />
            <ImageField
              label="Capa vertical (poster)"
              value={form.cover_url ?? ""}
              onChange={(v) => set("cover_url", v)}
              onUpload={(f) => handleUpload("cover_url", f)}
              uploading={upload.isPending}
              aspect="poster"
            />
          </div>

          <Field label="Descrição curta (opcional)">
            <textarea
              value={form.description ?? ""}
              onChange={(e) => set("description", e.target.value)}
              rows={2}
              className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm resize-none"
            />
          </Field>

          <label className="flex items-center gap-2 text-sm text-neutral-300">
            <input
              type="checkbox"
              checked={form.is_active ?? true}
              onChange={(e) => set("is_active", e.target.checked)}
            />
            Publicado (visível no site)
          </label>
        </div>
        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-neutral-900">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm text-neutral-400 hover:text-neutral-100"
          >
            Cancelar
          </button>
          <button
            disabled={!canSave}
            onClick={() => canSave && onSave(form as any)}
            className="rounded-md bg-white text-neutral-900 px-4 py-2 text-sm font-medium disabled:opacity-50"
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children, required }: any) {
  return (
    <label className="block">
      <span className="text-xs text-neutral-400 block mb-1.5">
        {label}
        {required && <span className="text-red-400"> *</span>}
      </span>
      {children}
    </label>
  );
}

function ImageField({
  label,
  value,
  onChange,
  onUpload,
  uploading,
  aspect,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  onUpload: (f: File) => void;
  uploading: boolean;
  aspect: "square" | "poster";
}) {
  const preview = value ? (
    <div
      className={`w-full overflow-hidden rounded border border-neutral-800 bg-neutral-900 ${
        aspect === "square" ? "aspect-square" : ""
      }`}
      style={aspect === "poster" ? { aspectRatio: "3 / 4" } : undefined}
    >
      <img src={value} alt="" className="w-full h-full object-cover" />
    </div>
  ) : null;

  return (
    <Field label={label}>
      <div className="space-y-2">
        {preview}
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="URL da imagem"
          className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm"
        />
        <label className="flex items-center gap-2 text-xs text-neutral-400 cursor-pointer hover:text-neutral-100">
          <UploadIcon className="w-3.5 h-3.5" />
          {uploading ? "Enviando..." : "Enviar arquivo"}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onUpload(f);
            }}
          />
        </label>
      </div>
    </Field>
  );
}
