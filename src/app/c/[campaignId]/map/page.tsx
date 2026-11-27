import { Suspense } from "react";
import { TerritoryMapHub } from "@/components/map/TerritoryMapHub";

export default function TerritoryMapPage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-full items-center justify-center bg-[#09090d] text-sm text-[var(--text-muted)]">
          Carregando mapa de territórios...
        </div>
      }
    >
      <TerritoryMapHub />
    </Suspense>
  );
}
