# Reporting data provider

Every widget reads data through `ReportDataProvider`. The package handles rendering, theming, state management, sorting, pagination, and print output. Your provider handles data access and normalization.

## Contract

```ts
interface ReportDataProvider {
  getKpis(query: ReportQuery): Promise<Kpi[]>
  getPerformance(query: ReportQuery): Promise<TimePoint[]>
  getBreakdown(query: ReportQuery, dimension: BreakdownDimension): Promise<BreakdownRow[]>
}
```

A `ReportQuery` contains:

| Field | Type | Description |
|---|---|---|
| `startDate` | `YYYY-MM-DD` | Inclusive start of the report window |
| `endDate` | `YYYY-MM-DD` | Inclusive end of the report window |
| `timezone` | string, optional | Report timezone, `UTC` in the demo |
| `campaignIds` | string array, optional | Campaigns to include |
| `limit` | number, optional | Maximum breakdown rows |

## Field shapes

### KPI

```ts
{
  id: "revenue",
  label: "Attributed revenue",
  value: 125000.50,
  previousValue: 110000,
  format: "currency"
}
```

Supported formats are `currency`, `number`, `percent`, and `roas`. `previousValue` drives the comparison label.

### Time point

```ts
{
  date: "2026-12-15",
  spend: 4200,
  impressions: 240000,
  conversions: 120,
  revenue: 12600
}
```

ROAS is derived from `revenue / spend` at render time.

### Breakdown row

```ts
{
  id: "publisher-1",
  label: "North Journal",
  dimension: "publisher",
  campaignId: "campaign-1",
  spend: 4200,
  impressions: 240000,
  conversions: 120,
  revenue: 12600,
  clicks: 1800
}
```

`dimension` is `campaign`, `publisher`, `creative`, or `placement`. `campaignId` is optional and can be used to connect rows to campaign-level filtering.

## API-backed example

```ts
import type { ReportDataProvider } from "@mediajel/reporting-widgets";

export function createApiProvider(apiBase: string, token: string): ReportDataProvider {
  async function request<T>(path: string): Promise<T> {
    const response = await fetch(`${apiBase}${path}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!response.ok) throw new Error(`Reporting API returned ${response.status}`);
    return response.json() as Promise<T>;
  }

  return {
    getKpis(query) {
      return request(`/kpis?start=${query.startDate}&end=${query.endDate}`);
    },
    getPerformance(query) {
      return request(`/daily?start=${query.startDate}&end=${query.endDate}`);
    },
    getBreakdown(query, dimension) {
      return request(`/breakdown/${dimension}?start=${query.startDate}&end=${query.endDate}`);
    },
  };
}
```

Tokens belong in your provider configuration, never in DOM attributes. Widgets expose loading, error, and empty states automatically when a provider returns an empty array or rejects a request.

## Named providers for Web Components

```ts
import {
  defineWidgets,
  registerDataProvider,
} from "@mediajel/reporting-widgets";

registerDataProvider("agency", createApiProvider("https://example.com/api", token));
defineWidgets();
```

Then use the provider name in markup:

```html
<mj-kpi-scorecard provider="agency" theme="midnight"></mj-kpi-scorecard>
```

The name `demo` always resolves to the bundled synthetic provider.
