"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ActivityList, listStaffActivities } from "../../lib/staff-api";
import { DataTable, DataTableColumn } from "./DataTable";
import { StaffErrorState, StaffSkeleton } from "./StaffStates";
import { StatusBadge } from "./StatusBadge";
import { FilterBar, PageHeader } from "./StaffKit";

interface StaffActivitiesPageProps {
  adminOnly?: boolean;
}

export function StaffActivitiesPage({ adminOnly = false }: StaffActivitiesPageProps) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const query = searchParams.toString();
  const [result, setResult] = useState<ActivityList | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    listStaffActivities(query)
      .then((data) => {
        if (active) setResult(data);
      })
      .catch(() => {
        if (active) setError("Suspicious activities could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query, retry]);

  const setFilter = (key: string, value: string) => {
    const params = new URLSearchParams(query);
    if (value) params.set(key, value);
    else params.delete(key);
    if (key !== "page") params.delete("page");
    router.replace(`${pathname}?${params.toString()}`);
  };

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFilter("userId", new FormData(event.currentTarget).get("userId")?.toString() ?? "");
  };

  const columns = useMemo<DataTableColumn<ActivityList["items"][number]>[]>(
    () => [
      {
        key: "type",
        label: "Type",
        render: (row) => (
          <Link
            href={`${adminOnly ? "/admin" : "/moderator"}/suspicious-activities/${encodeURIComponent(row.id)}`}
            className="font-medium text-indigo-700 hover:underline"
          >
            {row.type.replaceAll("_", " ")}
          </Link>
        ),
      },
      { key: "riskLevel", label: "Risk", render: (row) => <StatusBadge status={row.riskLevel} /> },
      { key: "status", label: "Status", render: (row) => <StatusBadge status={row.status} /> },
      { key: "userId", label: "User ID", render: (row) => row.userId },
      { key: "createdAt", label: "Created", render: (row) => new Date(row.createdAt).toLocaleString() },
    ],
    [adminOnly],
  );

  if (loading && !result) return <StaffSkeleton label="Loading suspicious activities" />;
  if (error) return <StaffErrorState message={error} onRetry={() => setRetry((value) => value + 1)} />;

  return (
    <main>
      <PageHeader title="Suspicious activities" description="Investigative signals for staff review." />
      <FilterBar onSubmit={submitSearch}>
        <label className="sr-only" htmlFor="activity-user-id">Filter by user ID</label>
        <input
          id="activity-user-id"
          name="userId"
          defaultValue={searchParams.get("userId") ?? ""}
          placeholder="User ID"
          className="min-h-11 rounded-lg border border-[#C9D0DC] bg-white px-3 py-2 text-sm text-[#202224]"
        />
        <select
          aria-label="Filter by activity status"
          value={searchParams.get("status") ?? ""}
          onChange={(event) => setFilter("status", event.target.value)}
          className="min-h-11 rounded-lg border border-[#C9D0DC] bg-white px-3 py-2 text-sm text-[#202224]"
        >
          <option value="">All statuses</option>
          {["OPEN", "UNDER_REVIEW", "ESCALATED", "CLEARED", "CONFIRMED", "DISMISSED"].map((item) => (
            <option key={item} value={item}>{item.replaceAll("_", " ")}</option>
          ))}
        </select>
        <select
          aria-label="Filter by risk"
          value={searchParams.get("risk") ?? ""}
          onChange={(event) => setFilter("risk", event.target.value)}
          className="min-h-11 rounded-lg border border-[#C9D0DC] bg-white px-3 py-2 text-sm text-[#202224]"
        >
          <option value="">All risk levels</option>
          {["LOW", "MEDIUM", "HIGH"].map((item) => <option key={item}>{item}</option>)}
        </select>
        <select
          aria-label="Filter by activity type"
          value={searchParams.get("type") ?? ""}
          onChange={(event) => setFilter("type", event.target.value)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="">All activity types</option>
          {[
            "CLAIM_BURST", "REPEATED_REJECTIONS", "REPEATED_FAILED_VERIFICATION",
            "NEW_ACCOUNT_CLAIMS", "MULTIPLE_CLAIMS_ON_ITEM", "USER_REPORTED",
            "CLAIM_FLAGGED", "SCORE_THRESHOLD",
          ].map((item) => <option key={item} value={item}>{item.replaceAll("_", " ")}</option>)}
        </select>
        <button className="min-h-11 rounded-lg bg-[#315FC4] px-4 py-2 text-sm font-semibold text-white hover:bg-[#244B9F]">Filter user</button>
      </FilterBar>
      {result && (
        <DataTable
          rows={result.items}
          columns={columns}
          getRowKey={(row) => row.id}
          page={result.page}
          pageSize={result.limit}
          total={result.total}
          onPageChange={(page) => setFilter("page", String(page))}
        />
      )}
    </main>
  );
}
