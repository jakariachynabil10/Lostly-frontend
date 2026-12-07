"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useQuery } from "@tanstack/react-query";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AdminAnalytics, getAdminAnalytics } from "../../lib/staff-api";
import { EmptyState } from "./EmptyState";
import { StaffErrorState, StaffSkeleton } from "./StaffStates";

const colors = {
  lost: "#b42318",
  found: "#1f7a4d",
  recoveries: "#1b6b73",
  category: "#10243a",
  location: "#4a5b6b",
  claim: "#f2c230",
  trust: "#1b6b73",
  low: "#1f7a4d",
  medium: "#4a5b6b",
  high: "#b42318",
};

function hasValue(rows: Array<Record<string, string | number>>, fields: string[]) {
  return rows.some((row) => fields.some((field) => Number(row[field]) > 0));
}

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-hairline bg-white p-5">
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      {children}
    </section>
  );
}

function AnalyticsCharts({ data }: { data: AdminAnalytics }) {
  const reports = data.reportsPerMonth as Array<Record<string, string | number>>;
  const recoveries = data.recoveriesPerMonth as Array<Record<string, string | number>>;
  const categories = data.topCategories as Array<Record<string, string | number>>;
  const claims = data.claimStats.byStatus.map((row) => ({
    status: row.status.replaceAll("_", " "),
    count: row.count,
  }));
  const trust = data.trustStatusDistribution.map((row) => ({
    status: row.status.replaceAll("_", " "),
    count: row.count,
  }));
  const suspicious = data.suspiciousActivityTrend.reduce<
    Array<{ week: string; LOW: number; MEDIUM: number; HIGH: number }>
  >((rows, entry) => {
    const row = rows.find((item) => item.week === entry.week);
    if (row) {
      if (entry.risk === "LOW") row.LOW = entry.count;
      else if (entry.risk === "MEDIUM") row.MEDIUM = entry.count;
      else if (entry.risk === "HIGH") row.HIGH = entry.count;
    } else {
      rows.push({
        week: entry.week,
        LOW: entry.risk === "LOW" ? entry.count : 0,
        MEDIUM: entry.risk === "MEDIUM" ? entry.count : 0,
        HIGH: entry.risk === "HIGH" ? entry.count : 0,
      });
    }
    return rows;
  }, []);

  return (
    <div className="mt-6 grid gap-5 xl:grid-cols-2">
      <ChartCard title="Reports per month">
        {hasValue(reports, ["lost", "found"]) ? (
          <>
            <div role="img" aria-label="Monthly lost and found report counts" className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.reportsPerMonth}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="lost" name="Lost reports" fill={colors.lost} />
                  <Bar dataKey="found" name="Found reports" fill={colors.found} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-sm text-slate-600">Legend: Lost reports · Found reports</p>
            <table className="mt-3 w-full text-left text-sm"><thead><tr><th>Month</th><th>Lost</th><th>Found</th></tr></thead><tbody>{data.reportsPerMonth.map((row) => <tr key={row.month}><td>{row.month}</td><td>{row.lost}</td><td>{row.found}</td></tr>)}</tbody></table>
          </>
        ) : <EmptyState title="No report data" description="No reports were recorded in this period." />}
      </ChartCard>

      <ChartCard title="Recoveries per month">
        {hasValue(recoveries, ["recoveries"]) ? (
          <>
            <div role="img" aria-label="Monthly completed recovery counts" className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.recoveriesPerMonth}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="recoveries" name="Recoveries" fill={colors.recoveries} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-sm text-slate-600">Legend: Completed recoveries</p>
            <table className="mt-3 w-full text-left text-sm"><thead><tr><th>Month</th><th>Recoveries</th></tr></thead><tbody>{data.recoveriesPerMonth.map((row) => <tr key={row.month}><td>{row.month}</td><td>{row.recoveries}</td></tr>)}</tbody></table>
          </>
        ) : <EmptyState title="No recovery data" description="No completed recoveries were recorded in this period." />}
      </ChartCard>

      <ChartCard title="Top categories">
        {categories.length ? (
          <>
            <div role="img" aria-label="Top report categories by count" className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.topCategories} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" allowDecimals={false} />
                  <YAxis type="category" dataKey="name" width={120} />
                  <Tooltip />
                  <Bar dataKey="count" name="Reports" fill={colors.category} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-sm text-slate-600">Legend: Reports by category</p>
            <table className="mt-3 w-full text-left text-sm"><thead><tr><th>Category</th><th>Reports</th></tr></thead><tbody>{data.topCategories.map((row) => <tr key={row.name}><td>{row.name}</td><td>{row.count}</td></tr>)}</tbody></table>
          </>
        ) : <EmptyState title="No category data" description="No categories have report activity in this period." />}
      </ChartCard>

      <ChartCard title="Top locations">
        {data.topLocations.length ? (
          <>
            <div role="img" aria-label="Top report locations by count" className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.topLocations} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" allowDecimals={false} />
                  <YAxis type="category" dataKey="location" width={120} />
                  <Tooltip />
                  <Bar dataKey="count" name="Reports" fill={colors.location} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-sm text-slate-600">Legend: Reports by normalized location</p>
            <table className="mt-3 w-full text-left text-sm"><thead><tr><th>Location</th><th>Reports</th></tr></thead><tbody>{data.topLocations.map((row) => <tr key={row.location}><td>{row.location}</td><td>{row.count}</td></tr>)}</tbody></table>
          </>
        ) : <EmptyState title="No location data" description="No report locations are available in this period." />}
      </ChartCard>

      <ChartCard title="Claims by status">
        {claims.length ? (
          <>
            <div role="img" aria-label="Claim counts grouped by status" className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={claims}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="status" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" name="Claims" fill={colors.claim} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-sm text-slate-600">Legend: Claims per status</p>
            <p className="mt-2 text-sm text-slate-700">Approval rate: {data.claimStats.approvalRate}% · Average hours to completion: {data.claimStats.averageHoursToCompletion.toFixed(1)}</p>
            <table className="mt-3 w-full text-left text-sm"><thead><tr><th>Status</th><th>Claims</th></tr></thead><tbody>{claims.map((row) => <tr key={row.status}><td>{row.status}</td><td>{row.count}</td></tr>)}</tbody></table>
          </>
        ) : <EmptyState title="No claim data" description="No claims were recorded in this period." />}
      </ChartCard>

      <ChartCard title="Trust status distribution">
        {trust.length ? (
          <>
            <div role="img" aria-label="User trust status distribution" className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={trust}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="status" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="count" name="Users" fill={colors.trust} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-sm text-slate-600">Legend: Users by trust status</p>
            <table className="mt-3 w-full text-left text-sm"><thead><tr><th>Status</th><th>Users</th></tr></thead><tbody>{trust.map((row) => <tr key={row.status}><td>{row.status}</td><td>{row.count}</td></tr>)}</tbody></table>
          </>
        ) : <EmptyState title="No trust data" description="Trust status counts are empty." />}
      </ChartCard>

      <ChartCard title="Suspicious activity trend by week">
        {hasValue(suspicious, ["LOW", "MEDIUM", "HIGH"]) ? (
          <>
            <div role="img" aria-label="Weekly suspicious activity counts by risk level" className="mt-4 h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={suspicious}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Legend />
                  <Line dataKey="LOW" name="Low risk" stroke={colors.low} />
                  <Line dataKey="MEDIUM" name="Medium risk" stroke={colors.medium} />
                  <Line dataKey="HIGH" name="High risk" stroke={colors.high} />
                </LineChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-2 text-sm text-slate-600">Legend: Low · Medium · High risk</p>
            <table className="mt-3 w-full text-left text-sm"><thead><tr><th>Week</th><th>Low</th><th>Medium</th><th>High</th></tr></thead><tbody>{suspicious.map((row) => <tr key={row.week}><td>{row.week}</td><td>{row.LOW}</td><td>{row.MEDIUM}</td><td>{row.HIGH}</td></tr>)}</tbody></table>
          </>
        ) : <EmptyState title="No suspicious activity data" description="No activity was recorded in this period." />}
      </ChartCard>
    </div>
  );
}

export function AdminAnalyticsPage() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const requestedRange = searchParams.get("range");
  const range = requestedRange === "90d" || requestedRange === "365d" ? requestedRange : "30d";
  const analyticsQuery = useQuery({
    queryKey: ["admin-analytics", range],
    queryFn: () => getAdminAnalytics(range),
  });

  const updateRange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("range", value);
    router.replace(`${pathname}?${params.toString()}`);
  };

  if (analyticsQuery.isLoading) return <StaffSkeleton label="Loading analytics" />;
  if (analyticsQuery.isError) return <StaffErrorState message="Analytics could not be loaded." onRetry={() => void analyticsQuery.refetch()} />;
  const data = analyticsQuery.data;
  if (!data) return <StaffErrorState message="Analytics could not be loaded." onRetry={() => void analyticsQuery.refetch()} />;

  return (
    <main>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Analytics</h2>
          <p className="mt-1 text-sm text-slate-600">Operational trends for the selected period.</p>
        </div>
        <label className="text-sm font-medium text-slate-700">
          Date range
          <select value={range} onChange={(event) => updateRange(event.target.value)} className="ml-2 rounded-lg border border-slate-300 px-3 py-2">
            <option value="30d">Last 30 days</option><option value="90d">Last 90 days</option><option value="365d">Last 365 days</option>
          </select>
        </label>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-600">Reports</p><p className="mt-2 text-3xl font-bold">{data.totals.reports}</p></div>
        <div className="rounded-xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-600">Claims</p><p className="mt-2 text-3xl font-bold">{data.totals.claims}</p></div>
        <div className="rounded-xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-600">Recoveries</p><p className="mt-2 text-3xl font-bold">{data.totals.recoveries}</p></div>
      </div>
      <AnalyticsCharts data={data} />
    </main>
  );
}
