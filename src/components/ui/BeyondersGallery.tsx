"use client";

import { useState } from "react";
import { BEYONDERS_ART_GALLERY } from "@/lib/systems/beyondersAssets";

export function BeyondersGallery({ onSelect }: { onSelect: (src: string, id: string) => void }) {
  const [page, setPage] = useState(0);
  const pages = Math.ceil(BEYONDERS_ART_GALLERY.length / 24);
  return <section aria-label="Biblioteca de Osot" className="space-y-2">
    <div className="grid max-h-[48vh] grid-cols-3 gap-2 overflow-y-auto sm:grid-cols-4">
      {BEYONDERS_ART_GALLERY.slice(page * 24, (page + 1) * 24).map(art =>
        <button key={art.id} type="button" className="relative block aspect-video overflow-hidden rounded-lg border border-amber-200/20 focus-visible:ring-2" title={art.id} onClick={() => onSelect(art.src, art.id)}>
          <img src={art.src} alt={art.id} width={art.width} height={art.height} loading="lazy"
            className="absolute inset-0 h-full w-full object-cover" />
        </button>)}
    </div>
    <nav aria-label="Páginas da biblioteca" className="flex items-center justify-between text-sm">
      <button type="button" className="min-h-11" disabled={!page} onClick={() => setPage(page - 1)}>Anterior</button>
      <span aria-live="polite">{page + 1} / {pages}</span>
      <button type="button" className="min-h-11" disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>Próxima</button>
    </nav>
  </section>;
}
