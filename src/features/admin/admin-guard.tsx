"use client";

import { ShieldAlert } from "lucide-react";

import { EmptyState } from "@/components/shared/empty-state";
import { useAuth } from "@/providers/auth-provider";

interface AdminGuardProps {
  children: React.ReactNode;
  superAdminOnly?: boolean;
}

export function AdminGuard({ children, superAdminOnly = false }: AdminGuardProps) {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
  const isSuperAdmin = user?.role === "SUPER_ADMIN";
  const allowed = superAdminOnly ? isSuperAdmin : isAdmin;

  if (!allowed) {
    return (
      <EmptyState
        icon={ShieldAlert}
        title="Access denied"
        description={
          superAdminOnly
            ? "This area is restricted to super administrators."
            : "This area is restricted to administrators."
        }
        className="mx-auto mt-10 max-w-md"
      />
    );
  }

  return <>{children}</>;
}
