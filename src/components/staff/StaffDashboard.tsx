"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Activity, AlertTriangle, CheckCircle2, FileText, GitCompareArrows, ShieldAlert, ShieldCheck, Users } from "lucide-react";
import { AdminStats, StaffOverview } from "../../types";
import { getAdminStats, getStaffOverview } from "../../lib/staff-api";
import { StaffErrorState, StaffSkeleton } from "./StaffStates";
import { PageHeader, StatCard } from "./StaffKit";

interface StaffDashboardProps { adminOnly?: boolean }

const staffCards: Array<{ key: keyof StaffOverview; label: string; icon: typeof Activity; tone: "blue" | "purple" | "yellow" | "green" | "orange" }> = [
  { key: "openActivities", label: "Open suspicious activities", icon: Activity, tone: "blue" },
  { key: "highRiskActivities", label: "High-risk activities", icon: AlertTriangle, tone: "orange" },
  { key: "flaggedClaims", label: "Flagged claims", icon: ShieldAlert, tone: "purple" },
  { key: "reportsLast24h", label: "Reports in the last 24 hours", icon: FileText, tone: "green" },
  { key: "pendingClaims", label: "Pending claims", icon: CheckCircle2, tone: "yellow" },
];

const adminCards: Array<{ key: keyof AdminStats; label: string; icon: typeof Activity; tone: "blue" | "purple" | "yellow" | "green" | "orange" }> = [
  { key: "totalUsers", label: "Total users", icon: Users, tone: "blue" },
  { key: "activeUsers", label: "Active users", icon: Users, tone: "purple" },
  { key: "lostReports", label: "Lost reports", icon: FileText, tone: "orange" },
  { key: "foundReports", label: "Found reports", icon: FileText, tone: "green" },
  { key: "possibleMatches", label: "Possible matches", icon: GitCompareArrows, tone: "blue" },
  { key: "pendingClaims", label: "Pending claims", icon: CheckCircle2, tone: "yellow" },
  { key: "successfulRecoveries", label: "Successful recoveries", icon: ShieldCheck, tone: "green" },
  { key: "potentialFraudUsers", label: "Potential-fraud users", icon: ShieldAlert, tone: "orange" },
  { key: "confirmedFraudUsers", label: "Confirmed-fraud users", icon: ShieldAlert, tone: "purple" },
  { key: "openSuspiciousActivities", label: "Open suspicious activities", icon: Activity, tone: "blue" },
];

type Metric = { label: string; value: number; icon: typeof Activity; tone: "blue" | "purple" | "yellow" | "green" | "orange" };
type Attention = { label: string; value: number; href: string };

export function StaffDashboard({ adminOnly = false }: StaffDashboardProps) {
  const [metrics, setMetrics] = useState<Metric[] | null>(null);
  const [attention, setAttention] = useState<Attention[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);

  const load = useCallback(() => {
    let active = true;
    setLoading(true);
    setError(null);
    const build = <T extends object>(data: T, cards: Array<{ key: keyof T; label: string; icon: typeof Activity; tone: Metric["tone"] }>): Metric[] =>
      cards.map(({ key, label, icon, tone }) => ({ label, value: Number(data[key]), icon, tone }));

    const handle = <T extends object>(data: T, cards: Array<{ key: keyof T; label: string; icon: typeof Activity; tone: Metric["tone"] }>, routes: Record<string, string>) => {
      const nextMetrics = build(data, cards);
      if (!active) return;
      setMetrics(nextMetrics);
      setAttention(nextMetrics.filter(({ label, value }) => value > 0 && routes[label]).map(({ label, value }) => ({ label, value, href: routes[label] })));
      setLoading(false);
    };
    const failed = () => { if (active) { setError("Dashboard data could not be loaded. Please try again."); setLoading(false); } };

    if (adminOnly) {
      getAdminStats().then((data) => handle(data, adminCards, {
        "Pending claims": "/admin/claims",
        "Potential-fraud users": "/admin/trust-safety",
        "Confirmed-fraud users": "/admin/trust-safety",
        "Open suspicious activities": "/admin/suspicious-activities",
      })).catch(failed);
    } else {
      getStaffOverview().then((data) => handle(data, staffCards, {
        "Open suspicious activities": "/moderator/suspicious-activities",
        "High-risk activities": "/moderator/suspicious-activities",
        "Flagged claims": "/moderator/claims",
        "Reports in the last 24 hours": "/moderator/reports",
        "Pending claims": "/moderator/claims",
      })).catch(failed);
    }
    return () => { active = false; };
  }, [adminOnly]);

  useEffect(() => load(), [load, retry]);

  return (
    <main>
      <PageHeader title={adminOnly ? "Admin overview" : "Moderator overview"} description={adminOnly ? "Current operational counts from Lostly." : "A focused view of today’s moderation queue."} />
      {loading ? <div aria-label="Loading dashboard" className={`grid gap-4 ${adminOnly ? "sm:grid-cols-2 xl:grid-cols-4" : "sm:grid-cols-2 xl:grid-cols-3"}`}>
        {(adminOnly ? adminCards : staffCards).map(({ key }) => <div key={key} className="staff-card h-[132px] animate-pulse bg-[#F1F4F9]" />)}
      </div> : error ? <StaffErrorState message={error} onRetry={() => setRetry((value) => value + 1)} /> : metrics && <>
        <div className={`grid gap-4 ${adminOnly ? "sm:grid-cols-2 xl:grid-cols-4" : "sm:grid-cols-2 xl:grid-cols-3"}`}>
          {metrics.map(({ label, value, icon, tone }) => <StatCard key={label} label={label} value={value} icon={icon} tone={tone} />)}
        </div>
        {attention.length > 0 && <section aria-labelledby="needs-attention-title" className="staff-card mt-6 p-5">
          <h3 id="needs-attention-title" className="text-lg font-semibold text-[#202224]">Needs attention</h3>
          <ul className="mt-3 divide-y divide-[#E6E9F0]">
            {attention.map(({ label, value, href }) => <li key={`${label}-${href}`}><Link href={href} className="flex min-h-12 items-center justify-between gap-4 py-2 text-sm text-[#384252] hover:text-[#244B9F]"><span>{label}</span><span className="rounded-full bg-[#EAF0FF] px-3 py-1 font-bold tabular-nums text-[#244B9F]">{value}</span></Link></li>)}
          </ul>
        </section>}
      </>}
    </main>
  );
}
