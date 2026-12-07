"use client";

import { FormEvent, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AuditLogList, getAuditLogs } from "../../lib/staff-api";
import { DataTable, DataTableColumn } from "./DataTable";
import { StaffErrorState, StaffSkeleton } from "./StaffStates";
import { FilterBar, PageHeader } from "./StaffKit";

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
  const [retry, setRetry] = useState(0);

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
  }, [query, retry]);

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
            aria-controls={`audit-metadata-${row.id}`}
            className="min-h-11 font-semibold text-[#315FC4] underline underline-offset-2"
          >
            {expanded === row.id ? "Hide" : "View"}
          </button>
          {expanded === row.id && (
            <pre id={`audit-metadata-${row.id}`} className="mt-2 max-w-md overflow-auto whitespace-pre-wrap rounded-lg bg-[#F1F4F9] p-3 text-left text-xs text-[#384252]">
              {JSON.stringify(row.metadata, null, 2)}
            </pre>
          )}
        </div>
      ),
    },
  ];

  if (loading && !result) return <StaffSkeleton label="Loading audit logs" />;
  if (error) return <StaffErrorState message={error} onRetry={() => setRetry((value) => value + 1)} />;

  return (
    <main>
      <PageHeader title="Audit logs" description="Read-only record of administrative actions." />
      <FilterBar onSubmit={applyFilters}>
        <FilterField label="Actor ID" value={filters.actorId} onChange={(actorId) => setFilters({ ...filters, actorId })} />
        <FilterField label="Action" value={filters.action} onChange={(action) => setFilters({ ...filters, action })} />
        <FilterField label="Target type" value={filters.targetType} onChange={(targetType) => setFilters({ ...filters, targetType })} />
        <FilterField label="From" type="date" value={filters.startDate} onChange={(startDate) => setFilters({ ...filters, startDate })} />
        <FilterField label="To" type="date" value={filters.endDate} onChange={(endDate) => setFilters({ ...filters, endDate })} />
        <button className="min-h-11 rounded-lg bg-[#315FC4] px-4 py-2 text-sm font-semibold text-white hover:bg-[#244B9F]">
          Apply filters
        </button>
      </FilterBar>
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
    <label className="grid gap-1 text-xs font-semibold text-[#4D5868]">
      {label}
      <input
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="min-h-11 rounded-lg border border-[#C9D0DC] bg-white px-3 py-2 text-sm text-[#202224]"
      />
    </label>
  );
}
