/* eslint-disable @typescript-eslint/no-explicit-any */
import { useQuery } from "@tanstack/react-query";
import { eachDayOfInterval, format, isWithinInterval, parseISO, startOfDay } from "date-fns";
import type { AnalyticsDateRange } from "@/lib/admin-analytics-date-range";
import { supabase } from "@/lib/supabase";

export type AdminKpiMetrics = {
  totalUsers: number;
  activeUsers: number;
  totalRides: number;
  activeRides: number;
  completedRides: number;
  cancelledRides: number;
  rideCompletionRate: number;
  averageRidesPerUser: number;
  monthlyActiveUsers: number;
};

export type DailyRegistration = {
  date: string;
  count: number;
};

export type UserGrowthPoint = {
  date: string;
  total: number;
};

export type RideStatPoint = {
  status: string;
  count: number;
  fill: string;
};

export type RouteStat = {
  route: string;
  count: number;
};

export type LocationStat = {
  location: string;
  count: number;
};

export type HourlyUsage = {
  hour: string;
  count: number;
};

const TOP_ROUTES_LIMIT = 8;
const TOP_LOCATIONS_LIMIT = 10;

function profilesInRangeQuery(dateRange: AnalyticsDateRange, select: string) {
  return (supabase as any)
    .from("profiles")
    .select(select)
    .gte("created_at", dateRange.start.toISOString())
    .lte("created_at", dateRange.end.toISOString());
}

function ridesInRangeQuery(dateRange: AnalyticsDateRange, select: string) {
  return (supabase as any)
    .from("ride_posts")
    .select(select)
    .gte("created_at", dateRange.start.toISOString())
    .lte("created_at", dateRange.end.toISOString());
}

function buildDailyRegistrations(
  profiles: { created_at: string | null }[],
  days: Date[],
): DailyRegistration[] {
  const counts = new Map(days.map((d) => [format(d, "yyyy-MM-dd"), 0]));

  for (const profile of profiles) {
    if (!profile.created_at) continue;
    const key = format(parseISO(profile.created_at), "yyyy-MM-dd");
    if (counts.has(key)) {
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }

  return days.map((d) => ({
    date: format(d, "MMM d"),
    count: counts.get(format(d, "yyyy-MM-dd")) ?? 0,
  }));
}

function buildUserGrowthTrend(
  profiles: { created_at: string | null }[],
  days: Date[],
): UserGrowthPoint[] {
  const daily = buildDailyRegistrations(profiles, days);
  let cumulative = 0;

  return daily.map((point) => {
    cumulative += point.count;
    return { date: point.date, total: cumulative };
  });
}

function buildTopRoutes(
  rides: { pickup_location: string | null; drop_location: string | null }[],
): RouteStat[] {
  const counts = new Map<string, number>();

  for (const ride of rides) {
    const pickup = ride.pickup_location?.trim() || "Unknown";
    const drop = ride.drop_location?.trim() || "Unknown";
    const key = `${pickup} → ${drop}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, TOP_ROUTES_LIMIT)
    .map(([route, count]) => ({ route, count }));
}

function buildTopLocations(rides: { pickup_location: string | null }[]): LocationStat[] {
  const counts = new Map<string, number>();

  for (const ride of rides) {
    const location = ride.pickup_location?.trim() || "Unknown";
    counts.set(location, (counts.get(location) ?? 0) + 1);
  }

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, TOP_LOCATIONS_LIMIT)
    .map(([location, count]) => ({ location, count }));
}

function buildPeakUsageHours(rides: { created_at: string | null }[]): HourlyUsage[] {
  const hours = Array.from({ length: 24 }, (_, hour) => ({
    hour: `${hour.toString().padStart(2, "0")}:00`,
    count: 0,
  }));

  for (const ride of rides) {
    if (!ride.created_at) continue;
    hours[new Date(ride.created_at).getHours()].count += 1;
  }

  return hours;
}

function getTrendDays(dateRange: AnalyticsDateRange): Date[] {
  return eachDayOfInterval({
    start: startOfDay(dateRange.start),
    end: startOfDay(dateRange.end),
  });
}

async function fetchAdminKpiMetrics(dateRange: AnalyticsDateRange): Promise<AdminKpiMetrics> {
  const [profilesResult, ridesResult] = await Promise.all([
    profilesInRangeQuery(dateRange, "created_at, is_active, id, active_days"),
    ridesInRangeQuery(dateRange, "status, owner_id, created_at"),
  ]);

  if (profilesResult.error) throw profilesResult.error;
  if (ridesResult.error) throw ridesResult.error;

  const profiles = profilesResult.data ?? [];
  const rides = ridesResult.data ?? [];

  const totalUsers = profiles.length;
  const activeUsers = profiles.filter((profile) => profile.is_active).length;
  const totalRides = rides.length;
  const activeRides = rides.filter((ride) => ride.status === "active").length;
  const completedRides = rides.filter((ride) => ride.status === "completed").length;
  const cancelledRides = rides.filter((ride) => ride.status === "cancelled").length;
  const rideCompletionRate =
    totalRides > 0 ? Math.round((completedRides / totalRides) * 1000) / 10 : 0;
  const averageRidesPerUser =
    totalUsers > 0 ? Math.round((totalRides / totalUsers) * 10) / 10 : 0;

  const activeUserIds = new Set<string>();

  for (const profile of profiles) {
    if (!profile.is_active) continue;

    const activeDays = (profile.active_days ?? []) as string[];
    const activeInRange = activeDays.some((day) => {
      try {
        return isWithinInterval(parseISO(day), {
          start: dateRange.start,
          end: dateRange.end,
        });
      } catch {
        return false;
      }
    });

    if (activeInRange) {
      activeUserIds.add(profile.id);
    }
  }

  for (const ride of rides) {
    if (ride.owner_id) {
      activeUserIds.add(ride.owner_id);
    }
  }

  return {
    totalUsers,
    activeUsers,
    totalRides,
    activeRides,
    completedRides,
    cancelledRides,
    rideCompletionRate,
    averageRidesPerUser,
    monthlyActiveUsers: activeUserIds.size,
  };
}

export function useAdminKpiMetrics(dateRange: AnalyticsDateRange) {
  return useQuery({
    queryKey: ["admin", "metrics", dateRange.startKey, dateRange.endKey],
    queryFn: () => fetchAdminKpiMetrics(dateRange),
    staleTime: 1000 * 60 * 2,
  });
}

export function useDailyRegistrations(dateRange: AnalyticsDateRange) {
  return useQuery({
    queryKey: ["admin", "daily-registrations", dateRange.startKey, dateRange.endKey],
    queryFn: async () => {
      const { data, error } = await profilesInRangeQuery(dateRange, "created_at");
      if (error) throw error;
      return buildDailyRegistrations(data ?? [], getTrendDays(dateRange));
    },
    staleTime: 1000 * 60 * 2,
  });
}

export function useUserGrowth(dateRange: AnalyticsDateRange) {
  return useQuery({
    queryKey: ["admin", "user-growth", dateRange.startKey, dateRange.endKey],
    queryFn: async () => {
      const { data, error } = await profilesInRangeQuery(dateRange, "created_at");
      if (error) throw error;
      return buildUserGrowthTrend(data ?? [], getTrendDays(dateRange));
    },
    staleTime: 1000 * 60 * 2,
  });
}

export function useRideStatistics(dateRange: AnalyticsDateRange) {
  return useQuery({
    queryKey: ["admin", "ride-statistics", dateRange.startKey, dateRange.endKey],
    queryFn: async () => {
      const { data, error } = await ridesInRangeQuery(dateRange, "status");
      if (error) throw error;
      const rides = data ?? [];
      const activeRides = rides.filter((ride) => ride.status === "active").length;
      const completedRides = rides.filter((ride) => ride.status === "completed").length;
      const cancelledRides = rides.filter((ride) => ride.status === "cancelled").length;

      return [
        { status: "Active", count: activeRides, fill: "var(--chart-1)" },
        { status: "Completed", count: completedRides, fill: "var(--chart-2)" },
        { status: "Cancelled", count: cancelledRides, fill: "var(--chart-3)" },
      ] satisfies RideStatPoint[];
    },
    staleTime: 1000 * 60 * 2,
  });
}

export function useActiveRoutes(dateRange: AnalyticsDateRange) {
  return useQuery({
    queryKey: ["admin", "active-routes", dateRange.startKey, dateRange.endKey],
    queryFn: async () => {
      const { data, error } = await ridesInRangeQuery(
        dateRange,
        "pickup_location, drop_location",
      );
      if (error) throw error;
      return buildTopRoutes(data ?? []);
    },
    staleTime: 1000 * 60 * 2,
  });
}

export function useTopLocations(dateRange: AnalyticsDateRange) {
  return useQuery({
    queryKey: ["admin", "top-locations", dateRange.startKey, dateRange.endKey],
    queryFn: async () => {
      const { data, error } = await ridesInRangeQuery(dateRange, "pickup_location");
      if (error) throw error;
      return buildTopLocations(data ?? []);
    },
    staleTime: 1000 * 60 * 2,
  });
}

export function usePeakHours(dateRange: AnalyticsDateRange) {
  return useQuery({
    queryKey: ["admin", "peak-hours", dateRange.startKey, dateRange.endKey],
    queryFn: async () => {
      const { data, error } = await ridesInRangeQuery(dateRange, "created_at");
      if (error) throw error;
      return buildPeakUsageHours(data ?? []);
    },
    staleTime: 1000 * 60 * 2,
  });
}
