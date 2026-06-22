import { createFileRoute } from "@tanstack/react-router";
import { AdminLayout } from "@/components/admin-layout";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — linQ" }] }),
  component: AdminLayout,
});
