import type { Kpi, WidgetBaseProps } from "../types";
import { formatMetric, metricDelta } from "../utils/format";
import { ReportCard, ReportState } from "./ReportCard";
import { useReportQuery } from "./useReportQuery";

export function KpiScorecard({ provider, query, theme = "ocean", title = "Performance overview", className = "" }: WidgetBaseProps) {
  const { status, data, error } = useReportQuery(() => provider.getKpis(query), [provider, query]);

  return (
    <ReportCard title={title} subtitle="Current period compared with the previous period" theme={theme} className={className}>
      {status === "loading" && <ReportState tone="loading" title="Loading performance metrics" />}
      {status === "error" && <ReportState tone="error" title="Unable to load performance metrics" detail={error?.message} />}
      {status === "success" && data && data.length === 0 && <ReportState tone="empty" title="No metrics for this date range" detail="Try selecting a different period." />}
      {status === "success" && data && data.length > 0 && (
        <div className="mj-kpi-grid">
          {data.map((kpi) => <KpiTile key={kpi.id} kpi={kpi} />)}
        </div>
      )}
    </ReportCard>
  );
}

function KpiTile({ kpi }: { kpi: Kpi }) {
  const delta = metricDelta(kpi.value, kpi.previousValue);
  return (
    <article className="mj-kpi-tile">
      <span className="mj-kpi-label">{kpi.label}</span>
      <strong className="mj-kpi-value" title={formatMetric(kpi.value, kpi.format)}>{formatMetric(kpi.value, kpi.format)}</strong>
      <span className={`mj-kpi-delta mj-delta-${delta.direction}`}>
        <span aria-hidden="true">{delta.direction === "up" ? "↗" : delta.direction === "down" ? "↘" : "→"}</span>
        {delta.label}
        <span className="mj-sr-only"> compared with the previous period</span>
      </span>
    </article>
  );
}
