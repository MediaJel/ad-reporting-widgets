import { describe, expect, it } from "vitest";
import { formatMetric, metricDelta, roas } from "./format";

describe("formatting utilities", () => {
  it("formats currencies, counts, percentages, and ratios", () => {
    expect(formatMetric(1250.5, "currency")).toBe("$1,250.50");
    expect(formatMetric(1250000, "number", true)).toBe("1.3M");
    expect(formatMetric(0.126, "percent")).toBe("12.6%");
    expect(formatMetric(3.24, "roas")).toBe("3.24×");
  });

  it("computes period deltas", () => {
    expect(metricDelta(120, 100)).toEqual({ direction: "up", label: "+20.0%" });
    expect(metricDelta(80, 100)).toEqual({ direction: "down", label: "-20.0%" });
    expect(metricDelta(100, 100)).toEqual({ direction: "flat", label: "No change" });
    expect(metricDelta(10, 0)).toEqual({ direction: "up", label: "New" });
  });

  it("avoids division by zero", () => {
    expect(roas(100, 0)).toBe(0);
    expect(roas(300, 100)).toBe(3);
  });
});
