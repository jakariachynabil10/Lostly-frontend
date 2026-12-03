"use client";

import Link from "next/link";
import { ReactNode } from "react";
import {
  ClipboardList,
  LayoutDashboard,
  Shield,
  Users,
  ShieldAlert,
  Scale,
  Tags,
  FileText,
  MessageSquare,
  GitCompareArrows,
  ChartNoAxesCombined,
  Settings,
} from "lucide-react";
import { RoleGuard } from "../auth/RoleGuard";
import { UserRole } from "../../types";

interface StaffShellProps {
  children: ReactNode;
  adminOnly?: boolean;
}

export function StaffShell({ children, adminOnly = false }: StaffShellProps) {
  const allowedRoles: readonly UserRole[] = adminOnly
    ? ["ADMIN"]
    : ["MODERATOR", "ADMIN"];
  const title = adminOnly ? "Admin Panel" : "Moderator Panel";

  return (
    <RoleGuard allowedRoles={allowedRoles}>
      <div className="mx-auto flex w-full max-w-7xl flex-1 gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <aside
          aria-label={`${title} navigation`}
          className="hidden w-60 shrink-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:block"
        >
          <div className="mb-5 flex items-center gap-2 px-2">
            <Shield aria-hidden="true" className="h-5 w-5 text-indigo-600" />
            <h1 className="font-semibold text-slate-900">{title}</h1>
          </div>
          <nav className="space-y-1">
            <Link
              href={adminOnly ? "/admin" : "/moderator"}
              className="flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700"
            >
              <LayoutDashboard aria-hidden="true" className="h-4 w-4" />
              Overview
            </Link>
            <Link
              href={adminOnly ? "/admin/reports" : "/moderator/reports"}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <FileText aria-hidden="true" className="h-4 w-4" />
              Reports
            </Link>
            <Link
              href={adminOnly ? "/admin/claims" : "/moderator/claims"}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <MessageSquare aria-hidden="true" className="h-4 w-4" />
              Claims
            </Link>
            <Link
              href={adminOnly ? "/admin/users" : "/moderator/users"}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <Users aria-hidden="true" className="h-4 w-4" />
              Users
            </Link>
            <Link
              href={adminOnly ? "/admin/suspicious-activities" : "/moderator/suspicious-activities"}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <ShieldAlert aria-hidden="true" className="h-4 w-4" />
              Suspicious activity
            </Link>
            <Link
              href={adminOnly ? "/admin/trust-safety" : "/moderator/trust-safety"}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <Scale aria-hidden="true" className="h-4 w-4" />
              Trust &amp; safety
            </Link>
            {adminOnly && (
              <Link
                href="/admin/matches"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <GitCompareArrows aria-hidden="true" className="h-4 w-4" />
                Matches
              </Link>
            )}
            {adminOnly && (
              <Link
                href="/admin/analytics"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <ChartNoAxesCombined aria-hidden="true" className="h-4 w-4" />
                Analytics
              </Link>
            )}
            {adminOnly && (
              <Link
                href="/admin/settings"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <Settings aria-hidden="true" className="h-4 w-4" />
                Settings
              </Link>
            )}
            {adminOnly && (
              <Link
                href="/admin/audit-logs"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <ClipboardList aria-hidden="true" className="h-4 w-4" />
                Audit logs
              </Link>
            )}
            {adminOnly && (
              <Link
                href="/admin/categories"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
              >
                <Tags aria-hidden="true" className="h-4 w-4" />
                Categories
              </Link>
            )}
          </nav>
        </aside>
        <section className="min-w-0 flex-1">{children}</section>
      </div>
    </RoleGuard>
  );
}
