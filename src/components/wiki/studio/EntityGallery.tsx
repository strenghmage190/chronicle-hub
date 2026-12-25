"use client";

import { Plus, Radio, Trash2, X } from "lucide-react";
import { useState } from "react";
import { ImageUpload } from "@/components/ui/ImageUpload";
import type { EntityGalleryImage } from "@/lib/v5/types";

interface EntityGalleryProps {
  images: EntityGalleryImage[];
  editMode: boolean;
  onChange?: (next: EntityGalleryImage[]) => void;
  onSpotlightImage?: (url: string, caption: string) => void;
}

export function EntityGallery({
  images,
  editMode,
  onChange,
  onSpotlightImage,
}: EntityGalleryProps) {
  const [lightbox, setLightbox] = useState<EntityGalleryImage | null>(null);
  const [draftUrl, setDraftUrl] = useState<string | null>(null);
  const [draftCaption, setDraftCaption] = useState("");

  if (!editMode && images.length === 0) return null;

  const handleAdd = () => {
    if (!draftUrl || !onChange) return;
    const next: EntityGalleryImage = {
      id: `img_${Date.now().toString(36)}`,
      url: draftUrl,
      caption: draftCaption.trim(),
    };
    onChange([...images, next].slice(0, 12));
    setDraftUrl(null);
    setDraftCaption("");
  };

  return (
    <div className="space-y-3 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-raised)]/40 p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
          Galeria de Referências ({images.length}/12)
        </h3>
      </div>

      {images.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {images.map((img) => (
            <div
              key={img.id}
              className="group relative overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]"
            >
              <img
                src={img.url}
                alt={img.caption || "Galeria"}
                onClick={() => setLightbox(img)}
                className="aspect-video w-full cursor-zoom-in object-cover transition group-hover:opacity-90"
              />
              {img.caption && (
                <p className="truncate px-2 py-1.5 text-[11px] text-[var(--text-secondary)]">
                  {img.caption}
                </p>
              )}
              {editMode && onChange && (
                <button
                  type="button"
                  onClick={() => onChange(images.filter((i) => i.id !== img.id))}
                  title="Remover imagem"
                  className="absolute top-1.5 right-1.5 flex h-7 w-7 max-sm:h-11 max-sm:w-11 items-center justify-center rounded-full bg-black/75 text-red-400 hover:bg-black"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
              {!editMode && onSpotlightImage && (
                <button
                  type="button"
                  onClick={() => onSpotlightImage(img.url, img.caption)}
                  title="Projetar na mesa"
                  className="absolute top-1.5 right-1.5 flex h-7 w-7 max-sm:h-11 max-sm:w-11 items-center justify-center rounded-full bg-black/75 text-[var(--accent)] opacity-90 hover:bg-black"
                >
                  <Radio className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      {editMode && onChange && images.length < 12 && (
        <div className="space-y-2 rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg-surface)]/60 p-3">
          <ImageUpload
            value={draftUrl}
            onChange={setDraftUrl}
            label="Adicionar imagem à galeria"
            aspect={16 / 9}
          />
          {draftUrl && (
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                maxLength={200}
                value={draftCaption}
                onChange={(e) => setDraftCaption(e.target.value)}
                placeholder="Legenda opcional (ex: Salão principal)"
                className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
              />
              <button
                type="button"
                onClick={handleAdd}
                className="inline-flex min-h-[38px] max-sm:min-h-11 items-center justify-center gap-1.5 rounded-xl bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--accent-foreground)]"
              >
                <Plus className="h-3.5 w-3.5" />
                Adicionar
              </button>
            </div>
          )}
        </div>
      )}

      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)] shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setLightbox(null)}
              className="absolute top-3 right-3 z-10 flex h-9 w-9 max-sm:h-11 max-sm:w-11 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={lightbox.url}
              alt={lightbox.caption}
              className="max-h-[80vh] w-auto object-contain"
            />
            {(lightbox.caption || onSpotlightImage) && (
              <div className="flex items-center justify-between gap-3 border-t border-[var(--border)] px-4 py-3">
                <p className="text-sm text-[var(--text-primary)]">
                  {lightbox.caption || "Referência visual"}
                </p>
                {onSpotlightImage && (
                  <button
                    type="button"
                    onClick={() => {
                      onSpotlightImage(lightbox.url, lightbox.caption);
                      setLightbox(null);
                    }}
                    className="inline-flex max-sm:min-h-11 items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-foreground)]"
                  >
                    <Radio className="h-3.5 w-3.5" />
                    Projetar na Mesa
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
