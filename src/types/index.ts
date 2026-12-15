export type ISODateString = `${number}-${number}-${number}`;

export interface ReportQuery {
  startDate: ISODateString;
  endDate: ISODateString;
  timezone?: string;
  campaignIds?: string[];
  limit?: number;
}

export type MetricFormat = "currency" | "number" | "percent" | "roas";
export type PerformanceMetric = "spend" | "impressions" | "conversions" | "revenue" | "roas";
export type BreakdownDimension = "campaign" | "publisher" | "creative" | "placement";

export interface Kpi {
  id: string;
  label: string;
  value: number;
  previousValue?: number;
  format: MetricFormat;
}

export interface TimePoint {
  date: ISODateString;
  spend: number;
  impressions: number;
  conversions: number;
  revenue: number;
}

export interface BreakdownRow {
  id: string;
  label: string;
  dimension: BreakdownDimension;
  campaignId?: string;
  spend: number;
  impressions: number;
  conversions: number;
  revenue: number;
  clicks: number;
}

export interface ReportDataProvider {
  getKpis(query: ReportQuery): Promise<Kpi[]>;
  getPerformance(query: ReportQuery): Promise<TimePoint[]>;
  getBreakdown(query: ReportQuery, dimension: BreakdownDimension): Promise<BreakdownRow[]>;
}

export type WidgetTheme = "ocean" | "violet" | "emerald" | "amber" | "midnight" | "light";

export interface WidgetBaseProps {
  provider: ReportDataProvider;
  query: ReportQuery;
  theme?: WidgetTheme;
  title?: string;
  className?: string;
}

export interface DemoClient {
  id: string;
  name: string;
  industry: string;
  theme: WidgetTheme;
  seed: number;
}
