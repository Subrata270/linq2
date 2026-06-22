/* eslint-disable @typescript-eslint/no-explicit-any */
import { useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import { supabase } from "@/lib/supabase";
import { downloadCsv, generateCsv } from "@/lib/csv";

const FETCH_PAGE_SIZE = 1000;

type ProfileRow = {
  name: string | null;
  email: string | null;
  phone: string | null;
  plan: string | null;
  role: string | null;
  is_active: boolean | null;
  created_at: string | null;
};

type RideReportRow = {
  pickup_location: string | null;
  drop_location: string | null;
  ride_type: string | null;
  vehicle_type: string | null;
  seats: number | null;
  status: string | null;
  journey_date: string | null;
  created_at: string | null;
  profiles: { name: string | null } | null;
};

function formatDate(value: string | null): string {
  if (!value) return "";
  try {
    return format(new Date(value), "MMM d, yyyy");
  } catch {
    return value;
  }
}

function formatActiveStatus(isActive: boolean | null): string {
  if (isActive === null) return "";
  return isActive ? "Active" : "Inactive";
}

async function fetchAllProfiles(): Promise<ProfileRow[]> {
  const all: ProfileRow[] = [];
  let from = 0;

  while (true) {
    const { data, error } = await (supabase as any)
      .from("profiles")
      .select("name, email, phone, plan, role, is_active, created_at")
      .order("created_at", { ascending: false })
      .range(from, from + FETCH_PAGE_SIZE - 1);

    if (error) throw error;

    const batch = (data ?? []) as ProfileRow[];
    all.push(...batch);

    if (batch.length < FETCH_PAGE_SIZE) break;
    from += FETCH_PAGE_SIZE;
  }

  return all;
}

async function fetchAllRides(): Promise<RideReportRow[]> {
  const all: RideReportRow[] = [];
  let from = 0;

  while (true) {
    const { data, error } = await (supabase as any)
      .from("ride_posts")
      .select(
        "pickup_location, drop_location, ride_type, vehicle_type, seats, status, journey_date, created_at, profiles:owner_id(name)",
      )
      .order("created_at", { ascending: false })
      .range(from, from + FETCH_PAGE_SIZE - 1);

    if (error) throw error;

    const batch = (data ?? []) as RideReportRow[];
    all.push(...batch);

    if (batch.length < FETCH_PAGE_SIZE) break;
    from += FETCH_PAGE_SIZE;
  }

  return all;
}

function exportUsersCsv(profiles: ProfileRow[]): void {
  const headers = [
    "Name",
    "Email",
    "Phone",
    "Plan",
    "Role",
    "Active Status",
    "Created Date",
  ];

  const rows = profiles.map((profile) => [
    profile.name ?? "",
    profile.email ?? "",
    profile.phone ?? "",
    profile.plan ?? "",
    profile.role ?? "",
    formatActiveStatus(profile.is_active),
    formatDate(profile.created_at),
  ]);

  const csv = generateCsv(headers, rows);
  const filename = `users-report-${format(new Date(), "yyyy-MM-dd")}.csv`;
  downloadCsv(csv, filename);
}

function exportRidesCsv(rides: RideReportRow[]): void {
  const headers = [
    "Driver Name",
    "Pickup Location",
    "Drop Location",
    "Ride Type",
    "Vehicle Type",
    "Seats",
    "Status",
    "Journey Date",
    "Created Date",
  ];

  const rows = rides.map((ride) => [
    ride.profiles?.name ?? "",
    ride.pickup_location ?? "",
    ride.drop_location ?? "",
    ride.ride_type ?? "",
    ride.vehicle_type ?? "",
    ride.seats != null ? String(ride.seats) : "",
    ride.status ?? "",
    formatDate(ride.journey_date),
    formatDate(ride.created_at),
  ]);

  const csv = generateCsv(headers, rows);
  const filename = `rides-report-${format(new Date(), "yyyy-MM-dd")}.csv`;
  downloadCsv(csv, filename);
}

export function useExportUsersReport() {
  return useMutation({
    mutationFn: async () => {
      const profiles = await fetchAllProfiles();
      exportUsersCsv(profiles);
      return profiles.length;
    },
  });
}

export function useExportRidesReport() {
  return useMutation({
    mutationFn: async () => {
      const rides = await fetchAllRides();
      exportRidesCsv(rides);
      return rides.length;
    },
  });
}
