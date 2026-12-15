import type { ReactNode } from "react";
import type { WidgetTheme } from "../types";

interface ReportCardProps {
  title?: string;
  subtitle?: string;
  theme?: WidgetTheme;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  minHeight?: number;
}

export function ReportCard({ title, subtitle, theme = "ocean", actions, children, className = "", minHeight }: ReportCardProps) {
  return (
    <section className={`mj-widget ${className}`} data-mj-theme={theme} style={{ minHeight }} aria-label={title ?? "Reporting widget"}>
      {(title || subtitle || actions) && (
        <header className="mj-widget-header">
          <div>
            {title && <h3 className="mj-widget-title">{title}</h3>}
            {subtitle && <p className="mj-widget-subtitle">{subtitle}</p>}
          </div>
          {actions && <div className="mj-widget-actions">{actions}</div>}
        </header>
      )}
      <div className="mj-widget-content">{children}</div>
    </section>
  );
}

interface ReportStateProps {
  tone: "loading" | "error" | "empty";
  title: string;
  detail?: string;
}

export function ReportState({ tone, title, detail }: ReportStateProps) {
  return (
    <div className={`mj-state mj-state-${tone}`} role={tone === "error" ? "alert" : "status"}>
      {tone === "loading" && <span className="mj-spinner" aria-hidden="true" />}
      <strong>{title}</strong>
      {detail && <span>{detail}</span>}
    </div>
  );
}
