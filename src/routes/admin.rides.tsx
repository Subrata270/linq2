import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { format } from "date-fns";
import { AlertCircle, RefreshCw, Search } from "lucide-react";
import { useAdminRides, type RideStatusTab } from "@/hooks/use-admin-rides";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 10;

const STATUS_TABS: { value: RideStatusTab; label: string }[] = [
  { value: "active", label: "Active Rides" },
  { value: "completed", label: "Completed Rides" },
  { value: "cancelled", label: "Cancelled Rides" },
];

function statusBadgeVariant(status: string | null): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "active":
      return "default";
    case "completed":
      return "secondary";
    case "cancelled":
      return "destructive";
    default:
      return "outline";
  }
}

export const Route = createFileRoute("/admin/rides")({
  head: () => ({ meta: [{ title: "Admin Rides — linQ" }] }),
  component: AdminRidesPage,
});

function AdminRidesPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<RideStatusTab>("active");
  const [page, setPage] = useState(1);

  const { rides, total, totalPages, isLoading, isError, error, refetch } = useAdminRides({
    search,
    status,
    page,
    pageSize: PAGE_SIZE,
  });

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (value: RideStatusTab) => {
    setStatus(value);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Rides</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {total} ride{total === 1 ? "" : "s"} in{" "}
          {STATUS_TABS.find((t) => t.value === status)?.label.toLowerCase()}
        </p>
      </div>

      <Tabs value={status} onValueChange={(v) => handleStatusChange(v as RideStatusTab)}>
        <TabsList className="grid w-full grid-cols-3 sm:w-auto sm:inline-flex">
          {STATUS_TABS.map((tab) => (
            <TabsTrigger key={tab.value} value={tab.value}>
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by pickup or drop location..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={status} onValueChange={(v) => handleStatusChange(v as RideStatusTab)}>
          <SelectTrigger className="w-full sm:w-44">
            <SelectValue placeholder="Filter status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Failed to load rides</AlertTitle>
          <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span>
              {error instanceof Error ? error.message : "An unexpected error occurred."}
            </span>
            <Button variant="outline" size="sm" onClick={() => refetch()} className="shrink-0">
              <RefreshCw className="h-4 w-4" />
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <div className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Driver</TableHead>
              <TableHead>Pickup</TableHead>
              <TableHead>Drop</TableHead>
              <TableHead className="hidden sm:table-cell">Ride Type</TableHead>
              <TableHead className="hidden md:table-cell">Vehicle</TableHead>
              <TableHead>Seats</TableHead>
              <TableHead className="hidden lg:table-cell">Journey Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="hidden lg:table-cell">Created</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading &&
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  {Array.from({ length: 9 }).map((__, j) => (
                    <TableCell key={j}>
                      <Skeleton className="h-5 w-full" />
                    </TableCell>
                  ))}
                </TableRow>
              ))}

            {!isLoading && !isError && rides.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} className="h-24 text-center text-muted-foreground">
                  No rides found.
                </TableCell>
              </TableRow>
            )}

            {!isLoading &&
              !isError &&
              rides.map((ride) => (
                <TableRow key={ride.id}>
                  <TableCell className="font-medium">{ride.driver_name ?? "—"}</TableCell>
                  <TableCell
                    className="max-w-[140px] truncate"
                    title={ride.pickup_location ?? undefined}
                  >
                    {ride.pickup_location ?? "—"}
                  </TableCell>
                  <TableCell
                    className="max-w-[140px] truncate"
                    title={ride.drop_location ?? undefined}
                  >
                    {ride.drop_location ?? "—"}
                  </TableCell>
                  <TableCell className="hidden capitalize sm:table-cell">
                    {ride.ride_type ?? "—"}
                  </TableCell>
                  <TableCell className="hidden capitalize md:table-cell">
                    {ride.vehicle_type ?? "—"}
                  </TableCell>
                  <TableCell>{ride.seats ?? "—"}</TableCell>
                  <TableCell className="hidden lg:table-cell">
                    {ride.journey_date
                      ? format(new Date(ride.journey_date), "MMM d, yyyy")
                      : "—"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusBadgeVariant(ride.status)} className="capitalize">
                      {ride.status ?? "—"}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden lg:table-cell">
                    {ride.created_at
                      ? format(new Date(ride.created_at), "MMM d, yyyy")
                      : "—"}
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <Pagination>
          <PaginationContent>
            <PaginationItem>
              <PaginationPrevious
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  if (page > 1) setPage(page - 1);
                }}
                className={cn(page <= 1 && "pointer-events-none opacity-50", "cursor-pointer")}
              />
            </PaginationItem>
            <PaginationItem>
              <span className="px-4 text-sm text-muted-foreground">
                Page {page} of {totalPages}
              </span>
            </PaginationItem>
            <PaginationItem>
              <PaginationNext
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  if (page < totalPages) setPage(page + 1);
                }}
                className={cn(
                  page >= totalPages && "pointer-events-none opacity-50",
                  "cursor-pointer",
                )}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
}
