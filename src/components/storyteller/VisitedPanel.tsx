"use client";

import { useEffect, useState, type ReactNode } from "react";

// Start optional subscriptions on first visit, then preserve drafts across tabs.
export function VisitedPanel({ active, children }: { active: boolean; children: ReactNode }) {
  const [visited, setVisited] = useState(active);
  useEffect(() => { if (active) setVisited(true); }, [active]);
  return active || visited ? children : null;
}
