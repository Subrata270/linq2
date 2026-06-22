import { createFileRoute } from "@tanstack/react-router";
import { AdminAnalyticsDashboard } from "@/components/admin-analytics-dashboard";
import { AdminDashboardExtras } from "@/components/admin-dashboard-extras";

export const Route = createFileRoute("/admin/")({
  head: () => ({ meta: [{ title: "Admin Analytics — linQ" }] }),
  component: AdminDashboardPage,
});

function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <AdminDashboardExtras />
      <AdminAnalyticsDashboard />
    </div>
  );
}
