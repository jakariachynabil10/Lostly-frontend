"use client";

import { FormEvent, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  listStaffMatches,
  recomputeAdminReportMatches,
  StaffMatch,
  StaffMatchList,
  updateAdminMatch,
} from "../../lib/staff-api";
import { DataTable, DataTableColumn } from "./DataTable";
import { ConfirmDialog } from "./ConfirmDialog";
import { EmptyState } from "./EmptyState";
import { StaffErrorState, StaffSkeleton } from "./StaffStates";
import { StatusBadge } from "./StatusBadge";

type MatchAction =
  | { kind: "dismiss" | "restore"; matchId: string }
  | { kind: "recompute"; reportId: string };

export function StaffMatchesPage() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const query = searchParams.toString();
  const [result, setResult] = useState<StaffMatchList | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [action, setAction] = useState<MatchAction | null>(null);
  const [pending, setPending] = useState(false);
  const [retry, setRetry] = useState(0);

  const updateQuery = (key: string, value: string) => {
    const params = new URLSearchParams(query);
    if (value) params.set(key, value);
    else params.delete(key);
    if (key !== "page") params.delete("page");
    router.replace(`${pathname}?${params.toString()}`);
  };

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    listStaffMatches(query)
      .then((data) => {
        if (active) setResult(data);
      })
      .catch(() => {
        if (active) setError("Matches could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query, retry]);

  const confirmAction = async (reason: string) => {
    if (!action) return;
    setPending(true);
    try {
      if (action.kind === "recompute") {
        await recomputeAdminReportMatches(action.reportId, reason);
      } else {
        await updateAdminMatch(action.matchId, action.kind, reason);
      }
      setAction(null);
      setResult(await listStaffMatches(query));
      setError(null);
    } catch {
      setError("The match action could not be completed.");
    } finally {
      setPending(false);
    }
  };

  const columns: DataTableColumn<StaffMatch>[] = [
    { key: "lost", label: "Lost report", render: (row) => `${row.lostReport.itemName} · ${row.lostReport.user.name} (${row.lostReport.user.email})` },
    { key: "found", label: "Found report", render: (row) => `${row.foundReport.itemName} · ${row.foundReport.user.name} (${row.foundReport.user.email})` },
    { key: "similarityScore", label: "Similarity", sortable: true, render: (row) => `${row.similarityScore.toFixed(1)}%` },
    { key: "status", label: "Status", sortable: true, render: (row) => <StatusBadge status={row.status} /> },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setAction({ kind: row.status === "ACTIVE" ? "dismiss" : "restore", matchId: row.id })} className="rounded border border-slate-300 px-2 py-1 text-xs font-medium text-slate-700">
            {row.status === "ACTIVE" ? "Dismiss" : "Restore"}
          </button>
          <button type="button" onClick={() => setAction({ kind: "recompute", reportId: row.lostReport.id })} className="rounded border border-indigo-200 px-2 py-1 text-xs font-medium text-indigo-700">
            Recompute lost report
          </button>
          <button type="button" onClick={() => setAction({ kind: "recompute", reportId: row.foundReport.id })} className="rounded border border-indigo-200 px-2 py-1 text-xs font-medium text-indigo-700">
            Recompute found report
          </button>
        </div>
      ),
    },
  ];

  if (loading && !result) return <StaffSkeleton label="Loading matches" />;
  const sortBy = searchParams.get("sortBy") ?? "similarityScore";
  const sortOrder = searchParams.get("sortOrder") === "asc" ? "asc" : "desc";

  return (
    <main>
      <h2 className="text-2xl font-bold text-slate-900">Match management</h2>
      <p className="mt-1 text-sm text-slate-600">Review similarity suggestions and manage their availability.</p>
      {error && <div className="mt-4"><StaffErrorState message={error} onRetry={() => setRetry((value) => value + 1)} /></div>}
      <form onSubmit={(event: FormEvent<HTMLFormElement>) => { event.preventDefault(); updateQuery("search", search.trim()); }} className="my-5 flex flex-wrap gap-3">
        <label className="sr-only" htmlFor="staff-match-search">Search matches</label>
        <input id="staff-match-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search reports or owners" className="min-w-60 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white">Search</button>
        <label className="text-sm text-slate-600">Min score <input aria-label="Minimum similarity score" type="number" min="0" max="100" value={searchParams.get("minScore") ?? ""} onChange={(event) => updateQuery("minScore", event.target.value)} className="ml-1 w-20 rounded border border-slate-300 px-2 py-1.5" /></label>
        <label className="text-sm text-slate-600">Max score <input aria-label="Maximum similarity score" type="number" min="0" max="100" value={searchParams.get("maxScore") ?? ""} onChange={(event) => updateQuery("maxScore", event.target.value)} className="ml-1 w-20 rounded border border-slate-300 px-2 py-1.5" /></label>
        <select aria-label="Filter match status" value={searchParams.get("status") ?? ""} onChange={(event) => updateQuery("status", event.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
          <option value="">All statuses</option><option value="ACTIVE">Active</option><option value="DISMISSED">Dismissed</option>
        </select>
      </form>
      {result ? (
        result.matches.length ? (
          <DataTable
            rows={result.matches}
            columns={columns}
            getRowKey={(row) => row.id}
            page={result.page}
            pageSize={result.pageSize}
            total={result.total}
            sortBy={sortBy}
            sortOrder={sortOrder}
            onPageChange={(page) => updateQuery("page", String(page))}
            onSortChange={(key) => {
              const params = new URLSearchParams(query);
              params.set("sortBy", key);
              params.set("sortOrder", sortBy === key && sortOrder === "asc" ? "desc" : "asc");
              router.replace(`${pathname}?${params.toString()}`);
            }}
          />
        ) : <EmptyState title="No matches found" description="Try changing your search or score range." />
      ) : <StaffSkeleton label="Loading match list" />}
      <ConfirmDialog
        open={Boolean(action)}
        title={action?.kind === "recompute" ? "Recompute report matches" : `${action?.kind ?? "Update"} match`}
        description="This operation is recorded in the administrator audit history."
        pending={pending}
        onCancel={() => setAction(null)}
        onConfirm={confirmAction}
      />
    </main>
  );
}
