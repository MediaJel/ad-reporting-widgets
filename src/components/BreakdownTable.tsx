import { useMemo, useState } from "react";
import type { BreakdownDimension, BreakdownRow, WidgetBaseProps } from "../types";
import { formatMetric, roas } from "../utils/format";
import { ReportCard, ReportState } from "./ReportCard";
import { useReportQuery } from "./useReportQuery";

interface BreakdownTableProps extends WidgetBaseProps {
  dimension?: BreakdownDimension;
  pageSize?: number;
}

type SortKey = "label" | "spend" | "impressions" | "conversions" | "revenue" | "clicks" | "roas";
type SortDirection = "asc" | "desc";

const columns: Array<{ key: SortKey; label: string; format?: "currency" | "number" | "roas" }> = [
  { key: "label", label: "Name" },
  { key: "impressions", label: "Impressions", format: "number" },
  { key: "clicks", label: "Clicks", format: "number" },
  { key: "conversions", label: "Conversions", format: "number" },
  { key: "spend", label: "Spend", format: "currency" },
  { key: "revenue", label: "Revenue", format: "currency" },
  { key: "roas", label: "ROAS", format: "roas" },
];

export function BreakdownTable({ provider, query, theme = "ocean", title, dimension = "publisher", pageSize = 6, className = "" }: BreakdownTableProps) {
  const { status, data, error } = useReportQuery(() => provider.getBreakdown(query, dimension), [provider, query, dimension]);
  const [sortKey, setSortKey] = useState<SortKey>("revenue");
  const [direction, setDirection] = useState<SortDirection>("desc");
  const [page, setPage] = useState(0);

  const sorted = useMemo(() => {
    return [...(data ?? [])].sort((a, b) => {
      const left = sortKey === "label" ? a.label : sortKey === "roas" ? roas(a.revenue, a.spend) : a[sortKey];
      const right = sortKey === "label" ? b.label : sortKey === "roas" ? roas(b.revenue, b.spend) : b[sortKey];
      if (typeof left === "string" && typeof right === "string") return direction === "asc" ? left.localeCompare(right) : right.localeCompare(left);
      return direction === "asc" ? Number(left) - Number(right) : Number(right) - Number(left);
    });
  }, [data, sortKey, direction]);

  const pageCount = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, pageCount - 1);
  const rows = sorted.slice(safePage * pageSize, (safePage + 1) * pageSize);

  function sortBy(key: SortKey) {
    if (key === sortKey) setDirection((current) => current === "asc" ? "desc" : "asc");
    else {
      setSortKey(key);
      setDirection(key === "label" ? "asc" : "desc");
    }
    setPage(0);
  }

  return (
    <ReportCard title={title ?? `${dimension.charAt(0).toUpperCase()}${dimension.slice(1)} breakdown`} subtitle="Sorted and paginated performance" theme={theme} className={className}>
      {status === "loading" && <ReportState tone="loading" title={`Loading ${dimension} data`} />}
      {status === "error" && <ReportState tone="error" title={`Unable to load ${dimension} data`} detail={error?.message} />}
      {status === "success" && sorted.length === 0 && <ReportState tone="empty" title={`No ${dimension} data for this date range`} detail="Try selecting a different period." />}
      {status === "success" && sorted.length > 0 && (
        <>
          <div className="mj-table-wrap">
            <table className="mj-table">
              <caption className="mj-sr-only">Performance by {dimension}</caption>
              <thead>
                <tr>
                  {columns.map((column) => (
                    <th key={column.key} scope="col" aria-sort={sortKey === column.key ? (direction === "asc" ? "ascending" : "descending") : "none"}>
                      <button type="button" onClick={() => sortBy(column.key)} aria-label={`Sort by ${column.label}`}>
                        {column.label}<span aria-hidden="true">{sortKey === column.key ? (direction === "asc" ? " ↑" : " ↓") : ""}</span>
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => <BreakdownRow key={`${row.dimension}-${row.id}`} row={row} />)}
              </tbody>
            </table>
          </div>
          <footer className="mj-table-footer">
            <span>{safePage * pageSize + 1}–{Math.min((safePage + 1) * pageSize, sorted.length)} of {sorted.length}</span>
            <div className="mj-pagination">
              <button type="button" disabled={safePage === 0} onClick={() => setPage((current) => Math.max(0, current - 1))} aria-label="Previous page">Previous</button>
              <span>Page {safePage + 1} of {pageCount}</span>
              <button type="button" disabled={safePage >= pageCount - 1} onClick={() => setPage((current) => Math.min(pageCount - 1, current + 1))} aria-label="Next page">Next</button>
            </div>
          </footer>
        </>
      )}
    </ReportCard>
  );
}

function BreakdownRow({ row }: { row: BreakdownRow }) {
  return (
    <tr>
      <th scope="row">{row.label}</th>
      <td>{formatMetric(row.impressions, "number")}</td>
      <td>{formatMetric(row.clicks, "number")}</td>
      <td>{formatMetric(row.conversions, "number")}</td>
      <td>{formatMetric(row.spend, "currency")}</td>
      <td>{formatMetric(row.revenue, "currency")}</td>
      <td>{formatMetric(roas(row.revenue, row.spend), "roas")}</td>
    </tr>
  );
}
