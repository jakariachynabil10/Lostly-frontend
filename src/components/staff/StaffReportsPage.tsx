"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  getStaffReport,
  listStaffReports,
  StaffReport,
  StaffReportDetail,
  StaffReportList,
  updateStaffReport,
} from "../../lib/staff-api";
import { DataTable, DataTableColumn } from "./DataTable";
import { ConfirmDialog } from "./ConfirmDialog";
import { EmptyState } from "./EmptyState";
import { StaffErrorState, StaffSkeleton } from "./StaffStates";
import { StatusBadge } from "./StatusBadge";

type ReportAction = "reject" | "remove" | "restore" | "close" | "resolve";

export function StaffReportsPage({ adminOnly = false }: { adminOnly?: boolean }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const query = searchParams.toString();
  const selectedId = searchParams.get("id");
  const [result, setResult] = useState<StaffReportList | null>(null);
  const [detail, setDetail] = useState<StaffReportDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [action, setAction] = useState<ReportAction | null>(null);
  const [markFalseReport, setMarkFalseReport] = useState(false);
  const [pending, setPending] = useState(false);
  const [retry, setRetry] = useState(0);
  const [detailRetry, setDetailRetry] = useState(0);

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
    listStaffReports(query)
      .then((data) => {
        if (active) setResult(data);
      })
      .catch(() => {
        if (active) setError("Reports could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query, retry]);

  useEffect(() => {
    let active = true;
    if (!selectedId) {
      setDetail(null);
      return () => {
        active = false;
      };
    }
    getStaffReport(selectedId)
      .then((data) => {
        if (active) { setDetail(data); setError(null); }
      })
      .catch(() => {
        if (active) setError("Report details could not be loaded.");
      });
    return () => {
      active = false;
    };
  }, [selectedId, detailRetry]);

  const columns: DataTableColumn<StaffReport>[] = [
      {
        key: "itemName",
        label: "Item",
        sortable: true,
        render: (row) => (
          <button type="button" onClick={() => updateQuery("id", row.id)} className="font-medium text-indigo-700 hover:underline">
            {row.itemName}
          </button>
        ),
      },
      { key: "type", label: "Type", render: (row) => row.type },
      { key: "category", label: "Category", render: (row) => row.category.name },
      { key: "owner", label: "Owner", render: (row) => `${row.user.name} (${row.user.email})` },
      { key: "status", label: "Status", render: (row) => <StatusBadge status={row.status} /> },
      { key: "createdAt", label: "Created", sortable: true, render: (row) => new Date(row.createdAt).toLocaleDateString() },
  ];

  const confirmAction = async (reason: string) => {
    if (!selectedId || !action) return;
    setPending(true);
    try {
      await updateStaffReport(selectedId, action, reason, markFalseReport);
      setAction(null);
      setMarkFalseReport(false);
      setDetail(await getStaffReport(selectedId));
      setResult(await listStaffReports(query));
      setError(null);
    } catch {
      setError("The report action could not be completed.");
    } finally {
      setPending(false);
    }
  };

  if (loading && !result) return <StaffSkeleton label="Loading reports" />;

  const sortBy = searchParams.get("sortBy") ?? "createdAt";
  const sortOrder = searchParams.get("sortOrder") === "asc" ? "asc" : "desc";
  const availableActions: ReportAction[] = detail?.status === "REJECTED"
    ? ["restore"]
    : ["reject", "remove", "close", "resolve"];

  return (
    <main>
      <h2 className="text-2xl font-bold text-slate-900">Report management</h2>
      <p className="mt-1 text-sm text-slate-600">Search, review, and moderate lost and found reports.</p>
      {error && <div className="mt-4"><StaffErrorState message={error} onRetry={() => { setRetry((value) => value + 1); setDetailRetry((value) => value + 1); }} /></div>}
      <form
        onSubmit={(event: FormEvent<HTMLFormElement>) => {
          event.preventDefault();
          updateQuery("search", search.trim());
        }}
        className="my-5 flex flex-wrap gap-3"
      >
        <label className="sr-only" htmlFor="staff-report-search">Search reports</label>
        <input id="staff-report-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search reports or owners" className="min-w-60 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white">Search</button>
        <select aria-label="Filter report type" value={searchParams.get("type") ?? ""} onChange={(event) => updateQuery("type", event.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
          <option value="">All types</option><option value="LOST">Lost</option><option value="FOUND">Found</option>
        </select>
        <select aria-label="Filter report status" value={searchParams.get("status") ?? ""} onChange={(event) => updateQuery("status", event.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
          <option value="">All statuses</option>{["ACTIVE", "MATCH_FOUND", "CLAIM_PENDING", "RESOLVED", "CLOSED", "REJECTED"].map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}
        </select>
        <label className="sr-only" htmlFor="staff-report-category">Category ID</label>
        <input id="staff-report-category" value={searchParams.get("categoryId") ?? ""} onChange={(event) => updateQuery("categoryId", event.target.value)} placeholder="Category ID" className="w-36 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <label className="text-sm text-slate-600">From <input aria-label="Filter from date" type="date" value={searchParams.get("startDate") ?? ""} onChange={(event) => updateQuery("startDate", event.target.value)} className="ml-1 rounded border border-slate-300 px-2 py-1.5" /></label>
        <label className="text-sm text-slate-600">To <input aria-label="Filter to date" type="date" value={searchParams.get("endDate") ?? ""} onChange={(event) => updateQuery("endDate", event.target.value)} className="ml-1 rounded border border-slate-300 px-2 py-1.5" /></label>
      </form>

      {detail && (
        <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h3 className="text-xl font-semibold text-slate-900">{detail.itemName}</h3>
              <p className="mt-1 text-sm text-slate-600">{detail.type} · {detail.category.name} · {detail.location}</p>
            </div>
            <StatusBadge status={detail.status} />
          </div>
          <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-700">{detail.description}</p>
          <p className="mt-3 text-sm text-slate-600">Owner: {detail.user.name} ({detail.user.email})</p>
          {detail.identifyingFeatures && <p className="mt-2 text-sm text-slate-600">Private identifying details: {detail.identifyingFeatures}</p>}
          <div className="mt-4 flex flex-wrap gap-2">
            {availableActions.map((nextAction) => (
              <button key={nextAction} type="button" onClick={() => setAction(nextAction)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium capitalize text-slate-700 hover:bg-slate-50">
                {nextAction}
              </button>
            ))}
            {adminOnly && detail.status !== "REJECTED" && (
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input type="checkbox" checked={markFalseReport} onChange={(event) => setMarkFalseReport(event.target.checked)} />
                Mark false report
              </label>
            )}
            <button type="button" onClick={() => updateQuery("id", "")} className="ml-auto text-sm text-slate-600 underline">Close details</button>
          </div>
        </section>
      )}

      {result ? (
        result.reports.length ? (
          <DataTable
            rows={result.reports}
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
        ) : <EmptyState title="No reports found" description="Try changing your search or filters." />
      ) : <StaffSkeleton label="Loading report list" />}

      <ConfirmDialog
        open={Boolean(action)}
        title={`${action ?? "Update"} report`}
        description="This action will be recorded in the audit history."
        pending={pending}
        onCancel={() => setAction(null)}
        onConfirm={confirmAction}
      />
      <Link href={adminOnly ? "/admin" : "/moderator"} className="sr-only">Back to staff overview</Link>
    </main>
  );
}
