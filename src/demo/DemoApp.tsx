import { useEffect, useMemo, useState } from "react";
import { addDays, formatISO } from "date-fns";
import { BreakdownTable } from "../components/BreakdownTable";
import { KpiScorecard } from "../components/KpiScorecard";
import { PerformanceChart } from "../components/PerformanceChart";
import { createDemoProvider, DEMO_TODAY, demoClients, DemoProviderOptions } from "../providers/demo";
import type { BreakdownDimension, PerformanceMetric, ReportQuery, WidgetTheme } from "../types";

const themes: WidgetTheme[] = ["ocean", "violet", "emerald", "amber", "midnight", "light"];
const metrics: PerformanceMetric[] = ["revenue", "spend", "conversions", "impressions", "roas"];
const dimensions: BreakdownDimension[] = ["publisher", "campaign", "creative", "placement"];

export function DemoApp() {
  const [clientId, setClientId] = useState(demoClients[0].id);
  const [theme, setTheme] = useState<WidgetTheme>(demoClients[0].theme);
  const [rangeDays, setRangeDays] = useState(30);
  const [metric, setMetric] = useState<PerformanceMetric>("revenue");
  const [dimension, setDimension] = useState<BreakdownDimension>("publisher");
  const [pageSize, setPageSize] = useState(6);
  const [mode, setMode] = useState<DemoProviderOptions["mode"]>("ready");
  const [copied, setCopied] = useState(false);

  const client = demoClients.find((item) => item.id === clientId) ?? demoClients[0];
  useEffect(() => setTheme(client.theme), [client.theme]);

  const query: ReportQuery = useMemo(() => {
    const end = new Date(`${DEMO_TODAY}T00:00:00Z`);
    return {
      startDate: formatISO(addDays(end, -(rangeDays - 1)), { representation: "date" }) as ReportQuery["startDate"],
      endDate: DEMO_TODAY,
      timezone: "UTC",
    };
  }, [rangeDays]);

  const provider = useMemo(() => createDemoProvider({ clientId, latencyMs: 350, mode }), [clientId, mode]);
  const embedCode = `<mj-kpi-scorecard provider="demo" theme="${theme}"></mj-kpi-scorecard>\n<mj-performance-chart provider="demo" metric="${metric}" theme="${theme}"></mj-performance-chart>\n<mj-breakdown-table provider="demo" dimension="${dimension}" theme="${theme}"></mj-breakdown-table>`;

  async function copyEmbed() {
    await navigator.clipboard.writeText(embedCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  return (
    <div className="demo-shell">
      <header className="demo-header">
        <a className="demo-brand" href="#overview" aria-label="MediaJel reporting widgets home">
          <img className="demo-brand-logo" src="./docs/brand/mediajel-wordmark-dark.svg" alt="MediaJel" />
          <span><strong>Reporting Widgets</strong></span>
        </a>
        <nav className="demo-nav" aria-label="Demo sections">
          <a href="#overview">Overview</a>
          <a href="#embed">Embed</a>
          <a href="#provider">Data provider</a>
        </nav>
        <span className="demo-status"><span aria-hidden="true" /> Synthetic data · no credentials</span>
      </header>

      <main>
        <section className="demo-hero" id="overview">
          <div className="demo-hero-copy">
            <span className="demo-eyebrow">Embeddable reporting for agencies</span>
            <h1>Your clients. Your brand.<br /><span>Their results.</span></h1>
            <p>Production-inspired KPIs, performance charts, and breakdowns that plug into your application through one typed data contract.</p>
          </div>
          <div className="demo-hero-card">
            <span>Included in the MVP</span>
            <strong>3 reporting widgets</strong>
            <ul>
              <li>KPI scorecards</li>
              <li>Performance charts</li>
              <li>Breakdown tables</li>
            </ul>
          </div>
        </section>

        <section className="demo-controls" aria-label="Dashboard controls">
          <label htmlFor="demo-client">Client
            <select id="demo-client" value={clientId} onChange={(event) => setClientId(event.target.value)}>
              {demoClients.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
            </select>
          </label>
          <label htmlFor="demo-theme">Theme
            <select id="demo-theme" value={theme} onChange={(event) => setTheme(event.target.value as WidgetTheme)}>
              {themes.map((item) => <option key={item} value={item}>{item.charAt(0).toUpperCase() + item.slice(1)}</option>)}
            </select>
          </label>
          <label htmlFor="demo-range">Date range
            <select id="demo-range" value={rangeDays} onChange={(event) => setRangeDays(Number(event.target.value))}>
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
            </select>
          </label>
          <label htmlFor="demo-mode">Provider state
            <select id="demo-mode" value={mode} onChange={(event) => setMode(event.target.value as DemoProviderOptions["mode"])}>
              <option value="ready">Ready</option>
              <option value="loading">Loading</option>
              <option value="error">Error</option>
              <option value="empty">Empty</option>
            </select>
          </label>
          <button className="demo-print" type="button" onClick={() => window.print()}>Print report</button>
        </section>

        <section className="demo-client-heading">
          <div>
            <span className="demo-client-logo" data-theme={theme}>{client.name.charAt(0)}</span>
            <div>
              <h2>{client.name}</h2>
              <p>{client.industry} · {rangeDays}-day performance report</p>
            </div>
          </div>
          <span className="demo-live-badge"><span aria-hidden="true" /> Demo data</span>
        </section>

        <section className="demo-report" aria-label={`${client.name} reporting dashboard`}>
          <KpiScorecard provider={provider} query={query} theme={theme} />
          <div className="demo-chart-controls">
            <label htmlFor="demo-metric">Chart metric
              <select id="demo-metric" value={metric} onChange={(event) => setMetric(event.target.value as PerformanceMetric)}>
                {metrics.map((item) => <option key={item} value={item}>{item === "roas" ? "ROAS" : item.charAt(0).toUpperCase() + item.slice(1)}</option>)}
              </select>
            </label>
            <label htmlFor="demo-dimension">Breakdown
              <select id="demo-dimension" value={dimension} onChange={(event) => setDimension(event.target.value as BreakdownDimension)}>
                {dimensions.map((item) => <option key={item} value={item}>{item.charAt(0).toUpperCase() + item.slice(1)}</option>)}
              </select>
            </label>
            <label htmlFor="demo-page-size">Rows
              <select id="demo-page-size" value={pageSize} onChange={(event) => setPageSize(Number(event.target.value))}>
                <option value={3}>3 per page</option>
                <option value={6}>6 per page</option>
                <option value={10}>10 per page</option>
              </select>
            </label>
          </div>
          <PerformanceChart provider={provider} query={query} theme={theme} metric={metric} />
          <BreakdownTable provider={provider} query={query} theme={theme} dimension={dimension} pageSize={pageSize} />
        </section>

        <section className="demo-code-section" id="embed">
          <div className="demo-section-heading">
            <div>
              <span className="demo-eyebrow">Embed anywhere</span>
              <h2>Three tags. One reporting surface.</h2>
            </div>
            <button type="button" onClick={copyEmbed}>{copied ? "Copied" : "Copy embed code"}</button>
          </div>
          <pre><code>{embedCode}</code></pre>
        </section>

        <section className="demo-code-section" id="provider">
          <div className="demo-section-heading">
            <div>
              <span className="demo-eyebrow">Your data, your API</span>
              <h2>Implement one provider.</h2>
            </div>
          </div>
          <pre><code>{`interface ReportDataProvider {
  getKpis(query: ReportQuery): Promise<Kpi[]>
  getPerformance(query: ReportQuery): Promise<TimePoint[]>
  getBreakdown(query: ReportQuery, dimension: BreakdownDimension): Promise<BreakdownRow[]>
}`}</code></pre>
        </section>
      </main>

      <footer className="demo-footer">
        <span>MediaJel Engineering · Apache-2.0</span>
        <span>Built for agencies and the clients they serve.</span>
      </footer>
    </div>
  );
}
