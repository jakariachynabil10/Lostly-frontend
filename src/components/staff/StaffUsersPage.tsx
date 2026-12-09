"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { AccountStatus, StaffUserList, TrustStatus, UserRole } from "../../types";
import { listStaffUsers } from "../../lib/staff-api";
import { DataTable, DataTableColumn } from "./DataTable";
import { StaffErrorState, StaffSkeleton } from "./StaffStates";
import { StatusBadge } from "./StatusBadge";
import { FilterBar, PageHeader } from "./StaffKit";

interface StaffUsersPageProps {
  adminOnly?: boolean;
}

export function StaffUsersPage({ adminOnly = false }: StaffUsersPageProps) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const query = searchParams.toString();
  const [result, setResult] = useState<StaffUserList | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    listStaffUsers(query)
      .then((data) => {
        if (active) setResult(data);
      })
      .catch(() => {
        if (active) setError("Users could not be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [query, retry]);

  const updateQuery = (key: string, value: string) => {
    const params = new URLSearchParams(query);
    if (value) params.set(key, value);
    else params.delete(key);
    if (key !== "page") params.delete("page");
    router.replace(`${pathname}?${params.toString()}`);
  };

  const onSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateQuery("search", search.trim());
  };

  const columns = useMemo<DataTableColumn<NonNullable<StaffUserList>["users"][number]>[]>(
    () => [
      {
        key: "name",
        label: "Name",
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
      { key: "email", label: "Email", sortable: true, render: (row) => row.email },
      { key: "role", label: "Role", render: (row) => <StatusBadge status={row.role} /> },
      {
        key: "accountStatus",
        label: "Account",
        render: (row) => <StatusBadge status={row.accountStatus} />,
      },
      {
        key: "trustStatus",
        label: "Trust",
        render: (row) => <StatusBadge status={row.trustStatus} />,
      },
      { key: "trustScore", label: "Trust score", sortable: true, render: (row) => row.trustScore },
    ],
    [adminOnly],
  );

  if (loading && !result) return <StaffSkeleton label="Loading users" />;
  if (error) return <StaffErrorState message={error} onRetry={() => setRetry((value) => value + 1)} />;

  const sortBy = searchParams.get("sortBy") ?? "createdAt";
  const sortOrder = searchParams.get("sortOrder") === "asc" ? "asc" : "desc";

  return (
    <main>
      <PageHeader title="Users" description="Staff-only user records and trust overview." />
      <FilterBar onSubmit={onSearch}>
        <label className="sr-only" htmlFor="staff-user-search">Search name or email</label>
        <input
          id="staff-user-search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search name or email"
          className="min-h-11 min-w-60 rounded-lg border border-[#C9D0DC] px-3 py-2 text-sm text-[#202224]"
        />
        <button className="min-h-11 rounded-lg bg-[#315FC4] px-4 py-2 text-sm font-semibold text-white hover:bg-[#244B9F]">
          Search
        </button>
        <select
          aria-label="Filter by role"
          value={searchParams.get("role") ?? ""}
          onChange={(event) => updateQuery("role", event.target.value)}
          className="min-h-11 rounded-lg border border-[#C9D0DC] bg-white px-3 py-2 text-sm text-[#202224]"
        >
          <option value="">All roles</option>
          {(["USER", "MODERATOR", "ADMIN"] satisfies UserRole[]).map((role) => (
            <option key={role} value={role}>{role}</option>
          ))}
        </select>
        <select
          aria-label="Filter by account status"
          value={searchParams.get("accountStatus") ?? ""}
          onChange={(event) => updateQuery("accountStatus", event.target.value)}
          className="min-h-11 rounded-lg border border-[#C9D0DC] bg-white px-3 py-2 text-sm text-[#202224]"
        >
          <option value="">All account statuses</option>
          {(["ACTIVE", "SUSPENDED", "BANNED", "DEACTIVATED"] satisfies AccountStatus[]).map((status) => (
            <option key={status} value={status}>{status}</option>
          ))}
        </select>
        <select
          aria-label="Filter by trust status"
          value={searchParams.get("trustStatus") ?? ""}
          onChange={(event) => updateQuery("trustStatus", event.target.value)}
          className="min-h-11 rounded-lg border border-[#C9D0DC] bg-white px-3 py-2 text-sm text-[#202224]"
        >
          <option value="">All trust statuses</option>
          {(["GOOD", "POTENTIAL_FRAUD", "FRAUD"] satisfies TrustStatus[]).map((status) => (
            <option key={status} value={status}>{status.replaceAll("_", " ")}</option>
          ))}
        </select>
      </FilterBar>
      {result && (
        <DataTable
          rows={result.users}
          columns={columns}
          getRowKey={(row) => row.id}
          page={result.page}
          pageSize={result.pageSize}
          total={result.total}
          sortBy={sortBy}
          sortOrder={sortOrder}
          onPageChange={(nextPage) => updateQuery("page", String(nextPage))}
          onSortChange={(key) => {
            const params = new URLSearchParams(query);
            params.set("sortBy", key);
            params.set("sortOrder", sortBy === key && sortOrder === "asc" ? "desc" : "asc");
            router.replace(`${pathname}?${params.toString()}`);
          }}
        />
      )}
    </main>
  );
}
