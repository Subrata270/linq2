import { createFileRoute, Link } from "@tanstack/react-router";
import { format } from "date-fns";
import {
  AlertCircle,
  ArrowLeft,
  Ban,
  Car,
  CheckCircle2,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { getVerificationStatus } from "@/lib/admin-verification";
import { useAdminUserDetail } from "@/hooks/use-admin-user-detail";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/admin/users/$userId")({
  head: () => ({ meta: [{ title: "User Details — Admin — linQ" }] }),
  component: AdminUserDetailPage,
});

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-48" />
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-64 rounded-3xl" />
        <Skeleton className="h-64 rounded-3xl" />
      </div>
    </div>
  );
}

function ActivityMetricCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: number;
  icon: typeof Car;
}) {
  return (
    <Card className="rounded-3xl border-border shadow-sm">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardDescription>{label}</CardDescription>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-bold tabular-nums">{value}</p>
      </CardContent>
    </Card>
  );
}

function AdminUserDetailPage() {
  const { userId } = Route.useParams();
  const { data, isLoading, isError, error, refetch } = useAdminUserDetail(userId);

  if (isLoading) {
    return <DetailSkeleton />;
  }

  if (isError || !data) {
    return (
      <div className="space-y-6">
        <Button variant="ghost" size="sm" asChild className="-ml-2 w-fit">
          <Link to="/admin/users">
            <ArrowLeft className="h-4 w-4" />
            Back to Users
          </Link>
        </Button>
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Failed to load user details</AlertTitle>
          <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span>
              {error instanceof Error ? error.message : "User not found or an unexpected error occurred."}
            </span>
            <Button variant="outline" size="sm" onClick={() => refetch()} className="shrink-0">
              <RefreshCw className="h-4 w-4" />
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const { user, rideMetrics } = data;
  const verification = getVerificationStatus(user);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-3">
          <Button variant="ghost" size="sm" asChild className="-ml-2 w-fit">
            <Link to="/admin/users">
              <ArrowLeft className="h-4 w-4" />
              Back to Users
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{user.name ?? "Unnamed User"}</h1>
            <p className="mt-1 text-sm text-muted-foreground">User activity and profile overview</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge variant={user.is_active ? "default" : "destructive"}>
            {user.is_active ? "Active" : "Inactive"}
          </Badge>
          {verification === "verified" ? (
            <Badge variant="default" className="gap-1">
              <ShieldCheck className="h-3 w-3" />
              Verified
            </Badge>
          ) : (
            <Badge variant="outline" className="gap-1 text-amber-600 border-amber-300 dark:text-amber-400 dark:border-amber-700">
              <ShieldAlert className="h-3 w-3" />
              Pending
            </Badge>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="rounded-3xl border-border shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">User Information</CardTitle>
            <CardDescription>Profile details from the profiles table</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <DetailField label="Name" value={user.name} />
            <DetailField label="Email" value={user.email} />
            <DetailField label="Phone" value={user.phone} />
            <DetailField label="Role" value={user.role ?? "user"} className="capitalize" />
            <DetailField label="Plan" value={user.plan ?? "free"} className="capitalize" />
            <DetailField
              label="Active Status"
              value={user.is_active ? "Active" : "Inactive"}
            />
            <DetailField
              label="Created Date"
              value={
                user.created_at
                  ? format(new Date(user.created_at), "MMM d, yyyy")
                  : null
              }
            />
          </CardContent>
        </Card>

        <div className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold">Activity Overview</h2>
            <p className="text-sm text-muted-foreground">
              Ride metrics calculated from ride_posts.owner_id
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <ActivityMetricCard
              label="Total Rides Posted"
              value={rideMetrics.totalRides}
              icon={Car}
            />
            <ActivityMetricCard
              label="Active Rides"
              value={rideMetrics.activeRides}
              icon={TrendingUp}
            />
            <ActivityMetricCard
              label="Completed Rides"
              value={rideMetrics.completedRides}
              icon={CheckCircle2}
            />
            <ActivityMetricCard
              label="Cancelled Rides"
              value={rideMetrics.cancelledRides}
              icon={Ban}
            />
          </div>
          {rideMetrics.totalRides === 0 && (
            <Card className="rounded-3xl border-dashed border-border shadow-none">
              <CardContent className="flex h-24 items-center justify-center text-sm text-muted-foreground">
                This user has not posted any rides yet.
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function DetailField({
  label,
  value,
  className,
}: {
  label: string;
  value: string | null | undefined;
  className?: string;
}) {
  return (
    <div className="flex flex-col gap-1 border-b border-border pb-3 last:border-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className={`text-sm font-medium ${className ?? ""}`}>{value?.trim() ? value : "—"}</span>
    </div>
  );
}
