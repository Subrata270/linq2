/* eslint-disable @typescript-eslint/no-explicit-any */
import { useQuery } from "@tanstack/react-query";
import { eachDayOfInterval, format, parseISO, startOfDay, subDays } from "date-fns";
import { supabase } from "@/lib/supabase";

export type AdminAnalyticsMetrics = {
  totalUsers: number;
  activeUsers: number;
  totalRides: number;
  activeRides: number;
  completedRides: number;
  cancelledRides: number;
  rideCompletionRate: number;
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

export type HourlyUsage = {
  hour: string;
  count: number;
};

export type AdminAnalyticsData = {
  metrics: AdminAnalyticsMetrics;
  dailyRegistrations: DailyRegistration[];
  userGrowthTrend: UserGrowthPoint[];
  rideStatistics: RideStatPoint[];
  topRoutes: RouteStat[];
  peakUsageHours: HourlyUsage[];
};

const TREND_DAYS = 30;
const TOP_ROUTES_LIMIT = 8;

async function countTable(
  table: string,
  filters?: { column: string; value: unknown }[],
): Promise<number> {
  let request = (supabase as any).from(table).select("*", { count: "exact", head: true });

  for (const filter of filters ?? []) {
    request = request.eq(filter.column, filter.value);
  }

  const { count, error } = await request;
  if (error) throw error;
  return count ?? 0;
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
  const registrationsBeforeWindow = profiles.filter((profile) => {
    if (!profile.created_at) return false;
    return parseISO(profile.created_at) < days[0];
  }).length;

  const daily = buildDailyRegistrations(profiles, days);
  let cumulative = registrationsBeforeWindow;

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

async function fetchAdminAnalytics(): Promise<AdminAnalyticsData> {
  const end = startOfDay(new Date());
  const start = subDays(end, TREND_DAYS - 1);
  const trendDays = eachDayOfInterval({ start, end });

  const [
    totalUsers,
    activeUsers,
    totalRides,
    activeRides,
    completedRides,
    cancelledRides,
    profilesResult,
    trendProfilesResult,
    ridesResult,
  ] = await Promise.all([
    countTable("profiles"),
    countTable("profiles", [{ column: "is_active", value: true }]),
    countTable("ride_posts"),
    countTable("ride_posts", [{ column: "status", value: "active" }]),
    countTable("ride_posts", [{ column: "status", value: "completed" }]),
    countTable("ride_posts", [{ column: "status", value: "cancelled" }]),
    supabase.from("profiles").select("created_at"),
    supabase
      .from("profiles")
      .select("created_at")
      .gte("created_at", start.toISOString()),
    supabase.from("ride_posts").select("pickup_location, drop_location, created_at, status"),
  ]);

  if (profilesResult.error) throw profilesResult.error;
  if (trendProfilesResult.error) throw trendProfilesResult.error;
  if (ridesResult.error) throw ridesResult.error;

  const allProfiles = profilesResult.data ?? [];
  const trendProfiles = trendProfilesResult.data ?? [];
  const rides = ridesResult.data ?? [];

  const rideCompletionRate =
    totalRides > 0 ? Math.round((completedRides / totalRides) * 1000) / 10 : 0;

  return {
    metrics: {
      totalUsers,
      activeUsers,
      totalRides,
      activeRides,
      completedRides,
      cancelledRides,
      rideCompletionRate,
    },
    dailyRegistrations: buildDailyRegistrations(trendProfiles, trendDays),
    userGrowthTrend: buildUserGrowthTrend(allProfiles, trendDays),
    rideStatistics: [
      { status: "Active", count: activeRides, fill: "var(--chart-1)" },
      { status: "Completed", count: completedRides, fill: "var(--chart-2)" },
      { status: "Cancelled", count: cancelledRides, fill: "var(--chart-3)" },
    ],
    topRoutes: buildTopRoutes(rides),
    peakUsageHours: buildPeakUsageHours(rides),
  };
}

export function useAdminAnalytics() {
  const query = useQuery({
    queryKey: ["admin", "analytics"],
    queryFn: fetchAdminAnalytics,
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
