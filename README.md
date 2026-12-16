<div align="center">
  <img src="docs/social-preview.png" alt="MediaJel Reporting Widgets — embeddable analytics for agencies" width="100%" />

  <p>
    <a href="https://mediajel.github.io/ad-reporting-widgets/"><img src="https://img.shields.io/badge/▶_Live_demo-0ea5e9?style=flat-square" alt="Live demo" /></a>
    <a href="https://github.com/MediaJel/ad-reporting-widgets/actions/workflows/ci.yml"><img src="https://github.com/MediaJel/ad-reporting-widgets/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache_2.0-0ea5e9?style=flat-square" alt="Apache 2.0 license" /></a>
    <a href="https://www.typescriptlang.org"><img src="https://img.shields.io/badge/React_+_TypeScript-3178c6?style=flat-square&logo=react" alt="React and TypeScript" /></a>
  </p>

  <p><strong>Client-ready advertising reports. Your brand. Your API.</strong><br />
  Embeddable KPIs, charts, and breakdowns for agencies and the clients they serve.</p>

  <p>
    <a href="https://mediajel.github.io/ad-reporting-widgets/">🌐 Explore the live demo</a> ·
    <a href="docs/demo.webm">🎬 Watch the walkthrough</a> ·
    <a href="docs/data-provider.md">🔌 Data-provider guide</a> ·
    <a href="docs/architecture.md">🏗️ Architecture</a>
  </p>
</div>

---

## ✨ Three widgets. One reporting surface.

<table>
  <tr>
    <td width="33%"><strong>📊 KPI scorecards</strong><br />Spend, impressions, conversions, attributed revenue, and ROAS—with previous-period comparisons.</td>
    <td width="33%"><strong>📈 Performance charts</strong><br />Daily trends for spend, impressions, conversions, revenue, or ROAS.</td>
    <td width="33%"><strong>🔎 Breakdown tables</strong><br />Campaign, publisher, creative, or placement performance with sorting and pagination.</td>
  </tr>
</table>

### Built for real agency workflows

- 🔌 **Bring any reporting API** by implementing one typed provider interface.
- ⚛️ **Embed your way** with React components or plain-HTML Web Components.
- 🎨 **Make every report yours** with agency and client themes isolated from page styles.
- 🧭 **Handle every state** with consistent loading, error, and empty experiences.
- 🖨️ **Share client-ready output** with dedicated print styling.
- 🧪 **Evaluate without credentials** using the complete synthetic agency demo.

## 🎬 See it in action

<a href="https://mediajel.github.io/ad-reporting-widgets/">
  <img src="docs/demo-dashboard.png" alt="Interactive agency reporting dashboard with KPIs, performance chart, and publisher breakdown" width="100%" />
</a>

<p align="center"><strong><a href="https://mediajel.github.io/ad-reporting-widgets/">Open the interactive demo</a></strong> · <a href="docs/demo.webm">Watch the recorded walkthrough</a></p>

The demo includes three fictional clients, six themes, date-range controls, metric and dimension controls, pagination, provider failure states, print output, and copyable embed code.

## 🚀 Run the demo

Requires Bun 1.3.8 or compatible tooling.

```bash
git clone https://github.com/MediaJel/ad-reporting-widgets.git
cd ad-reporting-widgets
bun install
bun run dev
```

Open **http://localhost:4173**.

## ⚛️ React quickstart

```tsx
import {
  KpiScorecard,
  PerformanceChart,
  BreakdownTable,
  createDemoProvider,
} from "@mediajel/reporting-widgets";
import "@mediajel/reporting-widgets/styles.css";

const provider = createDemoProvider({ clientId: "aster" });
const query = { startDate: "2026-12-01", endDate: "2026-12-15" };

export function Dashboard() {
  return (
    <>
      <KpiScorecard provider={provider} query={query} theme="ocean" />
      <PerformanceChart provider={provider} query={query} metric="revenue" theme="ocean" />
      <BreakdownTable provider={provider} query={query} dimension="publisher" theme="ocean" />
    </>
  );
}
```

## 🧩 Web Component quickstart

```html
<link rel="stylesheet" href="dist/cdn/mediajel-widgets.css" />
<script src="dist/cdn/mediajel-widgets.global.iife.js"></script>
<script>
  MediajelWidgets.defineWidgets();
</script>

<mj-kpi-scorecard provider="demo" theme="ocean"></mj-kpi-scorecard>
<mj-performance-chart provider="demo" metric="revenue" theme="ocean"></mj-performance-chart>
<mj-breakdown-table provider="demo" dimension="publisher" theme="ocean"></mj-breakdown-table>
```

The CDN bundle includes React and the chart runtime. The ESM package keeps React as an external dependency and includes TypeScript declarations.

## 🔌 Implement your provider

```ts
import type { ReportDataProvider } from "@mediajel/reporting-widgets";

export const agencyProvider: ReportDataProvider = {
  async getKpis(query) {
    const response = await fetch(`/api/reporting/kpis?start=${query.startDate}&end=${query.endDate}`);
    return response.json();
  },
  async getPerformance(query) {
    const response = await fetch(`/api/reporting/daily?start=${query.startDate}&end=${query.endDate}`);
    return response.json();
  },
  async getBreakdown(query, dimension) {
    const response = await fetch(`/api/reporting/${dimension}?start=${query.startDate}&end=${query.endDate}`);
    return response.json();
  },
};
```

See [the data-provider guide](docs/data-provider.md) for field definitions and an API-backed example.

## 🎨 Six themes included

| Theme | Best for |
|---|---|
| 🌊 `ocean` | Cool blue agency reporting |
| 🟣 `violet` | Bold, modern client portals |
| 🟢 `emerald` | Growth and performance dashboards |
| 🟡 `amber` | Warm, high-contrast reports |
| 🌑 `midnight` | Dark reporting surfaces |
| ⚪ `light` | Minimal white-label embedding |

## ✅ Build and verify

```bash
bun run typecheck   # TypeScript checks
bun run test        # Provider, component, and Web Component tests
bun run build       # ESM, declarations, CDN bundle, and demo
bun run check       # All of the above
```

The project includes unit tests, rendering tests, and real browser checks for client controls, sorting, pagination, failure states, responsive layout, and print CSS.

## 🗂️ Project structure

```text
src/
├── components/       React widgets and shared rendering behavior
├── providers/        Demo data, provider registry, and data contract
├── web-components/   HTML custom-element wrappers
├── demo/             Interactive agency demo
└── styles.css        Isolated widget themes
dist/
├── mediajel-widgets.js
├── mediajel-widgets.css
├── types/
├── cdn/
└── demo/
```

## 🧭 Scope

The public package is self-contained and uses synthetic data. It does not require MediaJel credentials, private services, or production data. [Hosted MediaJel](https://mediajel.github.io/channel-partner-landing/) supplies managed connectors, production attribution, multi-tenant access control, and white-label client reporting.

## 🤝 Community

- [Contributing](CONTRIBUTING.md)
- [Security](SECURITY.md)
- [Code of conduct](CODE_OF_CONDUCT.md)
- [Changelog](CHANGELOG.md)
- [Architecture](docs/architecture.md)

## 📄 License

[Apache License 2.0](LICENSE)

---

<p align="center"><strong>More from MediaJel Engineering</strong><br />
<a href="https://github.com/MediaJel/mediajel-tracker">Universal Tracker</a> · <a href="https://github.com/MediaJel/ai-pr-review">AI PR Review</a> · <a href="https://mediajel.github.io/med-relations/">Engineering Notes</a> · <a href="https://mediajel.github.io/channel-partner-landing/">For agencies &amp; partners</a></p>
