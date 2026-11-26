import { Map as MapIcon } from "lucide-react";

export default function MapPlaceholderPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-dashed border-[#2a2a2e] bg-[#161618]/80 p-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#2a2a2e] bg-[#0d0d0d]">
          <MapIcon className="h-7 w-7 text-zinc-500" />
        </div>
        <span className="rounded-full border border-violet-700/50 bg-violet-950/60 px-3 py-1 text-xs font-semibold text-violet-200">
          Fase 2+ · Em Breve
        </span>
        <h1 className="font-display mt-4 text-2xl font-bold text-zinc-100">
          Mapa de Territórios
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-zinc-400">
          Este espaço já está reservado no hub da campanha para o mapa interativo de
          domínios, territórios de facções e locais descobertos.
        </p>
      </div>
    </div>
  );
}
