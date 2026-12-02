"use client";

import { useEffect, useState } from "react";
import { AdminStats, StaffOverview } from "../../types";
import { getAdminStats, getStaffOverview } from "../../lib/staff-api";

interface StaffDashboardProps {
  adminOnly?: boolean;
}

const staffCards: Array<{ key: keyof StaffOverview; label: string }> = [
  { key: "openActivities", label: "Open suspicious activities" },
  { key: "highRiskActivities", label: "High-risk activities" },
  { key: "flaggedClaims", label: "Flagged claims" },
  { key: "reportsLast24h", label: "Reports in the last 24 hours" },
  { key: "pendingClaims", label: "Pending claims" },
];

const adminCards: Array<{ key: keyof AdminStats; label: string }> = [
  { key: "totalUsers", label: "Total users" },
  { key: "activeUsers", label: "Active users" },
  { key: "lostReports", label: "Lost reports" },
  { key: "foundReports", label: "Found reports" },
  { key: "possibleMatches", label: "Possible matches" },
  { key: "pendingClaims", label: "Pending claims" },
  { key: "successfulRecoveries", label: "Successful recoveries" },
  { key: "potentialFraudUsers", label: "Potential-fraud users" },
  { key: "confirmedFraudUsers", label: "Confirmed-fraud users" },
  { key: "openSuspiciousActivities", label: "Open suspicious activities" },
];

function getMetrics<T extends object, K extends keyof T>(
  data: T,
  cards: Array<{ key: K; label: string }>,
) {
  return cards.map(({ key, label }) => ({ label, value: data[key] }));
}

export function StaffDashboard({ adminOnly = false }: StaffDashboardProps) {
  const [metrics, setMetrics] = useState<Array<{ label: string; value: number }> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const handleError = () => {
      if (active) {
        setError("Dashboard data could not be loaded. Please try again.");
      }
    };
    const handleComplete = () => {
      if (active) setLoading(false);
    };
    if (adminOnly) {
      getAdminStats()
        .then((result) => {
          if (active) setMetrics(getMetrics(result, adminCards));
        })
        .catch(handleError)
        .finally(handleComplete);
    } else {
      getStaffOverview()
        .then((result) => {
          if (active) setMetrics(getMetrics(result, staffCards));
        })
        .catch(handleError)
        .finally(handleComplete);
    }
    return () => {
      active = false;
    };
  }, [adminOnly]);

  return (
    <main>
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-900">
          {adminOnly ? "Admin overview" : "Staff overview"}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Current operational counts from Lostly.
        </p>
      </div>
      {loading ? (
        <div
          aria-label="Loading dashboard"
          className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
        >
          {(adminOnly ? adminCards : staffCards).map(({ key }) => (
            <div
              key={key}
              className="h-28 animate-pulse rounded-xl border border-slate-200 bg-white"
            />
          ))}
        </div>
      ) : error ? (
        <p role="alert" className="rounded-lg bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </p>
      ) : metrics ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {metrics.map(({ label, value }) => (
            <article
              key={label}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <p className="text-sm text-slate-600">{label}</p>
              <p className="mt-3 text-3xl font-semibold tabular-nums text-slate-900">
                {value}
              </p>
            </article>
          ))}
        </div>
      ) : null}
    </main>
  );
}
