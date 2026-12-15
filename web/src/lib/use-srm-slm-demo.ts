"use client";

import { useEffect, useState } from "react";

export type PublishedScore = { period: string; costScore: number; qualityScore: number; supplyScore?: number; innovationScore?: number; sustainabilityScore?: number };
type Snapshot = { supplierId: string; granted: boolean; scores: PublishedScore[]; projectStatuses: Record<string, string | null> };
const demoSupplierId = "SUP-20481";

export function useSrmSlmDemo(supplierId: string): Snapshot | undefined {
  const [state, setState] = useState<Snapshot>();
  useEffect(() => {
    if (process.env.NODE_ENV !== "development" || supplierId !== demoSupplierId || window.location.hostname !== "localhost") return;
    const controller = new AbortController();
    let timer: number | undefined;
    const refresh = async () => {
      try {
        const query = new URLSearchParams({ supplier: supplierId });
        const response = await fetch(`http://localhost:5173/__cpf-srm-demo?${query}`, { signal: controller.signal, cache: "no-store" });
        if (!response.ok) return;
        const value: Omit<Snapshot, "supplierId"> = await response.json();
        if (!controller.signal.aborted) setState({ supplierId, ...value });
      } catch {
        // Keep the last received result if the SLM demo is restarting.
      } finally {
        if (!controller.signal.aborted) timer = window.setTimeout(refresh, 1500);
      }
    };
    void refresh();
    return () => {
      controller.abort();
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [supplierId]);
  return state?.supplierId === supplierId ? state : undefined;
}
