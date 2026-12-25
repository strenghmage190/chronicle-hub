import { Suspense } from "react";
import { FamilyTreesHub } from "@/components/wiki/FamilyTreesHub";

export default function RelationsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-6">
          <div className="h-64 animate-pulse rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)]/70" />
        </div>
      }
    >
      <FamilyTreesHub />
    </Suspense>
  );
}
