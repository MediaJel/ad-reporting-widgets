import type { ReportDataProvider } from "../types";
import { demoProvider } from "./demo";

const providers = new Map<string, ReportDataProvider>([["demo", demoProvider]]);

export function registerDataProvider(name: string, provider: ReportDataProvider): void {
  if (!name.trim()) throw new Error("A provider name is required.");
  providers.set(name, provider);
}

export function unregisterDataProvider(name: string): void {
  if (name !== "demo") providers.delete(name);
}

export function getDataProvider(name = "demo"): ReportDataProvider {
  const provider = providers.get(name);
  if (!provider) throw new Error(`Unknown reporting data provider: ${name}`);
  return provider;
}
