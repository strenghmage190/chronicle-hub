import { Suspense } from "react";
import { FactionsHub } from "@/components/wiki/FactionsHub";
import CampaignLoading from "../../loading";

export default function FactionsPage() {
  return (
    <Suspense fallback={<CampaignLoading />}>
      <FactionsHub />
    </Suspense>
  );
}
