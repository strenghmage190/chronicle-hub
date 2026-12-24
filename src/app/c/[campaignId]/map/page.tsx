import "@/styles/leaflet-map.css";
import { Suspense } from "react";
import { CampaignMapView } from "@/components/map/CampaignMapView";

export default function TerritoryMapPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-full items-center justify-center bg-[var(--bg-base)] text-sm text-[var(--text-muted)]">
          Carregando mapa de territórios...
        </div>
      }
    >
      <CampaignMapView />
    </Suspense>
  );
}
