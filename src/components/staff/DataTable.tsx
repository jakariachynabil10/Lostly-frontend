import { ReactNode } from "react";

export interface DataTableColumn<T> {
  key: string;
  label: string;
  render: (row: T) => ReactNode;
  sortable?: boolean;
}

interface DataTableProps<T> {
  rows: T[];
  columns: DataTableColumn<T>[];
  getRowKey: (row: T) => string;
  page: number;
  pageSize: number;
  total: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
  onPageChange: (page: number) => void;
  onSortChange?: (key: string) => void;
}

export function DataTable<T>({
  rows,
  columns,
  getRowKey,
  page,
  pageSize,
  total,
  sortBy,
  sortOrder = "asc",
  onPageChange,
  onSortChange,
}: DataTableProps<T>) {
  const totalPages = Math.ceil(total / pageSize);

  return (
    <div className="overflow-hidden rounded-md border border-hairline bg-white">
      <div className="max-h-[70vh] overflow-auto">
        <table className="min-w-full divide-y divide-hairline text-left text-[13px] tabular-nums">
          <thead className="sticky top-0 z-10 bg-slate-50 text-xs font-semibold tracking-wide text-harbor">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  aria-sort={
                    sortBy === column.key
                      ? sortOrder === "asc"
                        ? "ascending"
                        : "descending"
                      : "none"
                  }
                  className="px-4 py-3 font-semibold"
                >
                  {column.sortable && onSortChange ? (
                    <button
                      type="button"
                      className="min-h-11 hover:text-tide"
                      onClick={() => onSortChange(column.key)}
                    >
                      {column.label}
                    </button>
                  ) : (
                    column.label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row) => (
              <tr key={getRowKey(row)} className="min-h-12 text-secondary transition-colors hover:bg-slate-50">
                {columns.map((column) => (
                  <td key={column.key} className="px-4 py-3">
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-8 text-center text-slate-600"
                >
                  No records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-hairline px-4 py-3 text-sm text-secondary">
        <span>
          {total === 0
            ? "0 records"
            : `${(page - 1) * pageSize + 1}-${Math.min(page * pageSize, total)} of ${total}`}
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            className="min-h-11 rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-tide focus-visible:ring-offset-2 disabled:opacity-50"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="min-h-11 rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-tide focus-visible:ring-offset-2 disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
