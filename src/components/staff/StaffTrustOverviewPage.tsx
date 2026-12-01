"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { getStaffTrustOverview, TrustOverview } from "../../lib/staff-api";
import { DataTable, DataTableColumn } from "./DataTable";
import { StaffErrorState, StaffSkeleton } from "./StaffStates";
import { StatusBadge } from "./StatusBadge";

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
  }, [query]);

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
  if (error) return <StaffErrorState message={error} />;

  return (
    <main>
      <h2 className="text-2xl font-bold text-slate-900">Trust &amp; safety</h2>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        {(["GOOD", "POTENTIAL_FRAUD", "FRAUD"] as const).map((status) => (
          <article key={status} className="rounded-xl border border-slate-200 bg-white p-4">
            <StatusBadge status={status} />
            <p className="mt-3 text-2xl font-semibold tabular-nums">{data?.counts[status] ?? 0}</p>
          </article>
        ))}
      </div>
      <div className="my-5 flex flex-wrap gap-3">
        <label className="grid gap-1 text-xs font-medium text-slate-700">
          Search flagged users
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="grid gap-1 text-xs font-medium text-slate-700">
          Trust status
          <select
            value={searchParams.get("trustStatus") ?? ""}
            onChange={(event) => updateQuery("trustStatus", event.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">All flagged</option>
            <option value="POTENTIAL_FRAUD">Potential fraud</option>
            <option value="FRAUD">Confirmed fraud</option>
          </select>
        </label>
        <button
          type="button"
          onClick={() => updateQuery("search", search.trim())}
          className="self-end rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white"
        >
          Search
        </button>
      </div>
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
