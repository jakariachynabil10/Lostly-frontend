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
    <div className="staff-card overflow-hidden">
      <div className="max-h-[70vh] overflow-auto">
        <table className="min-w-full divide-y divide-[#E6E9F0] text-left text-sm tabular-nums">
          <thead className="sticky top-0 z-10 bg-[#F1F4F9] text-xs font-semibold tracking-wide text-[#4D5868]">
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
                      className="min-h-11 hover:text-[#244B9F]"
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
          <tbody className="divide-y divide-[#E6E9F0]">
            {rows.map((row) => (
              <tr key={getRowKey(row)} className="h-14 text-[#555E6B] transition-colors hover:bg-[#F7F9FC]">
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
                  className="px-4 py-8 text-center text-[#555E6B]"
                >
                  No records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E6E9F0] px-4 py-3 text-sm text-[#555E6B]">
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
            className="min-h-11 rounded-lg border border-[#D7DDE7] px-3 py-1.5 text-sm font-semibold text-[#384252] hover:bg-[#F5F6FA] disabled:opacity-50"
          >
            Previous
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            className="min-h-11 rounded-lg border border-[#D7DDE7] px-3 py-1.5 text-sm font-semibold text-[#384252] hover:bg-[#F5F6FA] disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
