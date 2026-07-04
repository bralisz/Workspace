import { createFileRoute, Link } from "@tanstack/react-router";
import { AdminShell } from "@/features/admin/components/AdminShell";
import { useCategoriesAdmin, useProjectsAdmin } from "@/features/admin/hooks";
import { FolderKanban, Tags, CheckCircle2, Clock } from "lucide-react";

export const Route = createFileRoute("/miguel/")({
  component: DashboardPage,
});

function StatCard({ icon: Icon, label, value, to }: any) {
  return (
    <Link to={to} className="rounded-xl border border-neutral-900 bg-neutral-900/40 hover:bg-neutral-900/70 transition p-5 block">
      <div className="flex items-center justify-between">
        <span className="text-xs uppercase tracking-wider text-neutral-500">{label}</span>
        <Icon className="w-4 h-4 text-neutral-500" />
      </div>
      <div className="mt-3 text-3xl font-medium">{value}</div>
    </Link>
  );
}

function DashboardPage() {
  const projects = useProjectsAdmin();
  const categories = useCategoriesAdmin();
  const total = projects.data?.length ?? 0;
  const current = projects.data?.filter((p) => p.status === "current").length ?? 0;
  const finished = projects.data?.filter((p) => p.status === "finished").length ?? 0;
  const cats = categories.data?.length ?? 0;

  return (
    <AdminShell title="Dashboard">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={FolderKanban} label="Projetos" value={total} to="/miguel/projects" />
        <StatCard icon={Clock} label="Atuais" value={current} to="/miguel/projects" />
        <StatCard icon={CheckCircle2} label="Finalizados" value={finished} to="/miguel/projects" />
        <StatCard icon={Tags} label="Categorias" value={cats} to="/miguel/categories" />
      </div>

      <div className="mt-8 rounded-xl border border-neutral-900 bg-neutral-900/40 p-6">
        <h2 className="text-sm font-medium">Bem-vindo</h2>
        <p className="text-sm text-neutral-400 mt-1 max-w-2xl">
          Este é o painel de administração do site. Use o menu lateral para gerenciar projetos, categorias, uploads
          e futuras configurações. Todas as alterações refletem imediatamente na página pública.
        </p>
      </div>
    </AdminShell>
  );
}
