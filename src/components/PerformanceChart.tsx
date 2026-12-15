import { useMemo } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { PerformanceMetric, WidgetBaseProps } from "../types";
import { formatChartDate, formatMetric, roas } from "../utils/format";
import { ReportCard, ReportState } from "./ReportCard";
import { useReportQuery } from "./useReportQuery";

interface PerformanceChartProps extends WidgetBaseProps {
  metric?: PerformanceMetric;
  height?: number;
  showLegend?: boolean;
}

const metricLabels: Record<PerformanceMetric, string> = {
  spend: "Ad spend",
  impressions: "Impressions",
  conversions: "Conversions",
  revenue: "Attributed revenue",
  roas: "ROAS",
};

const metricFormats: Record<PerformanceMetric, "currency" | "number" | "roas"> = {
  spend: "currency",
  impressions: "number",
  conversions: "number",
  revenue: "currency",
  roas: "roas",
};

export function PerformanceChart({ provider, query, theme = "ocean", title = "Performance over time", metric = "revenue", height = 320, showLegend = true, className = "" }: PerformanceChartProps) {
  const { status, data, error } = useReportQuery(() => provider.getPerformance(query), [provider, query]);
  const points = useMemo(() => (data ?? []).map((point) => ({ ...point, roas: roas(point.revenue, point.spend) })), [data]);

  return (
    <ReportCard title={title} subtitle={metricLabels[metric]} theme={theme} className={className}>
      {status === "loading" && <ReportState tone="loading" title="Loading time-series data" />}
      {status === "error" && <ReportState tone="error" title="Unable to load time-series data" detail={error?.message} />}
      {status === "success" && points.length === 0 && <ReportState tone="empty" title="No activity for this date range" detail="Try selecting a different period." />}
      {status === "success" && points.length > 0 && (
        <div className="mj-chart" style={{ height }} role="img" aria-label={`${metricLabels[metric]} over time`}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={points} margin={{ top: 10, right: 12, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="mj-performance-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--mj-accent)" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="var(--mj-accent)" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke="var(--mj-border)" strokeDasharray="4 4" />
              <XAxis dataKey="date" tickFormatter={formatChartDate} tickLine={false} axisLine={false} tick={{ fill: "var(--mj-muted-text)", fontSize: 11 }} minTickGap={24} />
              <YAxis tickFormatter={(value) => formatMetric(Number(value), metricFormats[metric], true)} tickLine={false} axisLine={false} width={58} tick={{ fill: "var(--mj-muted-text)", fontSize: 11 }} />
              <Tooltip
                labelFormatter={formatChartDate}
                formatter={(value) => [formatMetric(Number(value), metricFormats[metric]), metricLabels[metric]]}
                contentStyle={{ background: "var(--mj-card)", border: "1px solid var(--mj-border)", borderRadius: 10, color: "var(--mj-text)" }}
              />
              {showLegend && <Legend formatter={() => metricLabels[metric]} wrapperStyle={{ color: "var(--mj-muted-text)", fontSize: 12 }} />}
              <Area type="monotone" dataKey={metric} name={metricLabels[metric]} stroke="var(--mj-accent)" strokeWidth={2.5} fill="url(#mj-performance-fill)" dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: "var(--mj-card)" }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </ReportCard>
  );
}
