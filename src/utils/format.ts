import type { MetricFormat } from "../types";

const wholeNumber = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const compactNumber = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

export function formatMetric(value: number, format: MetricFormat, compact = false): string {
  if (format === "currency") {
    const formatted = compact
      ? compactNumber.format(value)
      : value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return `$${formatted}`;
  }
  if (format === "percent") return `${(value * 100).toFixed(1)}%`;
  if (format === "roas") return `${value.toFixed(2)}×`;
  return compact ? compactNumber.format(value) : wholeNumber.format(value);
}

export function formatChartDate(value: string): string {
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

export function metricDelta(value: number, previous?: number): { direction: "up" | "down" | "flat"; label: string } {
  if (previous === undefined || previous === value) return { direction: "flat", label: "No change" };
  if (previous === 0) return { direction: value > 0 ? "up" : "flat", label: "New" };
  const change = ((value - previous) / Math.abs(previous)) * 100;
  return {
    direction: change > 0 ? "up" : change < 0 ? "down" : "flat",
    label: `${change > 0 ? "+" : ""}${change.toFixed(1)}%`,
  };
}

export function roas(revenue: number, spend: number): number {
  return spend > 0 ? revenue / spend : 0;
}

export function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}
