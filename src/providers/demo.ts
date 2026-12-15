import { addDays } from "date-fns";
import type {
  BreakdownDimension,
  BreakdownRow,
  DemoClient,
  Kpi,
  ReportDataProvider,
  ReportQuery,
  TimePoint,
} from "../types";
import { roas, sum } from "../utils/format";

export const DEMO_TODAY = "2026-12-15";

export const demoClients: DemoClient[] = [
  { id: "aster", name: "Aster & Co.", industry: "Wellness", theme: "ocean", seed: 11 },
  { id: "bluebird", name: "Bluebird Market", industry: "Retail", theme: "emerald", seed: 23 },
  { id: "cedar", name: "Cedar House", industry: "Home & Lifestyle", theme: "violet", seed: 37 },
];

export interface DemoProviderOptions {
  clientId?: string;
  latencyMs?: number;
  mode?: "ready" | "loading" | "error" | "empty";
}

interface CampaignSeries {
  campaignId: string;
  campaignName: string;
  clientId: string;
  points: TimePoint[];
}

const dimensionNames: Record<BreakdownDimension, string[]> = {
  campaign: ["Acquisition", "Retention", "Prospecting", "Seasonal"],
  publisher: ["North Journal", "City Review", "Daily Scope", "MarketCast", "Local Pulse"],
  creative: ["Story 30s", "Carousel", "Short Form 15s", "Static 300×250"],
  placement: ["Homepage", "Mobile Feed", "In-Article", "CTV Pre-roll"],
};

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

function iso(date: Date): `${number}-${number}-${number}` {
  return date.toISOString().slice(0, 10) as `${number}-${number}-${number}`;
}

function buildSeries(client: DemoClient, campaignIndex: number): CampaignSeries {
  const campaignNames = ["Evergreen Acquisition", "Customer Retention", "Seasonal Prospecting"];
  const seed = client.seed + campaignIndex * 5;
  const points = Array.from({ length: 240 }, (_, index) => {
    const date = addDays(new Date(`${DEMO_TODAY}T00:00:00Z`), index - 239);
    const weekly = 1 + 0.16 * Math.sin((index + seed) * 0.72);
    const trend = 0.78 + index / 310;
    const impressions = Math.round((54000 + seed * 1700) * weekly * trend);
    const conversionRate = 0.00072 + seed * 0.000013;
    const conversions = Math.max(1, Math.round(impressions * conversionRate * (1 + 0.13 * Math.cos(index * 0.31))));
    const averageOrder = 84 + seed * 3.4;
    const revenue = round(conversions * averageOrder * (1 + 0.08 * Math.sin(index * 0.4)));
    const cpm = 7.5 + seed * 0.31;
    const spend = round((impressions / 1000) * cpm * (1 + 0.05 * Math.cos(index * 0.23)));
    return { date: iso(date), impressions, conversions, revenue, spend };
  });
  return {
    campaignId: `${client.id}-campaign-${campaignIndex + 1}`,
    campaignName: campaignNames[campaignIndex],
    clientId: client.id,
    points,
  };
}

const allSeries: CampaignSeries[] = demoClients.flatMap((client) =>
  [0, 1, 2].map((campaignIndex) => buildSeries(client, campaignIndex)),
);

function filterPoints(query: ReportQuery, clientId?: string): TimePoint[] {
  const selected = allSeries.filter((series) => {
    if (clientId && series.clientId !== clientId) return false;
    if (query.campaignIds?.length && !query.campaignIds.includes(series.campaignId)) return false;
    return true;
  });
  const byDate = new Map<string, TimePoint>();
  for (const series of selected) {
    for (const point of series.points) {
      if (point.date < query.startDate || point.date > query.endDate) continue;
      const current = byDate.get(point.date) ?? { ...point, spend: 0, impressions: 0, conversions: 0, revenue: 0 };
      current.spend = round(current.spend + point.spend);
      current.impressions += point.impressions;
      current.conversions += point.conversions;
      current.revenue = round(current.revenue + point.revenue);
      byDate.set(point.date, current);
    }
  }
  return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
}

function totals(points: TimePoint[]) {
  return {
    spend: round(sum(points.map((point) => point.spend))),
    impressions: sum(points.map((point) => point.impressions)),
    conversions: sum(points.map((point) => point.conversions)),
    revenue: round(sum(points.map((point) => point.revenue))),
  };
}

export function createDemoProvider(options: DemoProviderOptions = {}): ReportDataProvider {
  const { clientId, latencyMs = 250, mode = "ready" } = options;

  async function respond<T>(value: T): Promise<T> {
    if (mode === "loading") await new Promise((resolve) => setTimeout(resolve, Math.max(latencyMs, 1000)));
    else await new Promise((resolve) => setTimeout(resolve, latencyMs));
    if (mode === "error") throw new Error("The demo data provider is temporarily unavailable.");
    if (mode === "empty") {
      if (Array.isArray(value)) return [] as T;
    }
    return value;
  }

  return {
    async getKpis(query: ReportQuery): Promise<Kpi[]> {
      const current = totals(filterPoints(query, clientId));
      const dayCount = Math.max(1, Math.round((new Date(`${query.endDate}T00:00:00Z`).getTime() - new Date(`${query.startDate}T00:00:00Z`).getTime()) / 86400000) + 1);
      const previousQuery = {
        ...query,
        startDate: iso(addDays(new Date(`${query.startDate}T00:00:00Z`), -dayCount)),
        endDate: iso(addDays(new Date(`${query.startDate}T00:00:00Z`), -1)),
      };
      const previous = totals(filterPoints(previousQuery, clientId));
      return respond([
        { id: "spend", label: "Ad spend", value: current.spend, previousValue: previous.spend, format: "currency" },
        { id: "impressions", label: "Impressions", value: current.impressions, previousValue: previous.impressions, format: "number" },
        { id: "conversions", label: "Conversions", value: current.conversions, previousValue: previous.conversions, format: "number" },
        { id: "revenue", label: "Attributed revenue", value: current.revenue, previousValue: previous.revenue, format: "currency" },
        { id: "roas", label: "ROAS", value: roas(current.revenue, current.spend), previousValue: roas(previous.revenue, previous.spend), format: "roas" },
      ]);
    },

    async getPerformance(query: ReportQuery): Promise<TimePoint[]> {
      return respond(filterPoints(query, clientId));
    },

    async getBreakdown(query: ReportQuery, dimension: BreakdownDimension): Promise<BreakdownRow[]> {
      const selected = filterPoints(query, clientId);
      const current = totals(selected);
      const names = dimensionNames[dimension];
      const weights = dimension === "campaign" ? [0.42, 0.31, 0.27] : names.map((_, index) => 0.31 - index * 0.035);
      const rows = names.map((label, index) => {
        const factor = weights[index] ?? 0.12;
        const campaignId = query.campaignIds?.[0];
        return {
          id: `${dimension}-${index + 1}`,
          label,
          dimension,
          ...(dimension === "campaign" && campaignId ? { campaignId } : {}),
          spend: round(current.spend * factor),
          impressions: Math.round(current.impressions * factor),
          conversions: Math.round(current.conversions * factor),
          revenue: round(current.revenue * factor),
          clicks: Math.round(current.conversions * (7.4 + index * 0.3)),
        };
      });
      const limited = typeof query.limit === "number" ? rows.slice(0, Math.max(0, query.limit)) : rows;
      return respond(limited);
    },
  };
}

export const demoProvider = createDemoProvider();
