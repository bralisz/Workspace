import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AdminShell } from "@/features/admin/components/AdminShell";
import {
  useSocialAdmin, useUpsertSocial, useDeleteSocial, useDuplicateSocial, useReorderSocials,
  useUploadFile,
} from "@/features/admin/hooks";
import type { SocialProfile } from "@/features/admin/types";
import { Plus, GripVertical, Pencil, Trash2, Copy, X, Upload as UploadIcon, Users } from "lucide-react";
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors, type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, useSortable, arrayMove, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export const Route = createFileRoute("/miguel/social")({
  component: SocialAdminPage,
});

const EMPTY: Partial<SocialProfile> = {
  platform: "",
  username: "",
  bio: "",
  banner_url: "",
  icon_url: "",
  button_label: "",
  external_url: "",
  color: "#6EA8FF",
  is_active: true,
};

function SocialAdminPage() {
  const query = useSocialAdmin();
  const upsert = useUpsertSocial();
  const del = useDeleteSocial();
  const dup = useDuplicateSocial();
  const reorder = useReorderSocials();

  const [editorOpen, setEditorOpen] = useState(false);
  const [current, setCurrent] = useState<Partial<SocialProfile> | null>(null);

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
      title="Redes Sociais"
      actions={
        <button
          onClick={() => { setCurrent({ ...EMPTY }); setEditorOpen(true); }}
          className="rounded-md bg-white text-neutral-900 px-3 py-1.5 text-sm font-medium flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Nova rede social
        </button>
      }
    >
      <div className="rounded-xl border border-neutral-900 bg-neutral-900/40 overflow-hidden">
        <div className="grid grid-cols-[32px_48px_1fr_1fr_80px_140px] gap-4 px-4 py-2.5 text-[10px] uppercase tracking-wider text-neutral-500 border-b border-neutral-900">
          <div></div><div></div><div>Plataforma</div><div>Usuário</div><div>Ativa</div><div className="text-right">Ações</div>
        </div>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
            {items.map((s) => (
              <SocialRow
                key={s.id}
                social={s}
                onEdit={() => { setCurrent(s); setEditorOpen(true); }}
                onDuplicate={() => dup.mutate(s.id)}
                onDelete={() => { if (confirm(`Excluir "${s.platform}"?`)) del.mutate(s.id); }}
              />
            ))}
            {items.length === 0 && (
              <div className="px-4 py-10 text-center text-sm text-neutral-500">
                Nenhuma rede social cadastrada. Adicione a primeira para aparecer na página Perfil.
              </div>
            )}
          </SortableContext>
        </DndContext>
      </div>

      {editorOpen && current && (
        <SocialEditor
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

function SocialRow({ social, onEdit, onDuplicate, onDelete }: {
  social: SocialProfile; onEdit: () => void; onDuplicate: () => void; onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: social.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };
  return (
    <div
      ref={setNodeRef} style={style}
      className="grid grid-cols-[32px_48px_1fr_1fr_80px_140px] gap-4 items-center px-4 py-3 border-b border-neutral-900 last:border-b-0 text-sm"
    >
      <button {...attributes} {...listeners} className="p-1 text-neutral-600 cursor-grab active:cursor-grabbing">
        <GripVertical className="w-4 h-4" />
      </button>
      <div
        className="w-9 h-9 rounded-full overflow-hidden flex items-center justify-center border"
        style={{ borderColor: social.color, background: "#111" }}
      >
        {social.icon_url
          ? <img src={social.icon_url} alt="" className="w-full h-full object-cover" />
          : <Users className="w-4 h-4 text-neutral-600" />}
      </div>
      <div className="truncate flex items-center gap-2">
        <span className="inline-block w-2 h-2 rounded-full" style={{ background: social.color }} />
        {social.platform}
      </div>
      <div className="text-neutral-400 truncate">{social.username || "—"}</div>
      <div>
        <span className={`inline-block text-[10px] px-2 py-0.5 rounded ${
          social.is_active ? "bg-emerald-500/10 text-emerald-400" : "bg-neutral-800 text-neutral-500"
        }`}>{social.is_active ? "Sim" : "Não"}</span>
      </div>
      <div className="flex items-center justify-end gap-1">
        <button onClick={onDuplicate} className="p-1.5 text-neutral-500 hover:text-neutral-200" title="Duplicar"><Copy className="w-4 h-4" /></button>
        <button onClick={onEdit} className="p-1.5 text-neutral-500 hover:text-neutral-200" title="Editar"><Pencil className="w-4 h-4" /></button>
        <button onClick={onDelete} className="p-1.5 text-neutral-500 hover:text-red-400" title="Excluir"><Trash2 className="w-4 h-4" /></button>
      </div>
    </div>
  );
}

function SocialEditor({ initial, onClose, onSave }: {
  initial: Partial<SocialProfile>;
  onClose: () => void;
  onSave: (data: Partial<SocialProfile> & { platform: string; external_url: string }) => void;
}) {
  const [form, setForm] = useState<Partial<SocialProfile>>(initial);
  const upload = useUploadFile();
  const isEditing = !!initial.id;
  const set = (k: keyof SocialProfile, v: any) => setForm((f) => ({ ...f, [k]: v }));

  async function handleUpload(field: "banner_url" | "icon_url", file: File) {
    const u = await upload.mutateAsync(file);
    set(field, u.url);
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-start justify-center overflow-auto p-6" onClick={onClose}>
      <div className="w-full max-w-2xl bg-neutral-950 border border-neutral-800 rounded-xl my-8" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-900">
          <h2 className="text-base font-medium">{isEditing ? "Editar rede social" : "Nova rede social"}</h2>
          <button onClick={onClose} className="p-1 text-neutral-500 hover:text-neutral-200"><X className="w-4 h-4" /></button>
        </div>

        {/* Preview */}
        <div className="p-6 border-b border-neutral-900">
          <div className="text-[10px] uppercase tracking-wider text-neutral-500 mb-3">Pré-visualização</div>
          <SocialPreview data={form} />
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="Plataforma" required>
              <input value={form.platform ?? ""} onChange={(e) => set("platform", e.target.value)}
                placeholder="GitHub, Steam, Discord…"
                className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm" />
            </Field>
            <Field label="Nome do usuário">
              <input value={form.username ?? ""} onChange={(e) => set("username", e.target.value)}
                placeholder="@miguel"
                className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm" />
            </Field>
          </div>

          <Field label="Bio">
            <textarea value={form.bio ?? ""} onChange={(e) => set("bio", e.target.value)}
              rows={2}
              className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm resize-y" />
          </Field>

          <FileField
            label="Banner (imagem)"
            value={form.banner_url ?? ""}
            onChange={(v) => set("banner_url", v)}
            onUpload={(f) => handleUpload("banner_url", f)}
            uploading={upload.isPending}
            accept="image/*"
            preview="banner"
          />
          <FileField
            label="Ícone da rede (imagem quadrada)"
            value={form.icon_url ?? ""}
            onChange={(v) => set("icon_url", v)}
            onUpload={(f) => handleUpload("icon_url", f)}
            uploading={upload.isPending}
            accept="image/*"
            preview="square"
          />

          <div className="grid grid-cols-2 gap-4">
            <Field label="Texto do botão">
              <input value={form.button_label ?? ""} onChange={(e) => set("button_label", e.target.value)}
                placeholder="Visitar perfil"
                className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm" />
            </Field>
            <Field label="Link do perfil" required>
              <input value={form.external_url ?? ""} onChange={(e) => set("external_url", e.target.value)}
                placeholder="https://…"
                className="w-full rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm" />
            </Field>
          </div>

          <Field label="Cor principal">
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={form.color ?? "#6EA8FF"}
                onChange={(e) => set("color", e.target.value)}
                className="w-12 h-10 rounded-md bg-neutral-900 border border-neutral-800 cursor-pointer p-0"
              />
              <input
                type="text"
                value={form.color ?? "#6EA8FF"}
                onChange={(e) => set("color", e.target.value)}
                placeholder="#RRGGBB"
                className="flex-1 rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm font-mono"
              />
            </div>
          </Field>

          <label className="flex items-center gap-2 text-sm text-neutral-300">
            <input type="checkbox" checked={form.is_active ?? true}
              onChange={(e) => set("is_active", e.target.checked)} />
            Ativa (aparece na página Perfil)
          </label>
        </div>

        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-neutral-900">
          <button onClick={onClose} className="px-4 py-2 text-sm text-neutral-400 hover:text-neutral-100">Cancelar</button>
          <button
            onClick={() => {
              if (!form.platform?.trim()) return;
              if (!form.external_url?.trim()) return;
              onSave(form as any);
            }}
            className="rounded-md bg-white text-neutral-900 px-4 py-2 text-sm font-medium">Salvar</button>
        </div>
      </div>
    </div>
  );
}

function SocialPreview({ data }: { data: Partial<SocialProfile> }) {
  const color = data.color || "#6EA8FF";
  return (
    <div
      className="w-full max-w-sm mx-auto rounded-lg overflow-hidden border"
      style={{ borderColor: "rgba(255,255,255,0.08)", background: "rgba(15,16,20,0.6)" }}
    >
      <div className="relative h-20 overflow-hidden" style={{ background: `linear-gradient(135deg, ${color}55, #101013)` }}>
        {data.banner_url && <img src={data.banner_url} alt="" className="w-full h-full object-cover" />}
        <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, transparent 40%, rgba(0,0,0,0.7))" }} />
      </div>
      <div className="px-4 pt-2 pb-4 -mt-6 flex gap-3">
        <div
          className="w-12 h-12 rounded-md shrink-0 border-2 overflow-hidden bg-neutral-900"
          style={{ borderColor: "#0a0a0a", boxShadow: `0 0 0 1px ${color}` }}
        >
          {data.icon_url && <img src={data.icon_url} alt="" className="w-full h-full object-cover" />}
        </div>
        <div className="pt-6 min-w-0">
          <div className="font-medium text-sm truncate">{data.username || "usuário"}</div>
          <div className="text-[10px] uppercase tracking-wider mt-0.5" style={{ color }}>
            {data.platform || "Plataforma"}
          </div>
        </div>
      </div>
      {data.bio && <p className="px-4 pb-3 text-xs text-neutral-400 leading-relaxed">{data.bio}</p>}
      <div className="px-4 pb-4">
        <div
          className="w-full text-center py-2 rounded-md text-xs font-medium"
          style={{ background: `${color}22`, color, border: `1px solid ${color}55` }}
        >
          {data.button_label || "Visitar perfil"}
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

function FileField({ label, value, onChange, onUpload, uploading, accept, required, preview }: {
  label: string; value: string; onChange: (v: string) => void;
  onUpload: (f: File) => void; uploading: boolean; accept?: string; required?: boolean;
  preview?: "banner" | "square";
}) {
  return (
    <Field label={label} required={required}>
      <div className="flex items-center gap-2">
        <input value={value} onChange={(e) => onChange(e.target.value)}
          placeholder="URL ou envie um arquivo"
          className="flex-1 rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-sm" />
        <label className="rounded-md bg-neutral-900 border border-neutral-800 px-3 py-2 text-xs cursor-pointer hover:bg-neutral-800 flex items-center gap-1.5">
          <UploadIcon className="w-3.5 h-3.5" /> {uploading ? "..." : "Upload"}
          <input type="file" accept={accept} hidden
            onChange={(e) => { const f = e.target.files?.[0]; if (f) onUpload(f); e.currentTarget.value = ""; }} />
        </label>
      </div>
      {value && preview === "square" && (
        <img src={value} alt="" className="mt-2 w-16 h-16 rounded-md object-cover border border-neutral-800" />
      )}
      {value && preview === "banner" && (
        <img src={value} alt="" className="mt-2 w-full h-24 rounded-md object-cover border border-neutral-800" />
      )}
    </Field>
  );
}
