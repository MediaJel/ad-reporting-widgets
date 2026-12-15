import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PerformanceChart } from "./PerformanceChart";
import { createDemoProvider } from "../providers/demo";

const query = { startDate: "2026-12-01", endDate: "2026-12-15" } as const;

describe("PerformanceChart", () => {
  it("renders a real time-series chart", async () => {
    render(<PerformanceChart provider={createDemoProvider({ clientId: "aster", latencyMs: 0 })} query={query} metric="revenue" />);
    expect(screen.getByText("Performance over time")).toBeInTheDocument();
    expect(screen.getByText("Attributed revenue")).toBeInTheDocument();
    expect(await screen.findByRole("img", { name: "Attributed revenue over time" })).toBeInTheDocument();
  });

  it("renders an empty state when no points match", async () => {
    render(<PerformanceChart provider={createDemoProvider({ latencyMs: 0, mode: "empty" })} query={query} />);
    expect(await screen.findByText("No activity for this date range")).toBeInTheDocument();
  });
});
