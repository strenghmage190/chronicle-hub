"use client";

import { Modal } from "@/components/ui/Modal";
import { BeyondersGallery } from "@/components/ui/BeyondersGallery";
import { ASSIMILACAO_ART_GALLERY } from "@/lib/systems/assimilacaoArt";
import type { CampaignSystem } from "@/lib/systems/types";

export function SceneProjectionDialog({ open, system, onClose, onSelect }: {
  open: boolean;
  system: CampaignSystem;
  onClose: () => void;
  onSelect: (src: string, title: string) => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      maxWidthClass={system === "beyonders" ? "max-w-lg shield-dialog" : undefined}
      title="Projetar Cenário (Spotlight)"
    >
      {system === "beyonders" ? (
        <BeyondersGallery onSelect={onSelect} />
      ) : system==="vtm_v5" ? (
        <div className="grid grid-cols-2 gap-3">{[["crimson-gothic","Elísio"],["chronicle-obsidian","Refúgio"],["victorian-occult","Capela"]].map(([asset,label])=><button key={asset} type="button" className="text-left" onClick={()=>onSelect(`/images/themes/${asset}.jpg`,label)}>
          <img className="aspect-video rounded-lg object-cover" alt="" src={`/images/themes/${asset}.jpg`}/>{label}</button>)}</div>
      ) : (
        <>
          <p className="mb-3 text-xs text-[var(--text-secondary)]">
            Selecione uma das 45 artes para exibir em tela cheia para toda a mesa.
          </p>
          <div className="grid max-h-[60vh] grid-cols-2 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-3">
            {ASSIMILACAO_ART_GALLERY.filter((a) => a.category === "artes").map((asset) => (
              <button
                key={asset.id}
                type="button"
                onClick={() => onSelect(asset.src, asset.id)}
                title={asset.id}
                className="group relative aspect-video overflow-hidden rounded-xl border border-[var(--border)] bg-black transition hover:border-[var(--accent)]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset.src}
                  alt={asset.id}
                  loading="lazy"
                  width={asset.width}
                  height={asset.height}
                  decoding="async"
                  className="h-full w-full object-cover transition-transform group-hover:scale-105"
                />
                <span className="absolute right-1.5 bottom-1.5 rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-medium text-zinc-200">
                  {asset.id}
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </Modal>
  );
}
