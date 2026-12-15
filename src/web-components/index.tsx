import { createRoot, Root } from "react-dom/client";
import { addDays, formatISO } from "date-fns";
import type { BreakdownDimension, PerformanceMetric, ReportQuery, WidgetTheme } from "../types";
import { KpiScorecard } from "../components/KpiScorecard";
import { PerformanceChart } from "../components/PerformanceChart";
import { BreakdownTable } from "../components/BreakdownTable";
import { getDataProvider } from "../providers/registry";
import { demoProvider } from "../providers/demo";
import styles from "../styles.css?inline";

function defaultQuery(): ReportQuery {
  const end = new Date();
  const start = addDays(end, -29);
  return {
    startDate: formatISO(start, { representation: "date" }) as ReportQuery["startDate"],
    endDate: formatISO(end, { representation: "date" }) as ReportQuery["endDate"],
  };
}

abstract class ReportElement extends HTMLElement {
  protected root?: Root;

  connectedCallback() {
    const shadow = this.shadowRoot ?? this.attachShadow({ mode: "open" });
    const style = document.createElement("style");
    style.textContent = styles;
    shadow.appendChild(style);
    this.root = createRoot(shadow);
    this.render();
  }

  disconnectedCallback() {
    this.root?.unmount();
  }

  attributeChangedCallback() {
    if (this.root) this.render();
  }

  protected get provider() {
    const name = this.getAttribute("provider") ?? "demo";
    return name === "demo" ? demoProvider : getDataProvider(name);
  }

  protected get query(): ReportQuery {
    const fallback = defaultQuery();
    return {
      startDate: (this.getAttribute("start-date") ?? fallback.startDate) as ReportQuery["startDate"],
      endDate: (this.getAttribute("end-date") ?? fallback.endDate) as ReportQuery["endDate"],
      timezone: this.getAttribute("timezone") ?? "UTC",
    };
  }

  protected get theme(): WidgetTheme {
    return (this.getAttribute("theme") ?? "ocean") as WidgetTheme;
  }

  protected get widgetTitle(): string | undefined {
    return this.getAttribute("title") ?? undefined;
  }

  protected render() {
    throw new Error("render() must be implemented by the widget.");
  }
}

class MjKpiScorecard extends ReportElement {
  static get observedAttributes() { return ["provider", "theme", "title", "start-date", "end-date", "timezone"]; }
  protected render() {
    this.root?.render(<KpiScorecard provider={this.provider} query={this.query} theme={this.theme} title={this.widgetTitle} />);
  }
}

class MjPerformanceChart extends ReportElement {
  static get observedAttributes() { return ["provider", "theme", "title", "metric", "start-date", "end-date", "timezone"]; }
  protected render() {
    this.root?.render(<PerformanceChart provider={this.provider} query={this.query} theme={this.theme} title={this.widgetTitle} metric={(this.getAttribute("metric") ?? "revenue") as PerformanceMetric} />);
  }
}

class MjBreakdownTable extends ReportElement {
  static get observedAttributes() { return ["provider", "theme", "title", "dimension", "limit", "start-date", "end-date", "timezone"]; }
  protected render() {
    const limit = Number(this.getAttribute("limit"));
    this.root?.render(<BreakdownTable provider={this.provider} query={{ ...this.query, ...(limit > 0 ? { limit } : {}) }} theme={this.theme} title={this.widgetTitle} dimension={(this.getAttribute("dimension") ?? "publisher") as BreakdownDimension} />);
  }
}

export function defineWidgets(): void {
  if (!customElements.get("mj-kpi-scorecard")) customElements.define("mj-kpi-scorecard", MjKpiScorecard);
  if (!customElements.get("mj-performance-chart")) customElements.define("mj-performance-chart", MjPerformanceChart);
  if (!customElements.get("mj-breakdown-table")) customElements.define("mj-breakdown-table", MjBreakdownTable);
}
