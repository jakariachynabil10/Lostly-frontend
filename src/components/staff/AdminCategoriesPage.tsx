"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  AdminCategory,
  AdminCategoryList,
  createAdminCategory,
  listAdminCategories,
  updateAdminCategory,
} from "../../lib/staff-api";
import { ConfirmDialog } from "./ConfirmDialog";
import { DataTable, DataTableColumn } from "./DataTable";
import { StaffErrorState, StaffSkeleton } from "./StaffStates";
import { StatusBadge } from "./StatusBadge";

type CategoryAction =
  | { kind: "create" }
  | { kind: "toggle"; category: AdminCategory }
  | { kind: "rename"; category: AdminCategory };

export function AdminCategoriesPage() {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const query = searchParams.toString();
  const [data, setData] = useState<AdminCategoryList | null>(null);
  const [search, setSearch] = useState(searchParams.get("search") ?? "");
  const [newName, setNewName] = useState("");
  const [renameCategory, setRenameCategory] = useState<AdminCategory | null>(null);
  const [action, setAction] = useState<CategoryAction | null>(null);
  const [loading, setLoading] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await listAdminCategories(query));
    } catch {
      setError("Categories could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, [query]);

  useEffect(() => {
    void load();
  }, [load]);

  const updateQuery = (key: string, value: string) => {
    const params = new URLSearchParams(query);
    if (value) params.set(key, value);
    else params.delete(key);
    if (key !== "page") params.delete("page");
    router.replace(`${pathname}?${params.toString()}`);
  };

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateQuery("search", search.trim());
  };

  const confirmAction = async (reason: string) => {
    if (!action) return;
    if ((action.kind === "create" || action.kind === "rename") && newName.trim().length < 2) {
      setError("Category names must contain at least two characters.");
      return;
    }
    setPending(true);
    setError(null);
    try {
      if (action.kind === "create") {
        await createAdminCategory(newName.trim(), reason);
        setNewName("");
      } else if (action.kind === "rename") {
        await updateAdminCategory(action.category.id, { name: newName.trim() }, reason);
        setNewName("");
        setRenameCategory(null);
      } else {
        await updateAdminCategory(
          action.category.id,
          { isActive: !action.category.isActive },
          reason,
        );
      }
      setAction(null);
      await load();
    } catch {
      setError("The category change failed. Check the name and try again.");
    } finally {
      setPending(false);
    }
  };

  const columns = useMemo<DataTableColumn<AdminCategory>[]>(
    () => [
      { key: "name", label: "Name", sortable: true, render: (row) => row.name },
      {
        key: "isActive",
        label: "Status",
        render: (row) => <StatusBadge status={row.isActive ? "ACTIVE" : "INACTIVE"} />,
      },
      { key: "usageCount", label: "Reports using category", render: (row) => row.usageCount },
      {
        key: "action",
        label: "Action",
        render: (row) => (
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                setRenameCategory(row);
                setNewName(row.name);
              }}
              className="font-medium text-indigo-700 underline"
            >
              Rename
            </button>
            <button
              type="button"
              onClick={() => setAction({ kind: "toggle", category: row })}
              className="font-medium text-indigo-700 underline"
            >
              {row.isActive ? "Deactivate" : "Activate"}
            </button>
          </div>
        ),
      },
    ],
    [],
  );

  if (loading && !data) return <StaffSkeleton label="Loading categories" />;
  if (error && !data) return <StaffErrorState message={error} onRetry={() => void load()} />;

  return (
    <main>
      <h2 className="text-2xl font-bold text-slate-900">Categories</h2>
      <p className="mt-1 text-sm text-slate-600">Deactivation preserves existing reports.</p>
      {error && <div className="mt-4"><StaffErrorState message={error} onRetry={() => void load()} /></div>}
      <form onSubmit={submitSearch} className="my-5 flex flex-wrap gap-3">
        <label className="grid gap-1 text-xs font-medium text-slate-700">
          Search categories
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <button className="self-end rounded-lg border px-4 py-2 text-sm">Search</button>
        <label className="grid gap-1 text-xs font-medium text-slate-700">
          Status
          <select
            value={searchParams.get("isActive") ?? ""}
            onChange={(event) => updateQuery("isActive", event.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">All categories</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>
        </label>
        <label className="grid gap-1 text-xs font-medium text-slate-700">
          {renameCategory ? `Rename ${renameCategory.name}` : "New category name"}
          <input
            value={newName}
            maxLength={60}
            onChange={(event) => setNewName(event.target.value)}
            aria-label={renameCategory ? `New name for ${renameCategory.name}` : "New category name"}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <button
          type="button"
          disabled={newName.trim().length < 2 || (renameCategory !== null && newName.trim() === renameCategory.name)}
          onClick={() => setAction(renameCategory ? { kind: "rename", category: renameCategory } : { kind: "create" })}
          className="self-end rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {renameCategory ? "Save name" : "Add category"}
        </button>
        {renameCategory && (
          <button
            type="button"
            onClick={() => {
              setRenameCategory(null);
              setNewName("");
            }}
            className="self-end rounded-lg border px-4 py-2 text-sm"
          >
            Cancel rename
          </button>
        )}
      </form>
      {data && (
        <DataTable
          rows={data.categories}
          columns={columns}
          getRowKey={(row) => row.id}
          page={data.page}
          pageSize={data.pageSize}
          total={data.total}
          sortBy="name"
          sortOrder={searchParams.get("sortOrder") === "desc" ? "desc" : "asc"}
          onPageChange={(page) => updateQuery("page", String(page))}
          onSortChange={() =>
            updateQuery(
              "sortOrder",
              searchParams.get("sortOrder") === "desc" ? "asc" : "desc",
            )
          }
        />
      )}
      <ConfirmDialog
        open={action !== null}
        title={
          action?.kind === "create"
            ? `Create category: ${newName.trim()}`
            : action?.kind === "rename"
              ? `Rename category to: ${newName.trim()}`
              : `${action?.category.isActive ? "Deactivate" : "Activate"} category`
        }
        description="This change will be recorded in the audit log. Provide a reason to continue."
        pending={pending}
        onCancel={() => setAction(null)}
        onConfirm={confirmAction}
      />
    </main>
  );
}
