import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { format } from "date-fns";
import {
  AlertCircle,
  ArrowLeft,
  Ban,
  Car,
  CheckCircle2,
  Eye,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  UserX,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { getVerificationStatus } from "@/lib/admin-verification";
import { useAdminUsers } from "@/hooks/use-admin-users";
import type { AdminUser } from "@/hooks/use-admin-users";
import type { VerificationFilter } from "@/lib/admin-verification";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const PAGE_SIZE = 10;

export const Route = createFileRoute("/admin/users")({
  head: () => ({ meta: [{ title: "Admin Users — linQ" }] }),
  component: AdminUsersPage,
});

function VerificationBadge({ user }: { user: AdminUser }) {
  const status = getVerificationStatus(user);

  if (status === "verified") {
    return (
      <Badge variant="default" className="gap-1">
        <ShieldCheck className="h-3 w-3" />
        Verified
      </Badge>
    );
  }

  return (
    <Badge variant="outline" className="gap-1 text-amber-600 border-amber-300 dark:text-amber-400 dark:border-amber-700">
      <ShieldAlert className="h-3 w-3" />
      Pending
    </Badge>
  );
}

function AdminUsersPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<"all" | "active" | "inactive">("all");
  const [verification, setVerification] = useState<VerificationFilter>("all");
  const [page, setPage] = useState(1);
  const [pendingAction, setPendingAction] = useState<{
    user: AdminUser;
    action: "activate" | "deactivate";
  } | null>(null);

  const { users, total, totalPages, isLoading, isError, error, refetch, setUserActive, isUpdating } =
    useAdminUsers({
      search,
      status,
      verification,
      page,
      pageSize: PAGE_SIZE,
    });

  const handleSearchChange = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  const handleStatusChange = (value: "all" | "active" | "inactive") => {
    setStatus(value);
    setPage(1);
  };

  const handleVerificationChange = (value: VerificationFilter) => {
    setVerification(value);
    setPage(1);
  };

  const openUserDetails = (userId: string) => {
    navigate({ to: "/admin/users/$userId", params: { userId } });
  };

  const handleConfirmAction = async () => {
    if (!pendingAction) return;

    try {
      await setUserActive({
        userId: pendingAction.user.id,
        isActive: pendingAction.action === "activate",
      });
      toast.success(
        pendingAction.action === "activate"
          ? `${pendingAction.user.name ?? "User"} activated`
          : `${pendingAction.user.name ?? "User"} deactivated`,
      );
    } catch {
      toast.error("Failed to update user status. Please try again.");
    } finally {
      setPendingAction(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Users</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {isLoading ? "Loading users…" : `${total} user${total === 1 ? "" : "s"} total`}
        </p>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Select value={status} onValueChange={handleStatusChange}>
            <SelectTrigger className="w-full sm:w-44">
              <SelectValue placeholder="Filter status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>
          <Select value={verification} onValueChange={handleVerificationChange}>
            <SelectTrigger className="w-full sm:w-44">
              <SelectValue placeholder="Verification" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All verification</SelectItem>
              <SelectItem value="verified">Verified</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Failed to load users</AlertTitle>
          <AlertDescription className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <span>{error instanceof Error ? error.message : "An unexpected error occurred."}</span>
            <Button variant="outline" size="sm" onClick={() => refetch()} className="shrink-0">
              <RefreshCw className="h-4 w-4" />
              Retry
            </Button>
          </AlertDescription>
        </Alert>
      )}

      <div className="overflow-x-auto rounded-3xl border border-border bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead className="hidden sm:table-cell">Email</TableHead>
              <TableHead className="hidden md:table-cell">Phone</TableHead>
              <TableHead>Plan</TableHead>
              <TableHead className="hidden lg:table-cell">Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Verification</TableHead>
              <TableHead className="hidden xl:table-cell">Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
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

            {!isLoading && !isError && users.length === 0 && (
              <TableRow>
                <TableCell colSpan={9} className="h-32 text-center">
                  <div className="flex flex-col items-center gap-2 text-muted-foreground">
                    <p className="font-medium">No users found</p>
                    <p className="text-sm">Try adjusting your search or filters.</p>
                  </div>
                </TableCell>
              </TableRow>
            )}

            {!isLoading &&
              !isError &&
              users.map((user) => (
                <TableRow
                  key={user.id}
                  className="cursor-pointer"
                  onClick={() => openUserDetails(user.id)}
                >
                  <TableCell className="font-medium">{user.name ?? "—"}</TableCell>
                  <TableCell className="hidden sm:table-cell">{user.email ?? "—"}</TableCell>
                  <TableCell className="hidden md:table-cell">{user.phone ?? "—"}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="capitalize">
                      {user.plan ?? "free"}
                    </Badge>
                  </TableCell>
                  <TableCell className="hidden capitalize lg:table-cell">
                    {user.role ?? "user"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={user.is_active ? "default" : "destructive"}>
                      {user.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <VerificationBadge user={user} />
                  </TableCell>
                  <TableCell className="hidden xl:table-cell">
                    {user.created_at
                      ? format(new Date(user.created_at), "MMM d, yyyy")
                      : "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    <div
                      className="flex flex-col items-end gap-2 sm:flex-row sm:justify-end"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Button variant="ghost" size="sm" asChild>
                        <Link to="/admin/users/$userId" params={{ userId: user.id }}>
                          <Eye className="h-4 w-4" />
                          <span className="hidden sm:inline">View Details</span>
                        </Link>
                      </Button>
                      {user.is_active ? (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={isUpdating}
                          onClick={() => setPendingAction({ user, action: "deactivate" })}
                        >
                          <UserX className="h-4 w-4" />
                          <span className="hidden sm:inline">Deactivate</span>
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={isUpdating}
                          onClick={() => setPendingAction({ user, action: "activate" })}
                        >
                          <UserCheck className="h-4 w-4" />
                          <span className="hidden sm:inline">Activate</span>
                        </Button>
                      )}
                    </div>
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
                className={page <= 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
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
                className={page >= totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}

      <AlertDialog open={!!pendingAction} onOpenChange={(open) => !open && setPendingAction(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {pendingAction?.action === "activate" ? "Activate user?" : "Deactivate user?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pendingAction?.action === "activate"
                ? `This will restore access for ${pendingAction?.user.name ?? "this user"}.`
                : `This will revoke access for ${pendingAction?.user.name ?? "this user"}.`}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isUpdating}>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmAction} disabled={isUpdating}>
              {pendingAction?.action === "activate" ? "Activate" : "Deactivate"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
