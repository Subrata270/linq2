/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import type { VerificationFilter } from "@/lib/admin-verification";

export type AdminUser = {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  plan: string | null;
  role: string | null;
  is_active: boolean | null;
  created_at: string | null;
};

export type AdminUsersFilters = {
  search: string;
  status: "all" | "active" | "inactive";
  verification: VerificationFilter;
  page: number;
  pageSize: number;
};

const USER_SELECT = "id, name, email, phone, plan, role, is_active, created_at";

function applyVerificationFilter(
  request: any,
  verification: VerificationFilter,
): any {
  if (verification === "verified") {
    return request
      .not("email", "is", null)
      .not("phone", "is", null)
      .neq("email", "")
      .neq("phone", "");
  }

  if (verification === "pending") {
    return request.or("email.is.null,phone.is.null,email.eq.,phone.eq.");
  }

  return request;
}

export function useAdminUsers(filters: AdminUsersFilters) {
  const queryClient = useQueryClient();
  const { search, status, verification, page, pageSize } = filters;

  const query = useQuery({
    queryKey: ["admin", "users", search, status, verification, page, pageSize],
    queryFn: async () => {
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;

      let request = (supabase as any)
        .from("profiles")
        .select(USER_SELECT, { count: "exact" })
        .order("created_at", { ascending: false })
        .range(from, to);

      const trimmedSearch = search.trim();
      if (trimmedSearch) {
        request = request.or(
          `name.ilike.%${trimmedSearch}%,email.ilike.%${trimmedSearch}%`,
        );
      }

      if (status === "active") {
        request = request.eq("is_active", true);
      } else if (status === "inactive") {
        request = request.eq("is_active", false);
      }

      request = applyVerificationFilter(request, verification);

      const { data, error, count } = await request;

      if (error) throw error;

      return {
        users: (data ?? []) as AdminUser[],
        total: count ?? 0,
      };
    },
  });

  const setActiveMutation = useMutation({
    mutationFn: async ({ userId, isActive }: { userId: string; isActive: boolean }) => {
      const { error } = await (supabase as any)
        .from("profiles")
        .update({ is_active: isActive })
        .eq("id", userId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    },
  });

  const totalPages = Math.max(1, Math.ceil((query.data?.total ?? 0) / pageSize));

  return {
    users: query.data?.users ?? [],
    total: query.data?.total ?? 0,
    totalPages,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
    setUserActive: setActiveMutation.mutateAsync,
    isUpdating: setActiveMutation.isPending,
  };
}
