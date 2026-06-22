/* eslint-disable @typescript-eslint/no-explicit-any */
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export type RideStatusTab = "active" | "completed" | "cancelled";

export type AdminRide = {
  id: string;
  owner_id: string | null;
  driver_name: string | null;
  pickup_location: string | null;
  drop_location: string | null;
  ride_type: string | null;
  vehicle_type: string | null;
  seats: number | null;
  journey_date: string | null;
  status: string | null;
  created_at: string | null;
};

export type AdminRidesFilters = {
  search: string;
  status: RideStatusTab;
  page: number;
  pageSize: number;
};

const RIDE_SELECT =
  "id, owner_id, ride_type, pickup_location, drop_location, vehicle_type, seats, journey_date, status, created_at, profiles:owner_id(name)";

type RideRow = {
  id: string;
  owner_id: string | null;
  ride_type: string | null;
  pickup_location: string | null;
  drop_location: string | null;
  vehicle_type: string | null;
  seats: number | null;
  journey_date: string | null;
  status: string | null;
  created_at: string | null;
  profiles: { name: string | null } | null;
};

function mapRide(row: RideRow): AdminRide {
  return {
    id: row.id,
    owner_id: row.owner_id,
    driver_name: row.profiles?.name ?? null,
    pickup_location: row.pickup_location,
    drop_location: row.drop_location,
    ride_type: row.ride_type,
    vehicle_type: row.vehicle_type,
    seats: row.seats,
    journey_date: row.journey_date,
    status: row.status,
    created_at: row.created_at,
  };
}

export function useAdminRides(filters: AdminRidesFilters) {
  const { search, status, page, pageSize } = filters;

  const query = useQuery({
    queryKey: ["admin", "rides", search, status, page, pageSize],
    queryFn: async () => {
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;

      let request = (supabase as any)
        .from("ride_posts")
        .select(RIDE_SELECT, { count: "exact" })
        .eq("status", status)
        .order("created_at", { ascending: false })
        .range(from, to);

      const trimmedSearch = search.trim();
      if (trimmedSearch) {
        request = request.or(
          `pickup_location.ilike.%${trimmedSearch}%,drop_location.ilike.%${trimmedSearch}%`,
        );
      }

      const { data, error, count } = await request;

      if (error) throw error;

      return {
        rides: ((data ?? []) as RideRow[]).map(mapRide),
        total: count ?? 0,
      };
    },
  });

  const totalPages = Math.max(1, Math.ceil((query.data?.total ?? 0) / pageSize));

  return {
    rides: query.data?.rides ?? [],
    total: query.data?.total ?? 0,
    totalPages,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  };
}
