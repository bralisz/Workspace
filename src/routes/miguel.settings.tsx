import { createFileRoute } from "@tanstack/react-router";
import { AdminShell } from "@/features/admin/components/AdminShell";

export const Route = createFileRoute("/miguel/settings")({
  component: () => (
    <AdminShell title="Configurações">
      <div className="rounded-xl border border-dashed border-neutral-800 py-16 px-6 text-center">
        <div className="text-sm text-neutral-400">Configurações do site</div>
        <div className="text-xs text-neutral-600 mt-1">Em breve — textos da home, links sociais, metadados.</div>
      </div>
    </AdminShell>
  ),
});
