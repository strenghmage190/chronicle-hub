"use client";

import {
  ChevronLeft,
  ChevronRight,
  Maximize,
  Minimize,
  Radio,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import type { EntityGalleryImage } from "@/lib/v5/types";
import { GalleryPhoto } from "./GalleryPhoto";
import { gallerySrc } from "./wikiMedia";
import { stepOption } from "./wikiEditor";

const control =
  "inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-[var(--radius-control)] hover:bg-[var(--accent-soft)] disabled:opacity-40";

function ImageStage({
  image,
  navigate,
  zoom,
}: {
  image: EntityGalleryImage;
  navigate?: (d: 1 | -1) => void;
  zoom: number;
}) {
  const [failed, setFailed] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLImageElement>(null);
  const gesture = useRef<{
    x: number;
    y: number;
    left: number;
    top: number;
    start: number;
  } | null>(null);
  useEffect(() => {
    const el = stage.current;
    if (el) {
      el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2;
      el.scrollTop = (el.scrollHeight - el.clientHeight) / 2;
    }
  }, [zoom]);
  return (
    <div
      ref={stage}
      tabIndex={zoom > 1 ? 0 : undefined}
      role="region"
      aria-label="Imagem ampliada"
      className={`min-h-0 flex-1 select-none bg-black/50 ${zoom > 1 ? "touch-none overflow-auto cursor-grab active:cursor-grabbing" : "touch-pan-y overflow-hidden"}`}
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0 || (zoom === 1 && !navigate)) return;
        const el = e.currentTarget;
        el.setPointerCapture(e.pointerId);
        gesture.current = {
          x: e.clientX,
          y: e.clientY,
          left: el.scrollLeft,
          top: el.scrollTop,
          start: e.timeStamp,
        };
      }}
      onPointerMove={(e) => {
        const g = gesture.current,
          el = e.currentTarget;
        if (!g || !el.hasPointerCapture(e.pointerId)) return;
        if (zoom > 1) {
          el.scrollLeft = g.left + g.x - e.clientX;
          el.scrollTop = g.top + g.y - e.clientY;
        } else if (picture.current)
          picture.current.style.transform = `translateX(${e.clientX - g.x}px)`;
      }}
      onPointerUp={(e) => {
        const g = gesture.current;
        if (!g || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const dx = e.clientX - g.x;
        picture.current?.style.removeProperty("transform");
        gesture.current = null;
        if (
          zoom === 1 &&
          Math.abs(dx) > Math.abs(e.clientY - g.y) &&
          (Math.abs(dx) > Math.min(90, e.currentTarget.clientWidth * 0.25) ||
            (Math.abs(dx) > 22 &&
              Math.abs(dx) / (e.timeStamp - g.start) > 0.55))
        )
          navigate?.(dx > 0 ? -1 : 1);
      }}
      onLostPointerCapture={() => {
        gesture.current = null;
        picture.current?.style.removeProperty("transform");
      }}
    >
      {failed || !gallerySrc(image.url) ? (
        <p role="status" className="p-3">
          Imagem indisponível
        </p>
      ) : (
        <img
          ref={picture}
          onError={() => setFailed(true)}
          src={image.url}
          alt={image.alt || image.caption || "Referência visual"}
          draggable={false}
          className="max-w-none object-contain"
          style={{
            height: 100 * zoom + "%",
            width: 100 * zoom + "%",
          }}
        />
      )}
    </div>
  );
}

export function GalleryComparison({
  image,
  reference,
}: {
  image: EntityGalleryImage;
  reference: EntityGalleryImage;
}) {
  const [split, setSplit] = useState(50);
  function position(target: HTMLDivElement, x: number) {
    const { left, width } = target.getBoundingClientRect();
    return Math.min(100, Math.max(0, Math.round(((x - left) * 100) / width)));
  }
  const [failed, setFailed] = useState(false);
  return (
    <div className="min-h-0 flex-1 flex flex-col">
      <div className="flex gap-2 justify-between text-xs">
        <span className="truncate">
          {reference.caption || reference.alt || "Referência"}
        </span>
        <span className="truncate">
          {image.caption || image.alt || "Imagem atual"}
        </span>
      </div>
      <div
        className="relative flex-1 min-h-28 overflow-hidden bg-black/50 touch-pan-y cursor-ew-resize"
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          setSplit(position(e.currentTarget, e.clientX));
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId))
            setSplit(position(e.currentTarget, e.clientX));
        }}
      >
        {failed ? (
          <p role="status">Imagem indisponível</p>
        ) : (
          <>
            {[image, reference].map((item, index) => (
              <img
                key={item.url}
                className="absolute inset-0 size-full object-contain bg-[var(--bg-base)]"
                draggable={false}
                src={item.url}
                alt={item.alt || item.caption}
                onError={() => setFailed(true)}
                style={
                  index
                    ? { clipPath: "inset(0 " + (100 - split) + "% 0 0)" }
                    : undefined
                }
              />
            ))}
            <div
              className="absolute inset-y-0 w-0.5 bg-white ring-1 ring-black/70"
              style={{ left: split + "%" }}
            />
          </>
        )}
      </div>
      <input
        type="range"
        aria-label="Divisor da comparação"
        className="w-full min-h-11 accent-[var(--accent)]"
        min={0}
        max={100}
        value={split}
        onChange={(e) => setSplit(e.target.valueAsNumber)}
      />
    </div>
  );
}

export function GalleryViewer({
  images,
  id,
  select,
  close,
  onSpotlightImage,
  onSetAvatar,
  onSetCover,
  portraitUrl,
  privateView,
}: {
  images: EntityGalleryImage[];
  id: string;
  select: (id: string) => void;
  close: () => void;
  onSpotlightImage?: (url: string, caption: string) => void;
  onSetAvatar?: (url: string) => void;
  portraitUrl?: string | null;
  privateView?: boolean;
  onSetCover?: (url: string) => void;
}) {
  const index = images.findIndex((item) => item.id === id);
  const current = images[index];
  const [zoom, setZoom] = useState(1);
  const [full, setFull] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const selectedThumb = useRef<HTMLButtonElement>(null);
  const [notice, setNotice] = useState("");
  const [compare, setCompare] = useState(false);
  const [playing, setPlaying] = useState(false);
  const portrait = gallerySrc(portraitUrl);
  const usePortrait = portrait && portrait !== current?.url;
  const [referenceUrl, setReferenceUrl] = useState("");
  const choices = images.filter(
    (item) =>
      item.url !== current?.url &&
      !!gallerySrc(item.url) &&
      item.url !== portrait,
  );
  if (portrait && usePortrait)
    choices.unshift({
      id: "portrait",
      url: portrait,
      caption: "Retrato atual",
    });
  const reference =
    choices.find((item) => item.url === referenceUrl) ?? choices[0];
  const canCompare = !!reference && !!gallerySrc(current?.url);
  const nextId =
    images.length > 1 && current
      ? images[(index + 1) % images.length].id
      : null;
  useEffect(() => {
    if (!playing || !nextId) return;
    const timer = window.setTimeout(() => {
      if (!document.hidden) {
        select(nextId);
        setNotice("");
      } else setPlaying(false);
    }, 5000);
    return () => clearTimeout(timer);
  }, [playing, nextId, select]);
  function show(next: string) {
    setPlaying(false);
    select(next);
    setZoom(1);
    setNotice("");
  }
  function navigate(d: 1 | -1) {
    show(images[stepOption(index, d, images.length)].id);
  }
  useEffect(() => {
    selectedThumb.current?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
    });
  }, [id]);
  useEffect(() => {
    function update() {
      setFull(document.fullscreenElement === container.current);
    }
    document.addEventListener("fullscreenchange", update);
    return () => document.removeEventListener("fullscreenchange", update);
  }, []);
  async function fullscreen() {
    if (document.fullscreenElement === container.current) {
      await document.exitFullscreen();
      return;
    }
    if (full) {
      setFull(false);
      return;
    }
    setFull(true);
    try {
      await container.current?.requestFullscreen?.();
    } catch {
      /* A versão expandida permanece no navegador sem suporte. */
    }
  }
  if (!current) return null;
  return (
    <div
      ref={container}
      onKeyDown={(e) => {
        if (
          e.target instanceof HTMLInputElement ||
          e.target instanceof HTMLSelectElement
        )
          return;
        if (
          zoom > 1 &&
          e.target instanceof HTMLElement &&
          e.target.getAttribute("role") === "region"
        )
          return;
        if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
          e.preventDefault();
          e.stopPropagation();
          if (images.length > 1) navigate(e.key === "ArrowLeft" ? -1 : 1);
        }
      }}
    >
      <Modal
        open
        title={`Galeria · ${index + 1} de ${images.length}`}
        onClose={close}
        maxWidthClass={full ? "max-w-none" : "max-w-5xl"}
        frameClassName={full ? "max-h-dvh h-dvh" : "h-[90dvh]"}
        bodyClassName="flex flex-col px-2 py-2 sm:px-3"
      >
        <div
          className={
            compare && canCompare
              ? "flex min-h-80 flex-1 flex-col"
              : "flex min-h-48 flex-1 flex-col"
          }
        >
          {compare && canCompare && choices.length > 1 && (
            <select
              aria-label="Referência para comparação"
              className="input-dark min-h-11 w-full"
              value={reference.url}
              onChange={(e) => setReferenceUrl(e.target.value)}
            >
              {choices.map((choice, i) => (
                <option key={i} value={choice.url}>
                  {choice.caption || choice.alt || "Imagem " + (i + 1)}
                </option>
              ))}
            </select>
          )}
          {compare && canCompare ? (
            <GalleryComparison
              key={JSON.stringify([current.url, reference.url])}
              image={current}
              reference={reference}
            />
          ) : (
            <ImageStage
              key={current.url}
              image={current}
              zoom={zoom}
              navigate={images.length > 1 ? navigate : undefined}
            />
          )}
          <div className="flex shrink-0 items-center justify-between">
            {images.length > 1 && (
              <button
                type="button"
                className={control}
                aria-label="Imagem anterior"
                onClick={() => navigate(-1)}
              >
                <ChevronLeft />
              </button>
            )}
            <div className="flex items-center">
              <button
                type="button"
                className={control}
                title="Reduzir"
                disabled={zoom === 1 || !!(compare && canCompare)}
                onClick={() => setZoom(zoom - 1)}
              >
                <ZoomOut size={18} />
              </button>
              <button
                type="button"
                className={control + " font-mono-num text-xs"}
                title="Restaurar zoom"
                onClick={() => setZoom(1)}
              >
                {zoom * 100}%
              </button>
              <button
                type="button"
                className={control}
                title="Ampliar"
                disabled={zoom === 4 || !!(compare && canCompare)}
                onClick={() => {
                  setPlaying(false);
                  setZoom(zoom + 1);
                }}
              >
                <ZoomIn size={18} />
              </button>
              <button
                type="button"
                className={control}
                title={full ? "Sair da tela cheia" : "Tela cheia"}
                onClick={fullscreen}
              >
                {full ? <Minimize size={18} /> : <Maximize size={18} />}
              </button>
            </div>
            {images.length > 1 && (
              <button
                type="button"
                className={control}
                aria-label="Próxima imagem"
                onClick={() => navigate(1)}
              >
                <ChevronRight />
              </button>
            )}
          </div>
        </div>
        <p
          aria-live="polite"
          className="chronicle-scroll max-h-20 shrink-0 overflow-y-auto px-2 text-sm [overflow-wrap:anywhere]"
        >
          <span className="sr-only">
            {index + 1} de {images.length}.{" "}
          </span>
          {current.caption}
          {privateView && current.privateCaption && (
            <span className="block">Só Mestre · {current.privateCaption}</span>
          )}
        </p>
        {images.length > 1 && (
          <div className="chronicle-scroll flex shrink-0 gap-2 overflow-x-auto p-2">
            {images.map((image, i) => (
              <button
                key={image.id}
                type="button"
                className="relative h-12 w-16 overflow-hidden shrink-0 border-2 border-transparent aria-pressed:border-[var(--text-primary)]"
                ref={id === image.id ? selectedThumb : null}
                aria-pressed={id === image.id}
                aria-label={`Imagem ${i + 1} · ${image.caption}`}
                onClick={() => show(image.id)}
              >
                <GalleryPhoto key={image.url} image={image} />
              </button>
            ))}
          </div>
        )}
        <div className="flex shrink-0 flex-wrap items-center justify-end gap-2 text-sm">
          <span role="status" className="mr-auto text-xs">
            {notice}
          </span>
          {images.length > 1 && (
            <button
              type="button"
              className={control + " px-2"}
              onClick={() => {
                setZoom(1);
                setCompare(false);
                setPlaying(!playing);
              }}
            >
              {playing ? "Pausar apresentação" : "Iniciar apresentação"}
            </button>
          )}
          {canCompare && (
            <button
              type="button"
              className={control + " px-2"}
              aria-pressed={compare}
              onClick={() => {
                setZoom(1);
                setPlaying(false);
                setReferenceUrl("");
                setCompare(!compare);
              }}
            >
              {compare
                ? "Encerrar comparação"
                : usePortrait
                  ? "Comparar com retrato"
                  : "Comparar imagens"}
            </button>
          )}
          {onSetCover && (
            <button
              type="button"
              className={control + " px-2"}
              onClick={() => {
                onSetCover(current.url);
                setNotice("Capa atualizada no rascunho.");
              }}
            >
              Usar como capa
            </button>
          )}
          {onSetAvatar && (
            <button
              type="button"
              className={control + " px-2"}
              onClick={() => {
                onSetAvatar(current.url);
                setNotice("Retrato atualizado no rascunho.");
              }}
            >
              Usar como retrato
            </button>
          )}
          {onSpotlightImage && (
            <button
              type="button"
              className="btn-accent inline-flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] px-4"
              onClick={() => {
                onSpotlightImage(current.url, current.caption);
                close();
              }}
            >
              <Radio size={16} />
              Projetar na mesa
            </button>
          )}
        </div>
      </Modal>
    </div>
  );
}
