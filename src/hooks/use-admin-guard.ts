import { useEffect } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth-provider";
import { useProfile } from "@/hooks/use-profile";

export function useAdminGuard() {
  const { user, loading: authLoading } = useAuth();
  const { profile, isLoading: profileLoading } = useProfile();
  const navigate = useNavigate();

  const isLoading = authLoading || profileLoading;
  const isAdmin = !!user && profile?.role === "admin";

  useEffect(() => {
    if (isLoading) return;

    if (!user) {
      navigate({ to: "/login" });
      return;
    }

    if (!isAdmin) {
      navigate({ to: "/" });
    }
  }, [user, isAdmin, isLoading, navigate]);

  return { isLoading, isAdmin, user, profile };
}
