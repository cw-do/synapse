import type { ReactNode } from "react";

type TableColumn = {
  key: string;
  label: string;
};

type TableRow = {
  id: string;
  cells: Record<string, ReactNode>;
};

type SimpleTableProps = {
  columns: TableColumn[];
  rows: TableRow[];
};

export function SimpleTable({ columns, rows }: SimpleTableProps) {
  const template = `repeat(${columns.length}, minmax(0, 1fr))`;

  return (
    <div className="overflow-hidden rounded-2xl border border-border bg-surface-muted">
      <div className="hidden border-b border-border bg-surface md:grid" style={{ gridTemplateColumns: template }}>
        {columns.map((column) => (
          <div key={column.key} className="px-4 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-muted">
            {column.label}
          </div>
        ))}
      </div>
      {rows.map((row) => (
        <div key={row.id} className="border-t border-border first:border-t-0 md:grid" style={{ gridTemplateColumns: template }}>
          {columns.map((column) => (
            <div key={column.key} className="px-4 py-4 text-sm text-muted">
              <div className="mb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted md:hidden">
                {column.label}
              </div>
              {row.cells[column.key]}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
