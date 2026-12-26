"use client";

import {
  Plus,
  LockKeyhole,
  Eye,
  Radio,
  Trash2,
  GripVertical,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useRef, useState } from "react";
import { moveImage } from "./wikiEditor";
import { GalleryViewer } from "./GalleryViewer";
import { safeUuid } from "@/lib/utils";
import { ImageUpload } from "@/components/ui/ImageUpload";
import type { EntityGalleryImage } from "@/lib/v5/types";

interface EntityGalleryProps {
  images: EntityGalleryImage[];
  editMode: boolean;
  onChange?: (next: EntityGalleryImage[]) => void;
  onRestrict?: (img: EntityGalleryImage) => void;
  onPublish?: (img: EntityGalleryImage) => void;
  onSetCover?: (url: string) => void;
  onSetAvatar?: (url: string) => void;
  onSpotlightImage?: (url: string, caption: string) => void;
}

export function EntityGallery({
  images,
  editMode,
  onChange,
  onRestrict,
  onPublish,
  onSetCover,
  onSetAvatar,
  onSpotlightImage,
}: EntityGalleryProps) {
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [removed, setRemoved] = useState<{
    image: EntityGalleryImage;
    index: number;
  } | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; card: HTMLElement } | null>(null);
  function cancelDrag() {
    if (!drag.current) return;
    const { card } = drag.current;
    card.style.transform = "";
    card.style.zIndex = "";
    card.style.pointerEvents = "";
    drag.current = null;
  }
  const [draftUrl, setDraftUrl] = useState<string | null>(null);
  const [draftCaption, setDraftCaption] = useState("");

  if (!editMode && images.length === 0) return null;

  const handleAdd = () => {
    if (!draftUrl || !onChange) return;
    const next: EntityGalleryImage = {
      id: safeUuid("img"),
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
          {onPublish ? "Galeria do Mestre" : "Galeria de referências"} (
          {images.length}/12)
        </h3>
      </div>

      {editMode &&
        removed &&
        onChange &&
        images.length < 12 &&
        !images.some((i) => i.id === removed.image.id) && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-2 text-sm"
          >
            Imagem removida.
            <button
              className="min-h-11 px-2 underline"
              type="button"
              onClick={() => {
                const next = images.slice();
                next.splice(removed.index, 0, removed.image);
                onChange(next);
                setRemoved(null);
              }}
            >
              Desfazer remoção
            </button>
          </div>
        )}
      {images.length > 0 && (
        <div
          ref={grid}
          className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(min(100%,195px),1fr))]"
        >
          {images.map((img, index) => (
            <div
              key={img.id}
              data-gallery-item={index}
              className="relative min-w-0 overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)]"
            >
              <button
                className="block w-full cursor-zoom-in focus-visible:outline-offset-[-3px]"
                type="button"
                onClick={() => setLightbox(img.id)}
                aria-label={`Ampliar imagem ${index + 1} · ${img.caption}`}
              >
                <img
                  loading="lazy"
                  className="aspect-video w-full object-cover"
                  alt={img.caption}
                  src={img.url}
                />
              </button>
              {editMode && onRestrict && (
                <button
                  type="button"
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 px-2 text-sm"
                  onClick={() => onRestrict(img)}
                >
                  <LockKeyhole size={16} className="shrink-0" /> Mover para
                  galeria do Mestre
                </button>
              )}
              {editMode && onPublish && (
                <button
                  type="button"
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 px-2 text-sm"
                  onClick={() => onPublish(img)}
                >
                  <Eye size={16} className="shrink-0" /> Mover para galeria
                  pública
                </button>
              )}
              {editMode && onChange ? (
                <div className="p-2">
                  <input
                    className="input-dark min-h-11 w-full text-sm"
                    aria-label={`Legenda da imagem ${index + 1}`}
                    maxLength={200}
                    placeholder="Legenda opcional"
                    value={img.caption}
                    onChange={(e) =>
                      onChange(
                        images.map((i) =>
                          i.id === img.id
                            ? { ...i, caption: e.target.value }
                            : i,
                        ),
                      )
                    }
                  />
                  <div className="flex items-center justify-between">
                    {images.length > 1 && (
                      <>
                        <button
                          type="button"
                          className="grid size-11 place-items-center disabled:opacity-40"
                          title="Mover para trás"
                          disabled={!index}
                          onClick={() =>
                            onChange(moveImage(images, index, index - 1))
                          }
                        >
                          <ChevronLeft size={18} />
                        </button>
                        <span
                          className="grid size-11 touch-none cursor-grab place-items-center active:cursor-grabbing"
                          title="Arraste para reordenar"
                          aria-hidden
                          onPointerDown={(e) => {
                            if (!e.isPrimary || e.button !== 0) return;
                            const card = e.currentTarget.closest<HTMLElement>(
                              "[data-gallery-item]",
                            );
                            if (!card) return;
                            e.currentTarget.setPointerCapture(e.pointerId);
                            drag.current = { card, x: e.clientX, y: e.clientY };
                            card.style.zIndex = "1";
                            card.style.pointerEvents = "none";
                          }}
                          onPointerMove={(e) => {
                            const d = drag.current;
                            if (
                              !d ||
                              !e.currentTarget.hasPointerCapture(e.pointerId)
                            )
                              return;
                            d.card.style.transform = `translate(${e.clientX - d.x}px,${e.clientY - d.y}px)`;
                          }}
                          onLostPointerCapture={cancelDrag}
                          onPointerUp={(e) => {
                            if (
                              !drag.current ||
                              !e.currentTarget.hasPointerCapture(e.pointerId)
                            )
                              return;
                            const target = document
                              .elementFromPoint(e.clientX, e.clientY)
                              ?.closest<HTMLElement>("[data-gallery-item]");
                            cancelDrag();
                            if (target && grid.current?.contains(target))
                              onChange(
                                moveImage(
                                  images,
                                  index,
                                  Number(target.dataset.galleryItem),
                                ),
                              );
                          }}
                        >
                          <GripVertical size={18} />
                        </span>
                        <button
                          type="button"
                          className="grid size-11 place-items-center disabled:opacity-40"
                          title="Mover para frente"
                          disabled={index === images.length - 1}
                          onClick={() =>
                            onChange(moveImage(images, index, index + 1))
                          }
                        >
                          <ChevronRight size={18} />
                        </button>
                      </>
                    )}
                    <button
                      type="button"
                      title="Remover imagem"
                      className="ml-auto grid size-11 place-items-center"
                      onClick={() => {
                        setRemoved({ image: img, index });
                        onChange(images.filter((i) => i.id !== img.id));
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {img.caption && (
                    <p className="px-3 py-2 text-sm [overflow-wrap:anywhere] text-[var(--text-secondary)]">
                      {img.caption}
                    </p>
                  )}
                  {onSpotlightImage && (
                    <button
                      type="button"
                      title="Projetar na mesa"
                      onClick={() => onSpotlightImage(img.url, img.caption)}
                      className="absolute top-1 right-1 grid size-11 place-items-center rounded-[var(--radius-control)] bg-black/75 text-white"
                    >
                      <Radio size={18} />
                    </button>
                  )}
                </>
              )}
            </div>
          ))}
        </div>
      )}
      {editMode && onChange && images.length < 12 && (
        <div className="space-y-2 rounded-[var(--radius-control)] border border-dashed border-[var(--border)] bg-[var(--bg-surface)]/60 p-3">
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
                aria-label="Legenda da nova imagem"
                className="input-dark min-h-11 min-w-0 flex-1 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-xs text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
              />
              <button
                type="button"
                onClick={handleAdd}
                className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[var(--radius-control)] bg-[var(--accent)] px-4 text-xs font-semibold text-[var(--accent-foreground)]"
              >
                <Plus className="h-3.5 w-3.5" />
                Adicionar
              </button>
            </div>
          )}
        </div>
      )}

      {lightbox && (
        <GalleryViewer
          id={lightbox}
          images={images}
          select={setLightbox}
          close={() => setLightbox(null)}
          onSetCover={editMode ? onSetCover : undefined}
          onSetAvatar={editMode ? onSetAvatar : undefined}
          onSpotlightImage={editMode ? undefined : onSpotlightImage}
        />
      )}
    </div>
  );
}
