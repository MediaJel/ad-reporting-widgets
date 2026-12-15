import { describe, expect, it } from "vitest";
import { createDemoProvider } from "./demo";
import type { ReportQuery } from "../types";

const query: ReportQuery = {
  startDate: "2026-12-01",
  endDate: "2026-12-15",
  timezone: "UTC",
};

describe("demo reporting provider", () => {
  it("returns deterministic daily points within the requested range", async () => {
    const provider = createDemoProvider({ clientId: "aster", latencyMs: 0 });
    const points = await provider.getPerformance(query);
    expect(points).toHaveLength(15);
    expect(points[0].date).toBe("2026-12-01");
      expect(points.at(-1)?.date).toBe("2026-12-15");
    expect(points.every((point) => point.revenue > 0 && point.spend > 0)).toBe(true);
  });

  it("returns KPI totals and previous-period comparisons", async () => {
    const provider = createDemoProvider({ clientId: "aster", latencyMs: 0 });
    const kpis = await provider.getKpis(query);
    expect(kpis.map((kpi) => kpi.id)).toEqual(["spend", "impressions", "conversions", "revenue", "roas"]);
    expect(kpis.every((kpi) => kpi.value > 0 && kpi.previousValue !== undefined)).toBe(true);
  });

  it("supports dimensions and limits", async () => {
    const provider = createDemoProvider({ clientId: "aster", latencyMs: 0 });
    const rows = await provider.getBreakdown({ ...query, limit: 3 }, "publisher");
    expect(rows).toHaveLength(3);
    expect(rows.every((row) => row.dimension === "publisher")).toBe(true);
    expect(rows.every((row) => row.revenue > 0 && row.clicks > 0)).toBe(true);
  });

  it("supports empty and error states", async () => {
    const empty = createDemoProvider({ latencyMs: 0, mode: "empty" });
    expect(await empty.getPerformance(query)).toEqual([]);
    const failure = createDemoProvider({ latencyMs: 0, mode: "error" });
    await expect(failure.getPerformance(query)).rejects.toThrow("temporarily unavailable");
  });
});
