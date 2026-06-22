/* eslint-disable @typescript-eslint/no-explicit-any */
import { useQuery } from "@tanstack/react-query";
import { endOfMonth, isWithinInterval, parseISO, startOfMonth } from "date-fns";
import { supabase } from "@/lib/supabase";

export type AdminDashboardExtras = {
  averageRidesPerUser: number;
  monthlyActiveUsers: number;
};

async function fetchAdminDashboardExtras(): Promise<AdminDashboardExtras> {
  const monthStart = startOfMonth(new Date());
  const monthEnd = endOfMonth(new Date());

  const [totalUsers, totalRides, profilesResult, ridesResult] = await Promise.all([
    (supabase as any).from("profiles").select("*", { count: "exact", head: true }),
    (supabase as any).from("ride_posts").select("*", { count: "exact", head: true }),
    (supabase as any).from("profiles").select("id, is_active, active_days"),
    (supabase as any)
      .from("ride_posts")
      .select("owner_id, created_at")
      .gte("created_at", monthStart.toISOString())
      .lte("created_at", monthEnd.toISOString()),
  ]);

  if (profilesResult.error) throw profilesResult.error;
  if (ridesResult.error) throw ridesResult.error;

  const userCount = totalUsers.count ?? 0;
  const rideCount = totalRides.count ?? 0;
  const averageRidesPerUser =
    userCount > 0 ? Math.round((rideCount / userCount) * 10) / 10 : 0;

  const monthlyActiveUserIds = new Set<string>();

  for (const profile of profilesResult.data ?? []) {
    if (!profile.is_active) continue;

    const activeDays = (profile.active_days ?? []) as string[];
    const activeThisMonth = activeDays.some((day) => {
      try {
        return isWithinInterval(parseISO(day), { start: monthStart, end: monthEnd });
      } catch {
        return false;
      }
    });

    if (activeThisMonth) {
      monthlyActiveUserIds.add(profile.id);
    }
  }

  for (const ride of ridesResult.data ?? []) {
    if (ride.owner_id) {
      monthlyActiveUserIds.add(ride.owner_id);
    }
  }

  return {
    averageRidesPerUser,
    monthlyActiveUsers: monthlyActiveUserIds.size,
  };
}

export function useAdminDashboardExtras() {
  const query = useQuery({
    queryKey: ["admin", "dashboard-extras"],
    queryFn: fetchAdminDashboardExtras,
    staleTime: 1000 * 60 * 2,
  });

  return {
    data: query.data,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
