"use client";

import {
  Plus,
  Star,
  LockKeyhole,
  Eye,
  Radio,
  Trash2,
  GripVertical,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useId, useRef, useState, type ReactNode } from "react";
import { GalleryBatch, type BatchAccess } from "./GalleryBatch";
import { GalleryPhoto, GalleryDetails } from "./GalleryPhoto";
import {
  galleryMatches,
  galleryUsage,
  patchGallery,
  orderAlbums,
} from "./wikiMedia";
import { moveImage } from "./wikiEditor";
import { CampaignImages } from "./CampaignImages";
import { GalleryUpload } from "./GalleryUpload";
import { GalleryViewer } from "./GalleryViewer";
import { safeUuid } from "@/lib/utils";
import { ImageUpload } from "@/components/ui/ImageUpload";
import type { EntityGalleryImage } from "@/lib/v5/types";

interface EntityGalleryProps {
  images: EntityGalleryImage[];
  portraitUrl?: string | null;
  editMode: boolean;
  npc?: boolean;
  permissions?: (
    image: EntityGalleryImage,
    index: number,
    batch?: Parameters<BatchAccess>[1],
  ) => ReactNode;
  onChange?: (next: EntityGalleryImage[]) => void;
  onRestrict?: (img: EntityGalleryImage) => void;
  onPublish?: (img: EntityGalleryImage) => void;
  onSetCover?: (url: string) => void;
  onSetAvatar?: (url: string) => void;
  onSpotlightImage?: (url: string, caption: string) => void;
}

export function EntityGallery({
  images,
  portraitUrl,
  editMode,
  npc,
  permissions,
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
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x: number; y: number; card: HTMLElement } | null>(null);
  function cancelDrag() {
    if (!drag.current) return;
    const { card } = drag.current;
    card.style.transform = "";
    card.style.zIndex = "";
    card.style.pointerEvents = "";
    drag.current = null;
    setDragging(false);
  }
  const [draftUrl, setDraftUrl] = useState<string | null>(null);
  const [draftCaption, setDraftCaption] = useState("");

  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const usage = galleryUsage(images);
  const albumList = useId();
  const [album, setAlbum] = useState("");
  const albums = [
    ...new Set(
      images.flatMap((i) => (i.album?.trim() ? [i.album.trim()] : [])),
    ),
  ];
  const filter = !editMode && albums.includes(album) ? album : "";
  const [stars, setStars] = useState(false);
  const favorites = !editMode && stars && images.some((i) => i.favorite);
  const visible = images.filter(
    (i) =>
      galleryMatches(i, query) &&
      (!filter || i.album?.trim() === filter) &&
      (!favorites || i.favorite),
  );
  const cards = visible.map((img) => ({ img, index: images.indexOf(img) }));
  const chosen = visible
    .filter((i) => selected.includes(i.id))
    .map((i) => i.id);
  function batch(changes: Partial<EntityGalleryImage>) {
    onChange?.(patchGallery(images, chosen, changes));
    setSelected([]);
  }
  function patch(id: string, changes: Partial<EntityGalleryImage>) {
    onChange?.(patchGallery(images, [id], changes));
  }
  const duplicate = images.some((i) => i.url === draftUrl);

  if (!editMode && images.length === 0) return null;

  const handleAdd = () => {
    if (!draftUrl || !onChange || duplicate) return;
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
    <div
      ref={grid}
      className="space-y-3 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-raised)]/40 p-4"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold tracking-wider text-[var(--text-muted)] uppercase">
          {onPublish ? "Galeria do Mestre" : "Galeria de referências"} (
          {images.length}/12)
        </h3>
      </div>

      {images.length > 0 && (
        <>
          <input
            type="search"
            className="input-dark w-full min-h-11"
            aria-label="Pesquisar por legenda, álbum ou categoria"
            placeholder="Legenda, álbum ou categoria"
            value={query}
            onChange={(e) => {
              setSelected([]);
              setQuery(e.target.value);
            }}
          />
          {editMode && onChange && (
            <>
              <p className="text-xs text-[var(--text-secondary)]">
                Armazenamento estimado ·{" "}
                {usage.bytes
                  ? Math.ceil(usage.bytes / 1024) + " KB"
                  : "tamanho desconhecido"}
                {usage.unknown > 0 &&
                  usage.bytes > 0 &&
                  " · " + usage.unknown + " sem medição"}
              </p>
              <div
                className={
                  dragging
                    ? "sticky top-0 z-[var(--z-sticky)] flex items-center gap-2 bg-[var(--bg-surface)] text-sm chronicle-scroll overflow-x-auto py-1 [&>*]:shrink-0"
                    : "flex flex-wrap gap-2 items-center text-sm"
                }
              >
                <button
                  type="button"
                  className="world-shortcut min-h-11"
                  disabled={!visible.length}
                  onClick={() => setSelected(visible.map((i) => i.id))}
                >
                  Selecionar visíveis
                </button>
                {albums.length > 0 && (
                  <>
                    <span>Arraste para</span>
                    {[...albums, ""].map((name) => (
                      <button
                        type="button"
                        key={name}
                        data-album={name}
                        className="min-h-11 max-w-full border border-dashed border-[var(--border)] px-2 [overflow-wrap:anywhere]"
                        disabled={!chosen.length && !dragging}
                        onClick={() => batch({ album: name })}
                      >
                        {name || "Sem álbum"}
                      </button>
                    ))}
                  </>
                )}
              </div>
              {chosen.length > 0 && (
                <GalleryBatch
                  key={JSON.stringify(chosen)}
                  count={chosen.length}
                  list={albumList}
                  clear={() => setSelected([])}
                  apply={batch}
                  access={
                    permissions
                      ? (draft, update) => permissions(draft, -1, update)
                      : undefined
                  }
                />
              )}
            </>
          )}
        </>
      )}
      {editMode &&
        removed &&
        onChange &&
        images.length < 12 &&
        !images.some(
          (i) => i.id === removed.image.id || i.url === removed.image.url,
        ) && (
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
      {editMode ? (
        <datalist id={albumList}>
          {albums.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
      ) : (
        albums.length > 0 && (
          <label className="block text-sm">
            Álbum
            <select
              className="input-dark min-h-11 w-full"
              value={filter}
              onChange={(e) => setAlbum(e.target.value)}
            >
              <option value="">Todos os álbuns</option>
              {albums.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
        )
      )}
      {!editMode && images.some((i) => i.favorite) && (
        <button
          type="button"
          className="world-shortcut min-h-11"
          aria-pressed={favorites}
          onClick={() => setStars(!stars)}
        >
          {favorites ? "Mostrar todas" : "Somente favoritas"}
        </button>
      )}
      {editMode && onChange && albums.length > 1 && (
        <details>
          <summary className="cursor-pointer min-h-11 py-3">
            Ordenar álbuns
          </summary>
          {albums.map((name, i) => (
            <div key={name} className="flex items-center gap-2 text-sm">
              <span className="mr-auto min-w-0 [overflow-wrap:anywhere]">
                {i + 1} · {name}
              </span>
              {[-1, 1].map((step) => (
                <button
                  key={step}
                  type="button"
                  className="min-h-11 min-w-11 disabled:opacity-40"
                  disabled={!albums[i + step]}
                  aria-label={(step < 0 ? "Subir " : "Descer ") + name}
                  onClick={() =>
                    onChange(
                      orderAlbums(images, moveImage(albums, i, i + step)),
                    )
                  }
                >
                  {step < 0 ? "Subir" : "Descer"}
                </button>
              ))}
            </div>
          ))}
        </details>
      )}
      {images.length > 0 && !visible.length && (
        <p role="status">Nenhuma imagem corresponde aos filtros.</p>
      )}
      {images.length > 0 && (
        <div className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(min(100%,195px),1fr))]">
          {cards.map(({ img, index }) => (
            <div
              key={img.id}
              data-gallery-item={index}
              className="relative min-w-0 overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)]"
            >
              <button
                className="block w-full aspect-video overflow-hidden cursor-zoom-in focus-visible:outline-offset-[-3px]"
                type="button"
                onClick={() => setLightbox(img.id)}
                aria-label={`Ampliar imagem ${index + 1} · ${img.alt || img.caption}`}
              >
                <GalleryPhoto key={img.url} image={img} />
              </button>
              {editMode && onChange && (
                <label className="absolute right-1 top-1 size-11 grid place-items-center bg-black/75 rounded-[var(--radius-control)]">
                  <input
                    type="checkbox"
                    className="size-5"
                    aria-label={"Selecionar imagem " + (index + 1)}
                    checked={chosen.includes(img.id)}
                    onChange={(e) =>
                      setSelected(
                        e.target.checked
                          ? [...chosen, img.id]
                          : chosen.filter((id) => id !== img.id),
                      )
                    }
                  />
                </label>
              )}
              {editMode && usage.duplicates.has(img.url) && (
                <p className="px-2 text-sm">Imagem repetida</p>
              )}
              {editMode && onChange ? (
                <button
                  type="button"
                  aria-label={"Favoritar imagem " + (index + 1)}
                  className="absolute left-1 top-1 grid size-11 place-items-center rounded-[var(--radius-control)] bg-black/75 text-white"
                  aria-pressed={!!img.favorite}
                  onClick={() => patch(img.id, { favorite: !img.favorite })}
                >
                  <Star
                    size={18}
                    fill={img.favorite ? "currentColor" : "none"}
                  />
                </button>
              ) : (
                img.favorite && (
                  <span className="absolute left-1 top-1 bg-black/75 p-1 text-xs text-white">
                    ★ Favorita
                  </span>
                )
              )}
              {editMode && onChange && (
                <div className="px-2 py-1 text-sm [overflow-wrap:anywhere]">
                  {permissions
                    ? permissions(img, index)
                    : "Visível para quem puder ler o registro completo."}
                </div>
              )}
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
                    placeholder="Legenda compartilhada"
                    value={img.caption}
                    onChange={(e) => patch(img.id, { caption: e.target.value })}
                  />
                  {permissions && (
                    <label className="block mt-2 text-xs">
                      Legenda só do Mestre
                      <input
                        className="input-dark min-h-11 w-full text-sm"
                        maxLength={500}
                        value={img.privateCaption ?? ""}
                        onChange={(e) =>
                          patch(img.id, { privateCaption: e.target.value })
                        }
                      />
                    </label>
                  )}
                  <input
                    className="input-dark mt-2 min-h-11 w-full text-sm"
                    aria-label={`Álbum da imagem ${index + 1}`}
                    list={albumList}
                    maxLength={60}
                    placeholder="Álbum opcional"
                    data-album={img.album?.trim() || ""}
                    value={img.album ?? ""}
                    onChange={(e) =>
                      onChange(
                        images.map((i) =>
                          i.id === img.id ? { ...i, album: e.target.value } : i,
                        ),
                      )
                    }
                  />
                  <GalleryDetails
                    image={img}
                    patch={(changes) => patch(img.id, changes)}
                    npc={npc}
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
                          title="Arraste para reordenar ou mover de álbum"
                          aria-hidden
                          onPointerDown={(e) => {
                            if (!e.isPrimary || e.button !== 0) return;
                            const card = e.currentTarget.closest<HTMLElement>(
                              "[data-gallery-item]",
                            );
                            if (!card) return;
                            e.currentTarget.setPointerCapture(e.pointerId);
                            drag.current = {
                              card,
                              x: e.clientX,
                              y: e.clientY,
                            };
                            setDragging(true);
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
                              ?.closest<HTMLElement>(
                                "[data-gallery-item],[data-album]",
                              );
                            cancelDrag();
                            if (!target || !grid.current?.contains(target))
                              return;
                            if (target.dataset.album !== undefined) {
                              if (chosen.includes(img.id))
                                batch({ album: target.dataset.album });
                              else
                                patch(img.id, {
                                  album: target.dataset.album,
                                });
                              return;
                            }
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
                  {(img.album || img.category) && (
                    <p className="px-3 pt-2 text-xs [overflow-wrap:anywhere]">
                      {[img.album, img.category].filter(Boolean).join(" · ")}
                    </p>
                  )}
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
          <GalleryUpload images={images} change={onChange} />
          {!onPublish && <CampaignImages choose={setDraftUrl} />}
          <ImageUpload
            value={draftUrl}
            onChange={setDraftUrl}
            label="Adicionar imagem à galeria"
            allowFileUpload={false}
            placeholder="Cole o endereço da imagem"
          />
          {duplicate && <p role="status">Esta imagem já está na galeria.</p>}
          {draftUrl && !duplicate && (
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
          portraitUrl={portraitUrl}
          privateView={!!permissions && editMode}
          images={visible}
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
