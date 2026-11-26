import { Suspense } from "react";
import { LocationsHub } from "@/components/wiki/LocationsHub";

export default function LocationsPage() {
  return (
    <Suspense fallback={null}>
      <LocationsHub />
    </Suspense>
  );
}
