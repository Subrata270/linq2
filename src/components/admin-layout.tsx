import { Link, Outlet, useRouterState } from "@tanstack/react-router";
import { Car, FileText, Users, LayoutDashboard } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminGuard } from "@/hooks/use-admin-guard";

const navItems = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/users", label: "Users", icon: Users, exact: false },
  { to: "/admin/rides", label: "Rides", icon: Car, exact: false },
  { to: "/admin/reports", label: "Reports", icon: FileText, exact: false },
] as const;

export function AdminLayout() {
  const { isLoading, isAdmin } = useAdminGuard();
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  if (isLoading || !isAdmin) {
    return (
      <main className="min-h-screen bg-background px-4 py-8 lg:px-8">
        <div className="mx-auto max-w-6xl space-y-4">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-64 w-full rounded-3xl" />
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-8 lg:flex-row lg:px-8">
        <aside className="w-full shrink-0 lg:w-56">
          <div className="rounded-3xl border border-border bg-card p-4 shadow-sm">
            <p className="px-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Admin
            </p>
            <nav className="mt-3 space-y-1">
              {navItems.map(({ to, label, icon: Icon, exact }) => {
                const active = exact ? pathname === to : pathname.startsWith(to);
                return (
                  <Link
                    key={to}
                    to={to}
                    className={cn(
                      "flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                      active
                        ? "bg-primary text-primary-foreground"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <Outlet />
        </div>
      </div>
    </main>
  );
}
