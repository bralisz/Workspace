import { Link, useRouterState } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { LayoutDashboard, FolderKanban, Tags, Upload, Settings, Cpu, LogOut, ExternalLink, Music2, Users, Mail, MousePointer, Type, Image as ImageIcon } from "lucide-react";
import { clearAdminPassword } from "../api";
import { useUnreadMessagesCount } from "../hooks";

const nav: Array<{ to: string; label: string; icon: any; exact?: boolean; badgeKey?: "unread" }> = [
  { to: "/miguel", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/miguel/projects", label: "Projetos", icon: FolderKanban },
  { to: "/miguel/categories", label: "Categorias", icon: Tags },
  { to: "/miguel/social", label: "Redes Sociais", icon: Users },
  { to: "/miguel/music", label: "Música", icon: Music2 },
  { to: "/miguel/messages", label: "Mensagens", icon: Mail, badgeKey: "unread" },
  { to: "/miguel/texts", label: "Textos", icon: Type },
  { to: "/miguel/images", label: "Imagens", icon: ImageIcon },
  { to: "/miguel/cursor", label: "Cursor", icon: MousePointer },
  { to: "/miguel/uploads", label: "Uploads", icon: Upload },
  { to: "/miguel/settings", label: "Configurações", icon: Settings },
  { to: "/miguel/system", label: "Sistema", icon: Cpu },
];




export function AdminShell({ title, actions, children }: { title: string; actions?: ReactNode; children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const unread = useUnreadMessagesCount();

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex">
      <aside className="w-60 shrink-0 border-r border-neutral-900 bg-neutral-950 flex flex-col">
        <div className="px-5 py-5 border-b border-neutral-900">
          <div className="text-sm font-medium">Painel Miguel</div>
          <div className="text-[10px] text-neutral-500 mt-0.5">Administração</div>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {nav.map((item) => {
            const active = item.exact ? pathname === item.to : pathname.startsWith(item.to);
            const Icon = item.icon;
            const badge = item.badgeKey === "unread" ? unread.data ?? 0 : 0;
            return (
              <Link
                key={item.to}
                to={item.to as any}
                className={`flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors ${
                  active ? "bg-neutral-800 text-white" : "text-neutral-400 hover:bg-neutral-900 hover:text-neutral-100"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="flex-1">{item.label}</span>
                {badge > 0 && (
                  <span className="text-[10px] font-medium bg-blue-500 text-white rounded-full px-1.5 py-0.5 min-w-[18px] text-center">
                    {badge > 99 ? "99+" : badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-neutral-900 space-y-1">
          <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3 py-2 rounded-md text-xs text-neutral-500 hover:text-neutral-200">
            <ExternalLink className="w-3.5 h-3.5" /> Ver site
          </a>
          <button
            onClick={() => { clearAdminPassword(); window.location.href = "/miguel"; }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs text-neutral-500 hover:text-neutral-200"
          >
            <LogOut className="w-3.5 h-3.5" /> Sair
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-neutral-900 px-6 flex items-center justify-between shrink-0">
          <h1 className="text-base font-medium">{title}</h1>
          <div className="flex items-center gap-2">{actions}</div>
        </header>
        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  );
}
