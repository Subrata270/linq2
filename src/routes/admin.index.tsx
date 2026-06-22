import { createFileRoute } from "@tanstack/react-router";
import { AdminAnalyticsDashboard } from "@/components/admin-analytics-dashboard";

export const Route = createFileRoute("/admin/")({
  head: () => ({ meta: [{ title: "Admin Analytics — linQ" }] }),
  component: AdminAnalyticsDashboard,
});
