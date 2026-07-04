import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AdminGate } from "@/features/admin/components/AdminGate";

export const Route = createFileRoute("/miguel")({
  head: () => ({
    meta: [
      { title: "Painel — Miguel" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: () => (
    <AdminGate>
      <Outlet />
    </AdminGate>
  ),
});
