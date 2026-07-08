import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AdminShell } from "@/features/admin/components/AdminShell";
import {
  useProjectsAdmin, useUpsertProject, useDeleteProject, useDuplicateProject, useReorderProjects,
  useCategoriesAdmin, useUploadFile,
} from "@/features/admin/hooks";
import type { Project, RelatedLink } from "@/features/admin/types";
import { Plus, GripVertical, Pencil, Trash2, Copy, X, Upload as UploadIcon } from "lucide-react";
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors, type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, useSortable, arrayMove, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export const Route = createFileRoute("/miguel/projects")({
  component: ProjectsAdminPage,
});

const EMPTY: Partial<Project> = {
  name: "", description: "",
  name_pt: "", name_en: "", description_pt: "", description_en: "",
  banner_url: "", icon_url: "",
  start_date: "", end_date: "", status: "current", category_id: null, external_url: "",
  company: "", role: "", technologies: [], tools: [], related_links: [], notes: "",
};

function ProjectsAdminPage() {
  const query = useProjectsAdmin();
  const cats = useCategoriesAdmin();
  const upsert = useUpsertProject();
  const del = useDeleteProject();
  const dup = useDuplicateProject();
  const reorder = useReorderProjects();

  const [editorOpen, setEditorOpen] = useState(false);
  const [current, setCurrent] = useState<Partial<Project> | null>(null);

  const items = query.data ?? [];
  const categories = cats.data ?? [];
  const catMap = useMemo(() => Object.fromEntries(categories.map((c) => [c.id, c.name])), [categories]);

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
      title="Projetos"
      actions={
        <button
          onClick={() => { setCurrent({ ...EMPTY }); setEditorOpen(true); }}
          className="rounded-md bg-white text-neutral-900 px-3 py-1.5 text-sm font-medium flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Novo projeto
        </button>
      }
    >
      <div className="rounded-xl border border-neutral-900 bg-neutral-900/40 overflow-hidden">
        <div className="grid grid-cols-[32px_1fr_140px_120px_100px_140px] gap-4 px-4 py-2.5 text-[10px] uppercase tracking-wider text-neutral-500 border-b border-neutral-900">
          <div></div><div>Nome</div><div>Categoria</div><div>Status</div><div>Início</div><div className="text-right">Ações</div>
        </div>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
            {items.map((p) => (
              <ProjectRow
                key={p.id} project={p} categoryName={p.category_id ? catMap[p.category_id] : undefined}
                onEdit={() => { setCurrent(p); setEditorOpen(true); }}
                onDuplicate={() => dup.mutate(p.id)}
                onDelete={() => { if (confirm(`Excluir "${p.name}"?`)) del.mutate(p.id); }}
              />
            ))}
            {items.length === 0 && (
              <div className="px-4 py-10 text-center text-sm text-neutral-500">Nenhum projeto cadastrado.</div>
            )}
          </SortableContext>
        </DndContext>
      </div>

      {editorOpen && current && (
        <ProjectEditor
          initial={current} categories={categories}
          onClose={() => setEditorOpen(false)}
          onSave={(data) => {
            upsert.mutate(data as any, { onSuccess: () => setEditorOpen(false) });
          }}
        />
      )}
    </AdminShell>
  );
}

function ProjectRow({ project, categoryName, onEdit, onDuplicate, onDelete }: {
  project: Project; categoryName?: string; onEdit: () => void; onDuplicate: () => void; onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: project.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };
  return (
    <div ref={setNodeRef} style={style}
      className="grid grid-cols-[32px_1fr_140px_120px_100px_140px] gap-4 items-center px-4 py-3 border-b border-neutral-900 last:border-b-0 text-sm">
      <button {...attributes} {...listeners} className="p-1 text-neutral-600 cursor-grab active:cursor-grabbing">
        <GripVertical className="w-4 h-4" />
      </button>
      <div className="flex items-center gap-3 min-w-0">
        {project.icon_url && <img src={project.icon_url} className="w-8 h-8 rounded object-cover shrink-0" />}
        <div className="min-w-0">
          <div className="truncate">{project.name}</div>
          <div className="text-[10px] text-neutral-600 truncate">{project.description || "—"}</div>
        </div>
      </div>
      <div className="text-neutral-400 truncate">{categoryName ?? "—"}</div>
      <div>
        <span className={`inline-block text-[10px] px-2 py-0.5 rounded ${
          project.status === "current" ? "bg-emerald-500/10 text-emerald-400" : "bg-neutral-800 text-neutral-400"
        }`}>{project.status === "current" ? "Atual" : "Finalizado"}</span>
      </div>
      <div className="text-neutral-500 text-xs">{project.start_date ?? "—"}</div>
      <div className="flex items-center justify-end gap-1">
        <button onClick={onEdit} className="p-1.5 text-neutral-500 hover:text-neutral-200"><Pencil className="w-4 h-4" /></button>
        <button onClick={onDuplicate} className="p-1.5 text-neutral-500 hover:text-neutral-200"><Copy className="w-4 h-4" /></button>
        <button onClick={onDelete} className="p-1.5 text-neutral-500 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
      </div>
    </div>
  );
}

function ProjectEditor({ initial, categories, onClose, onSave }: {
  initial: Partial<Project>; categories: Array<{ id: string; name: string }>;
  onClose: () => void; onSave: (data: Partial<Project> & { name: string }) => void;
}) {
  const [form, setForm] = useState<Partial<Project>>(initial);
  const upload = useUploadFile();
  const isEditing = !!initial.id;

  const set = (k: keyof Project, v: any) => setForm((f) => ({ ...f, [k]: v }));

  async function handleUpload(field: "banner_url" | "icon_url", file: File) {
    const u = await upload.mutateAsync(file);
    set(field, u.url);
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-start justify-center overflow-auto p-6" onClick={onClose}>
      <div className="w-full max-w-2xl bg-neutral-950 border border-neutral-800 rounded-xl my-8" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-900">
          <h2 className="text-base font-medium">{isEditing ? "Editar projeto" : "Novo projeto"}</h2>
          <button onClick={onClose} className="p-1 text-neutral-500 hover:text-neutral-200"><X className="w-4 h-4" /></button>
        </div>
        <div className="p-6 space-y-4">
          <Field label="Nome (interno / padrão)" required>
            <input value={form.name ?? ""} onChange={(e) => set("name", e.target.value)}
              className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm" />
            <p className="text-[10px] text-neutral-500 mt-1">Usado como fallback quando falta tradução.</p>
          </Field>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Nome (PT)">
              <input value={form.name_pt ?? ""} onChange={(e) => set("name_pt", e.target.value)}
                placeholder="Deixe vazio para usar o nome padrão"
                className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm" />
            </Field>
            <Field label="Nome (EN)">
              <input value={form.name_en ?? ""} onChange={(e) => set("name_en", e.target.value)}
                placeholder="Leave blank to fall back to PT"
                className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm" />
            </Field>
          </div>

          <Field label="Descrição (interna / padrão)">
            <textarea value={form.description ?? ""} onChange={(e) => set("description", e.target.value)} rows={3}
              className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm resize-none" />
          </Field>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Descrição (PT)">
              <textarea value={form.description_pt ?? ""} onChange={(e) => set("description_pt", e.target.value)} rows={3}
                placeholder="Deixe vazio para usar a descrição padrão"
                className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm resize-none" />
            </Field>
            <Field label="Descrição (EN)">
              <textarea value={form.description_en ?? ""} onChange={(e) => set("description_en", e.target.value)} rows={3}
                placeholder="Leave blank to fall back to PT"
                className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm resize-none" />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <ImageField label="Banner" value={form.banner_url ?? ""}
              onChange={(v) => set("banner_url", v)}
              onUpload={(f) => handleUpload("banner_url", f)}
              uploading={upload.isPending} />
            <ImageField label="Ícone" value={form.icon_url ?? ""}
              onChange={(v) => set("icon_url", v)}
              onUpload={(f) => handleUpload("icon_url", f)}
              uploading={upload.isPending} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Data de início">
              <input type="date" value={form.start_date ?? ""} onChange={(e) => set("start_date", e.target.value)}
                className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm" />
            </Field>
            <Field label="Data de término">
              <input type="date" value={form.end_date ?? ""} onChange={(e) => set("end_date", e.target.value)}
                className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm" />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Status">
              <select value={form.status ?? "current"} onChange={(e) => set("status", e.target.value)}
                className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm">
                <option value="current">Atual</option>
                <option value="finished">Finalizado</option>
              </select>
            </Field>
            <Field label="Categoria">
              <select value={form.category_id ?? ""} onChange={(e) => set("category_id", e.target.value || null)}
                className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm">
                <option value="">— Nenhuma —</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Empresa">
              <input value={form.company ?? ""} onChange={(e) => set("company", e.target.value)}
                className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm" />
            </Field>
            <Field label="Cargo">
              <input value={form.role ?? ""} onChange={(e) => set("role", e.target.value)}
                className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm" />
            </Field>
          </div>

          <Field label="Tecnologias (separadas por vírgula)">
            <input
              value={(form.technologies ?? []).join(", ")}
              onChange={(e) => set("technologies", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))}
              placeholder="React, TypeScript, Node.js"
              className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm" />
          </Field>

          <Field label="Ferramentas (separadas por vírgula)">
            <input
              value={(form.tools ?? []).join(", ")}
              onChange={(e) => set("tools", e.target.value.split(",").map((s) => s.trim()).filter(Boolean))}
              placeholder="Figma, Photoshop, VS Code"
              className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm" />
          </Field>

          <Field label="Link externo (principal)">
            <input value={form.external_url ?? ""} onChange={(e) => set("external_url", e.target.value)}
              placeholder="https://..."
              className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm" />
          </Field>

          <Field label="Links relacionados">
            <LinksEditor
              value={form.related_links ?? []}
              onChange={(v) => set("related_links", v)}
            />
          </Field>

          <Field label="Observações">
            <textarea value={form.notes ?? ""} onChange={(e) => set("notes", e.target.value)} rows={2}
              className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm resize-none" />
          </Field>
        </div>
        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-neutral-900">
          <button onClick={onClose} className="px-4 py-2 text-sm text-neutral-400 hover:text-neutral-100">Cancelar</button>
          <button
            onClick={() => { if (!form.name?.trim()) return; onSave(form as any); }}
            className="rounded-md bg-white text-neutral-900 px-4 py-2 text-sm font-medium">Salvar</button>
        </div>
      </div>
    </div>
  );
}

function Field({ label, children, required }: any) {
  return (
    <label className="block">
      <span className="text-xs text-neutral-400 block mb-1.5">{label}{required && <span className="text-red-400"> *</span>}</span>
      {children}
    </label>
  );
}

function ImageField({ label, value, onChange, onUpload, uploading }: {
  label: string; value: string; onChange: (v: string) => void; onUpload: (f: File) => void; uploading: boolean;
}) {
  return (
    <Field label={label}>
      <div className="space-y-2">
        {value && <img src={value} alt="" className="w-full h-24 object-cover rounded border border-neutral-800" />}
        <input value={value} onChange={(e) => onChange(e.target.value)} placeholder="URL da imagem"
          className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm" />
        <label className="flex items-center gap-2 text-xs text-neutral-400 cursor-pointer hover:text-neutral-100">
          <UploadIcon className="w-3.5 h-3.5" />
          {uploading ? "Enviando..." : "Enviar arquivo"}
          <input type="file" accept="image/*" className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) onUpload(f); }} />
        </label>
      </div>
    </Field>
  );
}

function LinksEditor({ value, onChange }: { value: RelatedLink[]; onChange: (v: RelatedLink[]) => void }) {
  const items = value ?? [];
  const update = (i: number, patch: Partial<RelatedLink>) => {
    const next = items.map((it, idx) => (idx === i ? { ...it, ...patch } : it));
    onChange(next);
  };
  return (
    <div className="space-y-2">
      {items.map((it, i) => (
        <div key={i} className="grid grid-cols-[1fr_2fr_auto] gap-2">
          <input value={it.label} onChange={(e) => update(i, { label: e.target.value })}
            placeholder="Rótulo (GitHub, Site...)"
            className="rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm" />
          <input value={it.url} onChange={(e) => update(i, { url: e.target.value })}
            placeholder="https://..."
            className="rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm" />
          <button type="button" onClick={() => onChange(items.filter((_, idx) => idx !== i))}
            className="p-2 text-neutral-500 hover:text-red-400"><X className="w-4 h-4" /></button>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...items, { label: "", url: "" }])}
        className="text-xs text-neutral-400 hover:text-neutral-100 flex items-center gap-1">
        <Plus className="w-3.5 h-3.5" /> Adicionar link
      </button>
    </div>
  );
}
