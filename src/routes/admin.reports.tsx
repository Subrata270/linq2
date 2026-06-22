import { createFileRoute } from "@tanstack/react-router";
import { AlertCircle, Car, Download, FileText, Loader2, Users } from "lucide-react";
import { useExportRidesReport, useExportUsersReport } from "@/hooks/use-admin-reports";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const Route = createFileRoute("/admin/reports")({
  head: () => ({ meta: [{ title: "Admin Reports — linQ" }] }),
  component: AdminReportsPage,
});

function AdminReportsPage() {
  const usersExport = useExportUsersReport();
  const ridesExport = useExportRidesReport();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Export platform data as CSV files for offline analysis.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <ReportCard
          title="User Report"
          description="Export all user profiles including plan, role, and account status."
          icon={Users}
          columns={["Name", "Email", "Phone", "Plan", "Role", "Active Status", "Created Date"]}
          source="profiles"
          isPending={usersExport.isPending}
          isError={usersExport.isError}
          error={usersExport.error}
          onExport={() => usersExport.mutate()}
          onRetry={() => usersExport.mutate()}
        />

        <ReportCard
          title="Ride Report"
          description="Export all ride posts including route, vehicle, and journey details."
          icon={Car}
          columns={[
            "Driver Name",
            "Pickup Location",
            "Drop Location",
            "Ride Type",
            "Vehicle Type",
            "Seats",
            "Status",
            "Journey Date",
            "Created Date",
          ]}
          source="ride_posts"
          isPending={ridesExport.isPending}
          isError={ridesExport.isError}
          error={ridesExport.error}
          onExport={() => ridesExport.mutate()}
          onRetry={() => ridesExport.mutate()}
        />
      </div>
    </div>
  );
}

type ReportCardProps = {
  title: string;
  description: string;
  icon: typeof Users;
  columns: string[];
  source: string;
  isPending: boolean;
  isError: boolean;
  error: Error | null;
  onExport: () => void;
  onRetry: () => void;
};

function ReportCard({
  title,
  description,
  icon: Icon,
  columns,
  source,
  isPending,
  isError,
  error,
  onExport,
  onRetry,
}: ReportCardProps) {
  return (
    <Card className="rounded-3xl border-border shadow-sm">
      <CardHeader>
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-muted">
            <Icon className="h-5 w-5 text-muted-foreground" />
          </div>
          <div className="min-w-0">
            <CardTitle className="text-lg">{title}</CardTitle>
            <CardDescription className="mt-1">{description}</CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="rounded-xl border border-border bg-muted/40 p-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Data source
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-sm font-medium">
            <FileText className="h-3.5 w-3.5 text-muted-foreground" />
            {source}
          </p>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Columns
          </p>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {columns.map((column) => (
              <li
                key={column}
                className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground"
              >
                {column}
              </li>
            ))}
          </ul>
        </div>

        {isError && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Export failed</AlertTitle>
            <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <span>{error instanceof Error ? error.message : "An unexpected error occurred."}</span>
              <Button variant="outline" size="sm" onClick={onRetry} className="shrink-0">
                Retry
              </Button>
            </AlertDescription>
          </Alert>
        )}

        <Button className="w-full rounded-xl" onClick={onExport} disabled={isPending}>
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Exporting…
            </>
          ) : (
            <>
              <Download className="h-4 w-4" />
              Export {title.replace(" Report", "")} CSV
            </>
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
