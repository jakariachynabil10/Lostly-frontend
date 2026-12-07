"use client";

import { FormEvent, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  forceCancelStaffClaim,
  getStaffClaim,
  listStaffClaims,
  StaffClaim,
  StaffClaimDetail,
  StaffClaimList,
} from "../../lib/staff-api";
import { DataTable, DataTableColumn } from "./DataTable";
import { ConfirmDialog } from "./ConfirmDialog";
import { EmptyState } from "./EmptyState";
import { StaffErrorState, StaffSkeleton } from "./StaffStates";
import { StatusBadge } from "./StatusBadge";

const activeStatuses = ["PENDING", "UNDER_REVIEW", "APPROVED"];

export function StaffClaimsPage() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const query = searchParams.toString();
  const selectedId = searchParams.get("id");
  const [result, setResult] = useState<StaffClaimList | null>(null);
  const [detail, setDetail] = useState<StaffClaimDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [confirmOpen, setConfirmOpen] = useState(false);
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
    listStaffClaims(query)
      .then((data) => {
        if (active) setResult(data);
      })
      .catch(() => {
        if (active) setError("Claims could not be loaded.");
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
    getStaffClaim(selectedId)
      .then((claim) => {
        if (active) { setDetail(claim); setError(null); }
      })
      .catch(() => {
        if (active) setError("Claim details could not be loaded.");
      });
    return () => {
      active = false;
    };
  }, [selectedId, detailRetry]);

  const columns: DataTableColumn<StaffClaim>[] = [
    { key: "claimant", label: "Claimant", render: (row) => `${row.claimant.name} (${row.claimant.email})` },
    { key: "finder", label: "Finder", render: (row) => `${row.finder.name} (${row.finder.email})` },
    {
      key: "item",
      label: "Reports",
      render: (row) => (
        <button type="button" onClick={() => updateQuery("id", row.id)} className="text-left font-medium text-indigo-700 hover:underline">
          {row.match.lostReport.itemName} / {row.match.foundReport.itemName}
        </button>
      ),
    },
    { key: "status", label: "Status", sortable: true, render: (row) => <StatusBadge status={row.status} /> },
    { key: "flagged", label: "Flagged", render: (row) => row.flagged ? "Yes" : "No" },
    { key: "createdAt", label: "Created", sortable: true, render: (row) => new Date(row.createdAt).toLocaleDateString() },
  ];

  const cancelClaim = async (reason: string) => {
    if (!selectedId) return;
    setPending(true);
    try {
      await forceCancelStaffClaim(selectedId, reason);
      setConfirmOpen(false);
      setDetail(await getStaffClaim(selectedId));
      setResult(await listStaffClaims(query));
      setError(null);
    } catch {
      setError("The claim could not be cancelled.");
    } finally {
      setPending(false);
    }
  };

  if (loading && !result) return <StaffSkeleton label="Loading claims" />;
  const sortBy = searchParams.get("sortBy") ?? "createdAt";
  const sortOrder = searchParams.get("sortOrder") === "asc" ? "asc" : "desc";

  return (
    <main>
      <h2 className="text-2xl font-bold text-slate-900">Claim management</h2>
      <p className="mt-1 text-sm text-slate-600">Review flagged claims, verification, and claim history.</p>
      {error && <div className="mt-4"><StaffErrorState message={error} onRetry={() => { setRetry((value) => value + 1); setDetailRetry((value) => value + 1); }} /></div>}
      <form onSubmit={(event: FormEvent<HTMLFormElement>) => { event.preventDefault(); updateQuery("search", search.trim()); }} className="my-5 flex flex-wrap gap-3">
        <label className="sr-only" htmlFor="staff-claim-search">Search claims</label>
        <input id="staff-claim-search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search people or reports" className="min-w-60 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white">Search</button>
        <select aria-label="Filter claim status" value={searchParams.get("status") ?? ""} onChange={(event) => updateQuery("status", event.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
          <option value="">All statuses</option>{["PENDING", "UNDER_REVIEW", "APPROVED", "REJECTED", "CANCELLED", "COMPLETED"].map((status) => <option key={status} value={status}>{status.replaceAll("_", " ")}</option>)}
        </select>
        <select aria-label="Filter flagged claims" value={searchParams.get("flagged") ?? ""} onChange={(event) => updateQuery("flagged", event.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
          <option value="">All claims</option><option value="true">Flagged</option><option value="false">Not flagged</option>
        </select>
        <label className="text-sm text-slate-600">From <input aria-label="Filter claims from date" type="date" value={searchParams.get("startDate") ?? ""} onChange={(event) => updateQuery("startDate", event.target.value)} className="ml-1 rounded border border-slate-300 px-2 py-1.5" /></label>
        <label className="text-sm text-slate-600">To <input aria-label="Filter claims to date" type="date" value={searchParams.get("endDate") ?? ""} onChange={(event) => updateQuery("endDate", event.target.value)} className="ml-1 rounded border border-slate-300 px-2 py-1.5" /></label>
      </form>

      {detail && (
        <section className="mb-6 space-y-5 rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h3 className="text-xl font-semibold text-slate-900">Claim {detail.id}</h3>
              <p className="mt-1 text-sm text-slate-600">{detail.match.lostReport.itemName} / {detail.match.foundReport.itemName}</p>
            </div>
            <StatusBadge status={detail.status} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[detail.claimant, detail.finder].map((person, index) => (
              <div key={person.id} className="rounded-lg bg-slate-50 p-4">
                <h4 className="font-semibold text-slate-900">{index === 0 ? "Claimant" : "Finder"}: {person.name}</h4>
                <p className="mt-1 text-sm text-slate-600">{person.email}</p>
                <p className="mt-2 text-sm text-slate-700">Trust status: <StatusBadge status={person.trustStatus} /></p>
              </div>
            ))}
          </div>
          <section>
            <h4 className="font-semibold text-slate-900">Verification questions and answers</h4>
            {detail.questions.length ? (
              <dl className="mt-3 space-y-3">
                {detail.questions.map((question) => (
                  <div key={question.id} className="rounded-lg border border-slate-200 p-4">
                    <dt className="font-medium text-slate-800">{question.question}</dt>
                    {question.answers.map((answer) => <dd key={answer.id} className="mt-2 text-sm text-slate-600">{answer.answer} · {answer.reviewStatus}</dd>)}
                  </div>
                ))}
              </dl>
            ) : <p className="mt-2 text-sm text-slate-600">No verification questions were added.</p>}
          </section>
          <section>
            <h4 className="font-semibold text-slate-900">History</h4>
            <ul className="mt-2 space-y-2 text-sm text-slate-600">
              {detail.history.map((entry) => <li key={entry.id}>{new Date(entry.createdAt).toLocaleString()} · {entry.action} · {entry.actor?.name ?? "System"}</li>)}
              {detail.history.length === 0 && <li>No history available.</li>}
            </ul>
          </section>
          <section>
            <h4 className="font-semibold text-slate-900">Staff notes</h4>
            <ul className="mt-2 space-y-2 text-sm text-slate-600">
              {detail.staffNotes.map((note) => <li key={note.id}>{note.body} · {note.author.name}</li>)}
              {detail.staffNotes.length === 0 && <li>No staff notes.</li>}
            </ul>
          </section>
          {activeStatuses.includes(detail.status) && <button type="button" onClick={() => setConfirmOpen(true)} className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white">Force cancel claim</button>}
          <button type="button" onClick={() => updateQuery("id", "")} className="ml-3 text-sm text-slate-600 underline">Close details</button>
        </section>
      )}

      {result ? (
        result.claims.length ? (
          <DataTable
            rows={result.claims}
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
        ) : <EmptyState title="No claims found" description="Try changing your search or filters." />
      ) : <StaffSkeleton label="Loading claim list" />}
      <ConfirmDialog
        open={confirmOpen}
        title="Force cancel claim"
        description="Both participants will receive a neutral cancellation notice. The reason is recorded for staff only."
        pending={pending}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={cancelClaim}
      />
    </main>
  );
}
