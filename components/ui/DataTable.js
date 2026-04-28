"use client";

import { useMemo, useState } from "react";
import { ChevronUp, ChevronDown, ArrowUpDown, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { EmptyState } from "./EmptyState";

/**
 * Lightweight, accessible table:
 * columns: [{ key, header, render?(row), sortable?, align?, width? }]
 * rows: array of records
 * searchable: bool — adds a search input at the top
 * searchKeys: string[] — fields to match
 * actions: optional toolbar node rendered to the right of search
 * emptyTitle/emptyDescription: empty-state copy
 * pageSize: optional, when set enables pagination
 */
export function DataTable({
  columns,
  rows,
  searchable = false,
  searchKeys = [],
  actions,
  emptyTitle = "No records yet",
  emptyDescription = "Records you add will appear here.",
  emptyIcon,
  pageSize,
  initialSort,
}) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState(initialSort || null);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    if (!query) return rows;
    const q = query.toLowerCase();
    return rows.filter((r) =>
      searchKeys.some((k) =>
        String(r[k] ?? "")
          .toLowerCase()
          .includes(q)
      )
    );
  }, [rows, query, searchKeys]);

  const sorted = useMemo(() => {
    if (!sort) return filtered;
    const { key, dir } = sort;
    const copy = [...filtered];
    copy.sort((a, b) => {
      const va = a[key];
      const vb = b[key];
      if (va == null && vb == null) return 0;
      if (va == null) return 1;
      if (vb == null) return -1;
      if (typeof va === "number" && typeof vb === "number") {
        return dir === "asc" ? va - vb : vb - va;
      }
      return dir === "asc"
        ? String(va).localeCompare(String(vb))
        : String(vb).localeCompare(String(va));
    });
    return copy;
  }, [filtered, sort]);

  const total = sorted.length;
  const pages = pageSize ? Math.max(1, Math.ceil(total / pageSize)) : 1;
  const safePage = Math.min(page, pages);
  const display = pageSize
    ? sorted.slice((safePage - 1) * pageSize, safePage * pageSize)
    : sorted;

  const toggleSort = (key) => {
    setSort((s) => {
      if (!s || s.key !== key) return { key, dir: "asc" };
      if (s.dir === "asc") return { key, dir: "desc" };
      return null;
    });
  };

  return (
    <div className="card overflow-hidden">
      {(searchable || actions) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line/70 px-4 py-3 sm:px-5">
          {searchable ? (
            <div className="relative w-full max-w-xs">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search…"
                className="input-base pl-9"
                aria-label="Search table"
              />
            </div>
          ) : (
            <span />
          )}
          {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
        </div>
      )}
      <div className="overflow-x-auto">
        {display.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={emptyIcon}
              title={emptyTitle}
              description={emptyDescription}
            />
          </div>
        ) : (
          <table className="table-base min-w-full">
            <thead>
              <tr>
                {columns.map((c) => {
                  const isSorted = sort?.key === c.key;
                  return (
                    <th
                      key={c.key}
                      style={c.width ? { width: c.width } : undefined}
                      className={cn(
                        c.align === "right" && "text-right",
                        c.align === "center" && "text-center"
                      )}
                    >
                      {c.sortable ? (
                        <button
                          onClick={() => toggleSort(c.key)}
                          className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-wide text-ink-mute hover:text-ink"
                        >
                          {c.header}
                          {isSorted ? (
                            sort.dir === "asc" ? (
                              <ChevronUp className="h-3.5 w-3.5" />
                            ) : (
                              <ChevronDown className="h-3.5 w-3.5" />
                            )
                          ) : (
                            <ArrowUpDown className="h-3.5 w-3.5 opacity-60" />
                          )}
                        </button>
                      ) : (
                        c.header
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {display.map((row, i) => (
                <tr key={row.id || i}>
                  {columns.map((c) => (
                    <td
                      key={c.key}
                      className={cn(
                        c.align === "right" && "text-right",
                        c.align === "center" && "text-center"
                      )}
                    >
                      {c.render ? c.render(row) : row[c.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {pageSize && total > pageSize ? (
        <div className="flex items-center justify-between border-t border-line/70 px-4 py-3 text-xs text-ink-mute sm:px-5">
          <span>
            Showing {(safePage - 1) * pageSize + 1}–
            {Math.min(safePage * pageSize, total)} of {total}
          </span>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={safePage <= 1}
              className="rounded-lg px-2.5 py-1.5 hover:bg-surface-subtle disabled:opacity-40"
            >
              Prev
            </button>
            <span className="px-2">
              {safePage} / {pages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(pages, p + 1))}
              disabled={safePage >= pages}
              className="rounded-lg px-2.5 py-1.5 hover:bg-surface-subtle disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export default DataTable;
