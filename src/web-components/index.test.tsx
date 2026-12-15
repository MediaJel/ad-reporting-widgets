import { describe, expect, it } from "vitest";
import { defineWidgets } from "./index";

describe("Web Components", () => {
  it("mounts reporting widgets with the demo provider", async () => {
    defineWidgets();
    const element = document.createElement("mj-kpi-scorecard");
    element.setAttribute("provider", "demo");
    element.setAttribute("theme", "violet");
    element.setAttribute("start-date", "2026-12-01");
    element.setAttribute("end-date", "2026-12-15");
    document.body.appendChild(element);

    expect(element.shadowRoot).not.toBeNull();
    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(element.shadowRoot?.textContent).toContain("Performance overview");
    expect(element.shadowRoot?.textContent).toContain("Ad spend");
    expect(element.shadowRoot?.querySelector('[data-mj-theme="violet"]')).not.toBeNull();
    element.remove();
  });

  it("mounts chart and table elements", async () => {
    defineWidgets();
    const chart = document.createElement("mj-performance-chart");
    chart.setAttribute("metric", "spend");
    chart.setAttribute("start-date", "2026-12-01");
    chart.setAttribute("end-date", "2026-12-15");
    const table = document.createElement("mj-breakdown-table");
    table.setAttribute("dimension", "publisher");
    table.setAttribute("start-date", "2026-12-01");
    table.setAttribute("end-date", "2026-12-15");
    document.body.append(chart, table);

    await new Promise((resolve) => setTimeout(resolve, 400));
    expect(chart.shadowRoot?.textContent).toContain("Ad spend");
    expect(table.shadowRoot?.textContent).toContain("North Journal");
    chart.remove();
    table.remove();
  });
});
