import { Suspense } from "react";
import { NpcsHub } from "@/components/wiki/NpcsHub";
import CampaignLoading from "../../loading";

export default function NpcsPage() {
  return (
    <Suspense fallback={<CampaignLoading />}>
      <NpcsHub />
    </Suspense>
  );
}
