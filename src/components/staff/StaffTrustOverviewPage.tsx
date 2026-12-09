"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { getStaffTrustOverview, TrustOverview } from "../../lib/staff-api";
import { DataTable, DataTableColumn } from "./DataTable";
import { StaffErrorState, StaffSkeleton } from "./StaffStates";
import { StatusBadge } from "./StatusBadge";
import { FilterBar, PageHeader, StatCard } from "./StaffKit";
import { CircleCheck, ShieldAlert, ShieldX } from "lucide-react";

interface StaffTrustOverviewPageProps {
  adminOnly?: boolean;
}

export function StaffTrustOverviewPage({ adminOnly = false }: StaffTrustOverviewPageProps) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const query = searchParams.toString();
  const [data, setData] = useState<TrustOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    getStaffTrustOverview(query)
      .then((result) => {
        if (active) setData(result);
      })
      .catch(() => {
        if (active) setError("Trust overview could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query, retry]);

  const columns = useMemo<DataTableColumn<TrustOverview["users"][number]>[]>(
    () => [
      {
        key: "name",
        label: "User",
        sortable: true,
        render: (row) => (
          <Link
            href={`${adminOnly ? "/admin" : "/moderator"}/users/${encodeURIComponent(row.id)}`}
            className="font-medium text-indigo-700 hover:underline"
          >
            {row.name}
          </Link>
        ),
      },
      { key: "email", label: "Email", render: (row) => row.email },
      { key: "status", label: "Trust status", render: (row) => <StatusBadge status={row.trustStatus} /> },
      { key: "trustScore", label: "Trust score", sortable: true, render: (row) => row.trustScore },
    ],
    [adminOnly],
  );

  const updateQuery = (key: string, value: string) => {
    const params = new URLSearchParams(query);
    if (value) params.set(key, value);
    else params.delete(key);
    if (key !== "page") params.delete("page");
    router.replace(`${pathname}?${params.toString()}`);
  };

  if (loading && !data) return <StaffSkeleton label="Loading trust overview" />;
  if (error) return <StaffErrorState message={error} onRetry={() => setRetry((value) => value + 1)} />;

  return (
    <main>
      <PageHeader title="Trust and safety" description="Review trust signals and flagged accounts." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Good standing" value={data?.counts.GOOD ?? 0} icon={CircleCheck} tone="green" />
        <StatCard label="Potential fraud" value={data?.counts.POTENTIAL_FRAUD ?? 0} icon={ShieldAlert} tone="yellow" />
        <StatCard label="Confirmed fraud" value={data?.counts.FRAUD ?? 0} icon={ShieldX} tone="orange" />
      </div>
      <FilterBar>
        <label className="grid gap-1 text-xs font-medium text-slate-700">
          Search flagged users
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="min-h-11 rounded-lg border border-[#C9D0DC] bg-white px-3 py-2 text-sm text-[#202224]"
          />
        </label>
        <label className="grid gap-1 text-xs font-medium text-slate-700">
          Trust status
          <select
            value={searchParams.get("trustStatus") ?? ""}
            onChange={(event) => updateQuery("trustStatus", event.target.value)}
            className="min-h-11 rounded-lg border border-[#C9D0DC] bg-white px-3 py-2 text-sm text-[#202224]"
          >
            <option value="">All flagged</option>
            <option value="POTENTIAL_FRAUD">Potential fraud</option>
            <option value="FRAUD">Confirmed fraud</option>
          </select>
        </label>
        <button
          type="button"
          onClick={() => updateQuery("search", search.trim())}
          className="min-h-11 self-end rounded-lg bg-[#315FC4] px-4 py-2 text-sm font-semibold text-white hover:bg-[#244B9F]"
        >
          Search
        </button>
      </FilterBar>
      {data && (
        <DataTable
          rows={data.users}
          columns={columns}
          getRowKey={(row) => row.id}
          page={data.page}
          pageSize={data.pageSize}
          total={data.total}
          sortBy={searchParams.get("sortBy") ?? "createdAt"}
          sortOrder={searchParams.get("sortOrder") === "asc" ? "asc" : "desc"}
          onPageChange={(page) => updateQuery("page", String(page))}
          onSortChange={(key) => {
            const params = new URLSearchParams(query);
            params.set("sortBy", key);
            params.set(
              "sortOrder",
              searchParams.get("sortBy") === key && searchParams.get("sortOrder") === "asc"
                ? "desc"
                : "asc",
            );
            router.replace(`${pathname}?${params.toString()}`);
          }}
        />
      )}
    </main>
  );
}
