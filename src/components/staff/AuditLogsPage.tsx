"use client";

import { FormEvent, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AuditLogList, getAuditLogs } from "../../lib/staff-api";
import { DataTable, DataTableColumn } from "./DataTable";
import { StaffErrorState, StaffSkeleton } from "./StaffStates";

interface Filters {
  actorId: string;
  action: string;
  targetType: string;
  startDate: string;
  endDate: string;
}

function filtersFromQuery(query: string): Filters {
  const params = new URLSearchParams(query);
  return {
    actorId: params.get("actorId") ?? "",
    action: params.get("action") ?? "",
    targetType: params.get("targetType") ?? "",
    startDate: params.get("startDate") ?? "",
    endDate: params.get("endDate") ?? "",
  };
}

export function AuditLogsPage() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const query = searchParams.toString();
  const [filters, setFilters] = useState<Filters>(() => filtersFromQuery(query));
  const [result, setResult] = useState<AuditLogList | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setFilters(filtersFromQuery(query)), [query]);
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    getAuditLogs(query)
      .then((data) => {
        if (active) setResult(data);
      })
      .catch(() => {
        if (active) setError("Audit logs could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query]);

  const applyFilters = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    params.set("page", "1");
    params.set("pageSize", searchParams.get("pageSize") ?? "25");
    router.replace(`${pathname}?${params.toString()}`);
  };

  const columns: DataTableColumn<AuditLogList["auditLogs"][number]>[] = [
    { key: "createdAt", label: "Date", render: (row) => new Date(row.createdAt).toLocaleString() },
    {
      key: "actor",
      label: "Actor",
      render: (row) => row.actor ? `${row.actor.name} (${row.actor.email})` : "System",
    },
    { key: "action", label: "Action", render: (row) => row.action },
    {
      key: "target",
      label: "Target",
      render: (row) => `${row.targetType} · ${row.targetId}`,
    },
    {
      key: "metadata",
      label: "Metadata",
      render: (row) => (
        <div>
          <button
            type="button"
            aria-expanded={expanded === row.id}
            onClick={() => setExpanded((current) => current === row.id ? null : row.id)}
            className="font-medium text-indigo-700 underline"
          >
            {expanded === row.id ? "Hide" : "View"}
          </button>
          {expanded === row.id && (
            <pre className="mt-2 max-w-md overflow-auto whitespace-pre-wrap rounded bg-slate-50 p-3 text-left text-xs text-slate-700">
              {JSON.stringify(row.metadata, null, 2)}
            </pre>
          )}
        </div>
      ),
    },
  ];

  if (loading && !result) return <StaffSkeleton label="Loading audit logs" />;
  if (error) return <StaffErrorState message={error} />;

  return (
    <main>
      <h2 className="text-2xl font-bold text-slate-900">Audit logs</h2>
      <p className="mt-1 text-sm text-slate-600">Read-only record of administrative actions.</p>
      <form onSubmit={applyFilters} className="my-5 flex flex-wrap items-end gap-3">
        <FilterField label="Actor ID" value={filters.actorId} onChange={(actorId) => setFilters({ ...filters, actorId })} />
        <FilterField label="Action" value={filters.action} onChange={(action) => setFilters({ ...filters, action })} />
        <FilterField label="Target type" value={filters.targetType} onChange={(targetType) => setFilters({ ...filters, targetType })} />
        <FilterField label="From" type="date" value={filters.startDate} onChange={(startDate) => setFilters({ ...filters, startDate })} />
        <FilterField label="To" type="date" value={filters.endDate} onChange={(endDate) => setFilters({ ...filters, endDate })} />
        <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white">
          Apply filters
        </button>
      </form>
      {result && (
        <DataTable
          rows={result.auditLogs}
          columns={columns}
          getRowKey={(row) => row.id}
          page={result.page}
          pageSize={result.pageSize}
          total={result.total}
          onPageChange={(page) => {
            const params = new URLSearchParams(query);
            params.set("page", String(page));
            router.replace(`${pathname}?${params.toString()}`);
          }}
        />
      )}
    </main>
  );
}

function FilterField({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
}) {
  return (
    <label className="grid gap-1 text-xs font-medium text-slate-700">
      {label}
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />
    </label>
  );
}
