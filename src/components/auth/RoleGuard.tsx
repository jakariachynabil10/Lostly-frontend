"use client";

import React, { ReactNode } from "react";
import { useAuth, useRole } from "../../context/AuthContext";
import { UserRole } from "../../types";

interface RoleGuardProps {
  allowedRoles: readonly UserRole[];
  children: ReactNode;
  fallback?: ReactNode;
}

export function RoleGuard({
  allowedRoles,
  children,
  fallback = (
    <p role="alert" className="p-6 text-center text-sm text-slate-700">
      You do not have permission to view this content.
    </p>
  ),
}: RoleGuardProps) {
  const { loading } = useAuth();
  const role = useRole();

  if (loading) {
    return (
      <p role="status" className="p-6 text-center text-sm text-slate-600">
        Checking access...
      </p>
    );
  }

  return role && allowedRoles.includes(role) ? <>{children}</> : <>{fallback}</>;
}
