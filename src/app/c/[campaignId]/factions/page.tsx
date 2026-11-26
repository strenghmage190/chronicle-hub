import { Suspense } from "react";
import { FactionsHub } from "@/components/wiki/FactionsHub";

export default function FactionsPage() {
  return (
    <Suspense fallback={null}>
      <FactionsHub />
    </Suspense>
  );
}
