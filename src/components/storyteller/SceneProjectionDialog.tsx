"use client";

import Image from "next/image";
import { Modal } from "@/components/ui/Modal";
import { BeyondersGallery } from "@/components/ui/BeyondersGallery";
import { ASSIMILACAO_ART_GALLERY } from "@/lib/systems/assimilacaoArt";
import type { CampaignSystem } from "@/lib/systems/types";

const vampire = [
  ["crimson-gothic.jpg", "Elísio"],
  ["chronicle-obsidian.jpg", "Refúgio"],
  ["victorian-occult.jpg", "Capela"],
] as const;

const backdrops = {
  vtm_v5: vampire,
  vtm_v20: vampire,
  ordem_paranormal: [
    ["terminal-ecdise.jpg", "Central de investigação"],
    ["cyber-noir.jpg", "Operação noturna"],
    ["victorian-occult.jpg", "Ritual"],
  ],
  etmos: [
    ["etmos.svg", "Muro"],
    ["cyber-noir.jpg", "Cidade à noite"],
    ["dark-fantasy.jpg", "Travessia"],
  ],
  generic: [
    ["dark-fantasy.jpg", "Fantasia"],
    ["chronicle-obsidian.jpg", "Mistério"],
    ["cyber-noir.jpg", "Futuro"],
    ["victorian-occult.jpg", "Ocultismo"],
  ],
} as const;

export function SceneProjectionDialog({
  open,
  system,
  onClose,
  onSelect,
  title,
}: {
  open: boolean;
  title?: string;
  system: CampaignSystem;
  onClose: () => void;
  onSelect: (src: string, title: string) => void;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      maxWidthClass={
        system === "beyonders" ? "max-w-lg shield-dialog" : undefined
      }
      title={title ?? "Projetar Cenário (Spotlight)"}
    >
      {system === "beyonders" ? (
        <BeyondersGallery onSelect={onSelect} />
      ) : system !== "assimilacao" ? (
        <div className="grid grid-cols-2 gap-3">
          {backdrops[system].map(([asset, label]) => {
            const src = `/images/themes/${asset}`;
            return (
              <button
                key={asset}
                type="button"
                className="text-left"
                onClick={() => onSelect(src, label)}
              >
                <Image
                  unoptimized
                  width={320}
                  height={180}
                  className="mb-1 aspect-video w-full rounded-lg object-cover"
                  alt=""
                  src={src}
                />
                {label}
              </button>
            );
          })}
        </div>
      ) : (
        <>
          <p className="mb-3 text-xs text-[var(--text-secondary)]">
            Selecione a imagem do cenário.
          </p>
          <div className="grid max-h-[60vh] grid-cols-2 gap-2.5 overflow-y-auto pr-1 sm:grid-cols-3">
            {ASSIMILACAO_ART_GALLERY.filter((a) => a.category === "artes").map(
              (asset) => (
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
              ),
            )}
          </div>
        </>
      )}
    </Modal>
  );
}
