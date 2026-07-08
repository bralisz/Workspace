import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AdminShell } from "@/features/admin/components/AdminShell";
import {
  useCategoriesAdmin, useUpsertCategory, useDeleteCategory, useReorderCategories,
} from "@/features/admin/hooks";
import type { Category } from "@/features/admin/types";
import { Plus, GripVertical, Pencil, Trash2, Check, X } from "lucide-react";
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors, type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext, useSortable, arrayMove, verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

export const Route = createFileRoute("/miguel/categories")({
  component: CategoriesPage,
});

function CategoriesPage() {
  const query = useCategoriesAdmin();
  const upsert = useUpsertCategory();
  const del = useDeleteCategory();
  const reorder = useReorderCategories();
  const [newName, setNewName] = useState("");
  const [editing, setEditing] = useState<Record<string, { name: string; name_pt: string; name_en: string }>>({});
  const items = query.data ?? [];
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  function onDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const oldIndex = items.findIndex((c) => c.id === active.id);
    const newIndex = items.findIndex((c) => c.id === over.id);
    const next = arrayMove(items, oldIndex, newIndex);
    reorder.mutate(next.map((c) => c.id));
  }

  return (
    <AdminShell title="Categorias">
      <form
        onSubmit={(e) => { e.preventDefault(); if (!newName.trim()) return; upsert.mutate({ name: newName.trim(), name_pt: newName.trim() }); setNewName(""); }}
        className="flex gap-2 mb-6"
      >
        <input
          value={newName} onChange={(e) => setNewName(e.target.value)}
          placeholder="Nova categoria (nome PT)..."
          className="flex-1 rounded-md bg-neutral-950 border border-neutral-800 px-3 py-2 text-sm outline-none focus:border-neutral-600"
        />
        <button type="submit" className="rounded-md bg-white text-neutral-900 px-4 py-2 text-sm font-medium flex items-center gap-2">
          <Plus className="w-4 h-4" /> Adicionar
        </button>
      </form>

      <div className="rounded-xl border border-neutral-900 bg-neutral-900/40 overflow-hidden">
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
            {items.map((c) => (
              <Row
                key={c.id} category={c}
                editingValue={editing[c.id]}
                onStartEdit={() => setEditing((e) => ({ ...e, [c.id]: { name: c.name, name_pt: c.name_pt ?? c.name ?? "", name_en: c.name_en ?? "" } }))}
                onChangeEdit={(field, v) => setEditing((e) => ({ ...e, [c.id]: { ...e[c.id], [field]: v } }))}
                onCancelEdit={() => setEditing(({ [c.id]: _, ...rest }) => rest)}
                onSaveEdit={() => {
                  const edit = editing[c.id]; if (!edit) return;
                  const name_pt = edit.name_pt.trim();
                  const name_en = edit.name_en.trim();
                  const name = (name_pt || edit.name.trim() || c.name).trim();
                  if (!name) return;
                  upsert.mutate({ id: c.id, name, name_pt: name_pt || null, name_en: name_en || null });
                  setEditing(({ [c.id]: _, ...rest }) => rest);
                }}
                onToggleActive={() => upsert.mutate({ id: c.id, name: c.name, name_pt: c.name_pt ?? undefined, name_en: c.name_en ?? undefined, is_active: !c.is_active })}
                onDelete={() => { if (confirm(`Excluir categoria "${c.name}"?`)) del.mutate(c.id); }}
              />
            ))}
            {items.length === 0 && (
              <div className="px-4 py-10 text-center text-sm text-neutral-500">Nenhuma categoria ainda.</div>
            )}
          </SortableContext>
        </DndContext>
      </div>
    </AdminShell>
  );
}

function Row({ category, editingValue, onStartEdit, onChangeEdit, onCancelEdit, onSaveEdit, onToggleActive, onDelete }: {
  category: Category;
  editingValue?: { name: string; name_pt: string; name_en: string };
  onStartEdit: () => void;
  onChangeEdit: (field: "name" | "name_pt" | "name_en", v: string) => void;
  onCancelEdit: () => void; onSaveEdit: () => void; onToggleActive: () => void; onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: category.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };
  const editing = editingValue !== undefined;
  return (
    <div ref={setNodeRef} style={style}
      className="flex items-center gap-3 px-3 py-2.5 border-b border-neutral-900 last:border-b-0">
      <button {...attributes} {...listeners} className="p-1 text-neutral-600 cursor-grab active:cursor-grabbing">
        <GripVertical className="w-4 h-4" />
      </button>
      {editing ? (
        <>
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-2">
            <input value={editingValue!.name_pt} onChange={(e) => onChangeEdit("name_pt", e.target.value)} autoFocus
              placeholder="Nome (PT)"
              className="rounded bg-neutral-950 border border-neutral-800 px-2 py-1 text-sm" />
            <input value={editingValue!.name_en} onChange={(e) => onChangeEdit("name_en", e.target.value)}
              placeholder="Name (EN)"
              className="rounded bg-neutral-950 border border-neutral-800 px-2 py-1 text-sm" />
          </div>
          <button onClick={onSaveEdit} className="p-1 text-emerald-400"><Check className="w-4 h-4" /></button>
          <button onClick={onCancelEdit} className="p-1 text-neutral-500"><X className="w-4 h-4" /></button>
        </>
      ) : (
        <>
          <div className="flex-1 min-w-0">
            <div className="text-sm truncate">
              <span>{category.name_pt || category.name}</span>
              {category.name_en && <span className="text-neutral-500"> · {category.name_en}</span>}
            </div>
            <div className="text-[10px] text-neutral-600">{category.slug}</div>
          </div>
          <label className="flex items-center gap-2 text-xs text-neutral-400 mr-2">
            <input type="checkbox" checked={category.is_active} onChange={onToggleActive} />
            ativa
          </label>
          <button onClick={onStartEdit} className="p-1.5 text-neutral-500 hover:text-neutral-200"><Pencil className="w-4 h-4" /></button>
          <button onClick={onDelete} className="p-1.5 text-neutral-500 hover:text-red-400"><Trash2 className="w-4 h-4" /></button>
        </>
      )}
    </div>
  );
}
