![MediaJel Reporting Widgets](docs/social-preview.png)

Embeddable, themeable reporting widgets for agencies and the clients they serve. Built with React, TypeScript, and Recharts, with a typed data-provider interface and a complete synthetic-data demo.

## Included widgets

- **KPI scorecard:** spend, impressions, conversions, attributed revenue, and ROAS, with previous-period comparisons
- **Performance chart:** daily spend, impressions, conversions, revenue, or ROAS
- **Breakdown table:** campaign, publisher, creative, or placement performance with sorting and pagination

## Why it is useful

- Use the components with any reporting API by implementing one provider interface.
- Embed with React or plain HTML through Web Components.
- Apply agency and client themes without leaking page styles.
- Render loading, error, and empty states consistently.
- Print client-ready reports with dedicated print styles.
- Evaluate everything locally with synthetic data and no credentials.

![Agency reporting dashboard](docs/demo-dashboard.png)

**[Watch the recorded demo](docs/demo.webm)**

## Run the demo

Requires Bun 1.3.8 or compatible tooling.

```bash
git clone https://github.com/MediaJel/ad-reporting-widgets.git
cd ad-reporting-widgets
bun install
bun run dev
```

Open **http://localhost:4173**.

The demo includes three fictional clients, six themes, date-range controls, metric and dimension controls, pagination, provider failure states, print output, and copyable embed code.

## React quickstart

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

## Web Component quickstart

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

## Implement your provider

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

## Themes

`ocean`, `violet`, `emerald`, `amber`, `midnight`, and `light` are included. The `midnight` theme provides a dark reporting surface; the others are light surfaces with different accent colors.

## Build and verify

```bash
bun run typecheck   # TypeScript checks
bun run test        # Provider, component, and Web Component tests
bun run build       # ESM, declarations, CDN bundle, and demo
bun run check       # All of the above
```

The project includes unit tests, rendering tests, and real browser checks for client controls, sorting, pagination, failure states, responsive layout, and print CSS.

## Project structure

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

## Scope

The public package is self-contained and uses synthetic data. It does not require MediaJel credentials, private services, or production data. Hosted MediaJel supplies managed connectors, production attribution, multi-tenant access control, and white-label client reporting.

## Community

- [Contributing](CONTRIBUTING.md)
- [Security](SECURITY.md)
- [Code of conduct](CODE_OF_CONDUCT.md)
- [Changelog](CHANGELOG.md)
- [Architecture](docs/architecture.md)

## License

[Apache License 2.0](LICENSE)
