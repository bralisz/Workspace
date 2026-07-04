import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AdminShell } from "@/features/admin/components/AdminShell";
import {
  useMessagesAdmin,
  useUpdateMessage,
  useDeleteMessage,
} from "@/features/admin/hooks";
import type { ContactMessage } from "@/features/admin/types";
import { Search, Trash2, Mail, MailOpen, CheckCircle2, X } from "lucide-react";

export const Route = createFileRoute("/miguel/messages")({
  component: MessagesPage,
});

type StatusFilter = "all" | "unread" | "read" | "replied";
type SortOrder = "newest" | "oldest";

const statusLabel: Record<ContactMessage["status"], string> = {
  unread: "Não lida",
  read: "Lida",
  replied: "Respondida",
};

const statusColor: Record<ContactMessage["status"], string> = {
  unread: "bg-blue-500/15 text-blue-300 border-blue-500/30",
  read: "bg-neutral-500/15 text-neutral-300 border-neutral-500/30",
  replied: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
};

function fmt(dt: string) {
  try {
    return new Date(dt).toLocaleString("pt-BR", {
      day: "2-digit", month: "2-digit", year: "numeric",
      hour: "2-digit", minute: "2-digit",
    });
  } catch { return dt; }
}

function MessagesPage() {
  const q = useMessagesAdmin();
  const update = useUpdateMessage();
  const del = useDeleteMessage();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [sort, setSort] = useState<SortOrder>("newest");
  const [selected, setSelected] = useState<ContactMessage | null>(null);

  const items = useMemo(() => {
    let list = q.data ?? [];
    if (filter !== "all") list = list.filter((m) => m.status === filter);
    if (search.trim()) {
      const s = search.toLowerCase();
      list = list.filter(
        (m) =>
          m.name.toLowerCase().includes(s) ||
          m.email.toLowerCase().includes(s) ||
          m.subject.toLowerCase().includes(s) ||
          m.message.toLowerCase().includes(s),
      );
    }
    list = [...list].sort((a, b) => {
      const da = new Date(a.created_at).getTime();
      const db = new Date(b.created_at).getTime();
      return sort === "newest" ? db - da : da - db;
    });
    return list;
  }, [q.data, filter, search, sort]);

  const openMessage = (m: ContactMessage) => {
    setSelected(m);
    if (m.status === "unread") {
      update.mutate({ id: m.id, status: "read" });
    }
  };

  return (
    <AdminShell title="Mensagens">
      <div className="flex flex-wrap gap-3 mb-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-neutral-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Pesquisar por nome, e-mail, assunto..."
            className="w-full bg-neutral-900/60 border border-neutral-800 rounded-md pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as StatusFilter)}
          className="bg-neutral-900/60 border border-neutral-800 rounded-md px-3 py-2 text-sm"
        >
          <option value="all">Todos os status</option>
          <option value="unread">Não lidas</option>
          <option value="read">Lidas</option>
          <option value="replied">Respondidas</option>
        </select>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as SortOrder)}
          className="bg-neutral-900/60 border border-neutral-800 rounded-md px-3 py-2 text-sm"
        >
          <option value="newest">Mais recentes</option>
          <option value="oldest">Mais antigas</option>
        </select>
      </div>

      <div className="rounded-xl border border-neutral-900 bg-neutral-900/40 overflow-hidden">
        {q.isLoading ? (
          <div className="p-8 text-center text-sm text-neutral-500">Carregando...</div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center text-sm text-neutral-500">Nenhuma mensagem encontrada.</div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-neutral-900/60 text-xs uppercase tracking-wider text-neutral-500">
              <tr>
                <th className="text-left px-4 py-3 font-medium">Remetente</th>
                <th className="text-left px-4 py-3 font-medium">E-mail</th>
                <th className="text-left px-4 py-3 font-medium">Assunto</th>
                <th className="text-left px-4 py-3 font-medium">Data</th>
                <th className="text-left px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {items.map((m) => (
                <tr
                  key={m.id}
                  onClick={() => openMessage(m)}
                  className={`border-t border-neutral-900 cursor-pointer hover:bg-neutral-900/60 transition ${
                    m.status === "unread" ? "font-medium" : "text-neutral-400"
                  }`}
                >
                  <td className="px-4 py-3">{m.name}</td>
                  <td className="px-4 py-3">{m.email}</td>
                  <td className="px-4 py-3">{m.subject}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{fmt(m.created_at)}</td>
                  <td className="px-4 py-3">
                    <span className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded border ${statusColor[m.status]}`}>
                      {statusLabel[m.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (confirm("Excluir esta mensagem?")) del.mutate(m.id);
                      }}
                      className="p-1.5 rounded hover:bg-red-500/20 text-neutral-500 hover:text-red-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-2xl bg-neutral-950 border border-neutral-800 rounded-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-900">
              <div>
                <div className="text-base font-medium">{selected.subject}</div>
                <div className="text-xs text-neutral-500 mt-0.5">{fmt(selected.created_at)}</div>
              </div>
              <button onClick={() => setSelected(null)} className="p-1.5 rounded hover:bg-neutral-800">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-neutral-500 mb-1">Nome</div>
                  <div>{selected.name}</div>
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-neutral-500 mb-1">E-mail</div>
                  <a href={`mailto:${selected.email}`} className="text-blue-400 hover:underline">{selected.email}</a>
                </div>
                {selected.company && (
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-neutral-500 mb-1">Empresa</div>
                    <div>{selected.company}</div>
                  </div>
                )}
                {selected.phone && (
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-neutral-500 mb-1">Telefone</div>
                    <div>{selected.phone}</div>
                  </div>
                )}
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-wider text-neutral-500 mb-2">Mensagem</div>
                <div className="whitespace-pre-wrap text-sm text-neutral-200 bg-neutral-900/60 border border-neutral-900 rounded-lg p-4">
                  {selected.message}
                </div>
              </div>
              {selected.user_agent && (
                <div className="text-[10px] text-neutral-600 break-all">
                  UA: {selected.user_agent}
                </div>
              )}
            </div>
            <div className="flex flex-wrap gap-2 px-6 py-4 border-t border-neutral-900 bg-neutral-900/40">
              <button
                onClick={() => update.mutate({ id: selected.id, status: "unread" })}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded border border-neutral-800 hover:bg-neutral-800"
              >
                <Mail className="w-3.5 h-3.5" /> Marcar como não lida
              </button>
              <button
                onClick={() => update.mutate({ id: selected.id, status: "read" })}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded border border-neutral-800 hover:bg-neutral-800"
              >
                <MailOpen className="w-3.5 h-3.5" /> Marcar como lida
              </button>
              <button
                onClick={() => update.mutate({ id: selected.id, status: "replied" })}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded border border-emerald-800 text-emerald-300 hover:bg-emerald-900/40"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Marcar como respondida
              </button>
              <div className="flex-1" />
              <button
                onClick={() => {
                  if (confirm("Excluir esta mensagem?")) {
                    del.mutate(selected.id);
                    setSelected(null);
                  }
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded border border-red-900 text-red-300 hover:bg-red-900/40"
              >
                <Trash2 className="w-3.5 h-3.5" /> Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
