import type { ReactNode } from "react";
import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  className?: string;
  cell: (row: T) => ReactNode;
}

export interface DataTableProps<T> {
  data: T[];
  columns: DataTableColumn<T>[];
  getRowId: (row: T) => string;
  emptyTitle?: string;
  emptyDescription?: string;
  footerLabel?: string;
  className?: string;
}

export function DataTable<T>({
  data,
  columns,
  getRowId,
  emptyTitle = "No records found",
  emptyDescription = "Try adjusting your search query or filters.",
  footerLabel,
  className,
}: DataTableProps<T>) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border border-border bg-surface",
        className
      )}
    >
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-surface-muted/60">
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={cn(
                    "whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wide text-foreground-muted",
                    column.className
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-12 text-center">
                  <div className="mx-auto flex max-w-sm flex-col items-center">
                    <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-md border border-border bg-surface-muted text-foreground-muted">
                      <Inbox className="h-4 w-4" aria-hidden="true" />
                    </div>
                    <p className="text-sm font-medium text-foreground">
                      {emptyTitle}
                    </p>
                    <p className="mt-1 text-xs text-foreground-muted">
                      {emptyDescription}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              data.map((row) => (
                <tr
                  key={getRowId(row)}
                  className="transition-colors hover:bg-background/80"
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={cn(
                        "px-4 py-3 align-middle text-sm text-foreground",
                        column.className
                      )}
                    >
                      {column.cell(row)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between border-t border-border bg-surface-muted/30 px-4 py-2.5 text-xs text-foreground-muted">
        <span>
          {footerLabel ??
            `Showing ${data.length} ${data.length === 1 ? "record" : "records"}`}
        </span>
        <span className="hidden sm:inline">Sample dataset &middot; Ready for MySQL</span>
      </div>
    </div>
  );
}
