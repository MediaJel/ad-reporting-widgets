import { useEffect, useState } from "react";

interface QueryState<T> {
  status: "loading" | "success" | "error";
  data: T | null;
  error: Error | null;
}

export function useReportQuery<T>(load: () => Promise<T>, dependencies: readonly unknown[]): QueryState<T> {
  const [state, setState] = useState<QueryState<T>>({ status: "loading", data: null, error: null });

  useEffect(() => {
    let active = true;
    setState((current) => ({ ...current, status: "loading", error: null }));
    load()
      .then((data) => {
        if (active) setState({ status: "success", data, error: null });
      })
      .catch((error: unknown) => {
        if (active) setState({ status: "error", data: null, error: error instanceof Error ? error : new Error(String(error)) });
      });
    return () => {
      active = false;
    };
  }, dependencies);

  return state;
}
