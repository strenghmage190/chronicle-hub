import { Suspense } from "react";
import { LocationsHub } from "@/components/wiki/LocationsHub";
import CampaignLoading from "../../loading";

export default function LocationsPage() {
  return (
    <Suspense fallback={<CampaignLoading />}>
      <LocationsHub />
    </Suspense>
  );
}
