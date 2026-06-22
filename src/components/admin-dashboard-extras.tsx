import { AlertCircle, CalendarDays, Car, RefreshCw, Users } from "lucide-react";
import { useAdminDashboardExtras } from "@/hooks/use-admin-dashboard-extras";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const extraCards = [
  { key: "averageRidesPerUser", label: "Average Rides Per User", icon: Car },
  { key: "monthlyActiveUsers", label: "Monthly Active Users", icon: Users },
] as const;

function ExtraCardSkeleton() {
  return (
    <Card className="rounded-3xl border-border shadow-sm">
      <CardHeader className="pb-2">
        <Skeleton className="h-4 w-36" />
      </CardHeader>
      <CardContent>
        <Skeleton className="h-8 w-16" />
      </CardContent>
    </Card>
  );
}

export function AdminDashboardExtras() {
  const { data, isLoading, isError, error, refetch } = useAdminDashboardExtras();

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Failed to load dashboard metrics</AlertTitle>
        <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span>{error instanceof Error ? error.message : "An unexpected error occurred."}</span>
          <Button variant="outline" size="sm" onClick={() => refetch()} className="shrink-0">
            <RefreshCw className="h-4 w-4" />
            Retry
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {isLoading
        ? extraCards.map((card) => <ExtraCardSkeleton key={card.key} />)
        : extraCards.map(({ key, label, icon: Icon }) => (
            <Card key={key} className="rounded-3xl border-border shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardDescription>{label}</CardDescription>
                {key === "monthlyActiveUsers" ? (
                  <CalendarDays className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <Icon className="h-4 w-4 text-muted-foreground" />
                )}
              </CardHeader>
              <CardContent>
                <p className="text-2xl font-bold tabular-nums">{data?.[key] ?? 0}</p>
                {key === "monthlyActiveUsers" && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Users active this calendar month
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
    </div>
  );
}
