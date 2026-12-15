# Architecture

## Rendering flow

```text
ReportQuery
    ↓
ReportDataProvider
    ↓
Normalized KPI, time-series, and breakdown data
    ↓
React components
    ↓
Web Component wrappers
    ↓
Agency-branded reporting surfaces
```

The three widgets have no required dependency on MediaJel services. They can consume any API that implements the provider contract.

## Package outputs

- **ESM:** React components, provider types, demo provider, and named-provider registry.
- **TypeScript declarations:** generated from the public source exports.
- **CDN IIFE bundle:** React and chart runtime included for plain HTML usage.
- **Demo:** a static Vite application suitable for GitHub Pages or any static host.

## Isolation and themes

React widgets use CSS custom properties scoped by `data-mj-theme`. Web Components attach an open Shadow Root and include the widget stylesheet, keeping the host page's styles separate from the reporting UI.

## Data and security

The bundled demo is deterministic and makes no external requests. API credentials belong in a provider's implementation, never in DOM attributes. The public package contains no production endpoints, customer records, private repository history, or service credentials.

## Release boundary

The package provides rendering and data normalization only. Managed ingestion, attribution, identity resolution, production authorization, and multi-tenant client access are supplied separately by hosted MediaJel.
