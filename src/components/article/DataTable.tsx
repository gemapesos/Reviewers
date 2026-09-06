import type { ReactNode } from "react";

type DataTableProps = {
  children: ReactNode;
  caption?: string;
};

export function DataTable({ children, caption }: DataTableProps) {
  return (
    <div className="data-table-wrap">
      {children}
      {caption ? <p className="data-table-caption">{caption}</p> : null}
    </div>
  );
}
