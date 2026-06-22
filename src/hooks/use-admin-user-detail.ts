/* eslint-disable @typescript-eslint/no-explicit-any */
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";

export type AdminUserDetail = {
  id: string;
  name: string | null;
  email: string | null;
  phone: string | null;
  plan: string | null;
  role: string | null;
  is_active: boolean | null;
  created_at: string | null;
};

export type AdminUserRideMetrics = {
  totalRides: number;
  activeRides: number;
  completedRides: number;
  cancelledRides: number;
};

export type AdminUserDetailData = {
  user: AdminUserDetail;
  rideMetrics: AdminUserRideMetrics;
};

const USER_SELECT = "id, name, email, phone, plan, role, is_active, created_at";

function countByStatus(rides: { status: string | null }[], status: string): number {
  return rides.filter((ride) => ride.status === status).length;
}

export function useAdminUserDetail(userId: string) {
  return useQuery({
    queryKey: ["admin", "users", userId, "detail"],
    queryFn: async (): Promise<AdminUserDetailData> => {
      const [profileResult, ridesResult] = await Promise.all([
        (supabase as any).from("profiles").select(USER_SELECT).eq("id", userId).single(),
        (supabase as any).from("ride_posts").select("status").eq("owner_id", userId),
      ]);

      if (profileResult.error) throw profileResult.error;
      if (ridesResult.error) throw ridesResult.error;

      const rides = (ridesResult.data ?? []) as { status: string | null }[];

      return {
        user: profileResult.data as AdminUserDetail,
        rideMetrics: {
          totalRides: rides.length,
          activeRides: countByStatus(rides, "active"),
          completedRides: countByStatus(rides, "completed"),
          cancelledRides: countByStatus(rides, "cancelled"),
        },
      };
    },
    enabled: Boolean(userId),
  });
}
