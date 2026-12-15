import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { KpiScorecard } from "./KpiScorecard";
import { createDemoProvider } from "../providers/demo";

const query = { startDate: "2026-12-01", endDate: "2026-12-15" } as const;

describe("KpiScorecard", () => {
  it("renders all KPI metrics", async () => {
    render(<KpiScorecard provider={createDemoProvider({ clientId: "aster", latencyMs: 0 })} query={query} theme="ocean" />);
    expect(screen.getByText("Performance overview")).toBeInTheDocument();
    expect(await screen.findByText("Ad spend")).toBeInTheDocument();
    expect(screen.getByText("Impressions")).toBeInTheDocument();
    expect(screen.getByText("Conversions")).toBeInTheDocument();
    expect(screen.getByText("Attributed revenue")).toBeInTheDocument();
    expect(screen.getByText("ROAS")).toBeInTheDocument();
  });

  it("renders loading, error, and empty states", async () => {
    const loading = createDemoProvider({ latencyMs: 0, mode: "loading" });
    const { rerender } = render(<KpiScorecard provider={loading} query={query} />);
    expect(screen.getByText("Loading performance metrics")).toBeInTheDocument();

    rerender(<KpiScorecard provider={createDemoProvider({ latencyMs: 0, mode: "error" })} query={query} />);
    expect(await screen.findByText("Unable to load performance metrics")).toBeInTheDocument();

    rerender(<KpiScorecard provider={createDemoProvider({ latencyMs: 0, mode: "empty" })} query={query} />);
    expect(await screen.findByText("No metrics for this date range")).toBeInTheDocument();
  });
});
