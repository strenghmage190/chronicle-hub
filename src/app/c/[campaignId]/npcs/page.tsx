import { Suspense } from "react";
import { NpcsHub } from "@/components/wiki/NpcsHub";

export default function NpcsPage() {
  return (
    <Suspense fallback={null}>
      <NpcsHub />
    </Suspense>
  );
}
