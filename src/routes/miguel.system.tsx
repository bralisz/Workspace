import { createFileRoute } from "@tanstack/react-router";
import { AdminShell } from "@/features/admin/components/AdminShell";

export const Route = createFileRoute("/miguel/system")({
  component: () => (
    <AdminShell title="Sistema">
      <div className="rounded-xl border border-dashed border-neutral-800 py-16 px-6 text-center">
        <div className="text-sm text-neutral-400">Sistema</div>
        <div className="text-xs text-neutral-600 mt-1">Em breve — logs, backups, integrações.</div>
      </div>
    </AdminShell>
  ),
});
