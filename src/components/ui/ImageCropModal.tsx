"use client";

import { Loader2, Move, RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import { Modal } from "@/components/ui/Modal";

export type CropAspect = number | "free";

interface ImageCropModalProps {
  file: File;
  aspect: CropAspect;
  onClose: () => void;
  onConfirm: (file: File) => Promise<void>;
}

interface Point {
  x: number;
  y: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function ImageCropModal({ file, aspect, onClose, onConfirm }: ImageCropModalProps) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState<Point>({ x: 0, y: 0 });
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [maxStageWidth, setMaxStageWidth] = useState(440);
  const dragRef = useRef<(Point & { origin: Point }) | null>(null);
  const previewRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const update = () => setMaxStageWidth(Math.min(440, window.innerWidth - 48));
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    const nextImage = new Image();
    nextImage.onload = () => {
      setImage(nextImage);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
    };
    nextImage.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  const stage = useMemo(() => {
    const ratio =
      aspect === "free"
        ? image?.naturalWidth && image.naturalHeight
          ? clamp(image.naturalWidth / image.naturalHeight, 0.7, 2.2)
          : 4 / 3
        : aspect;
    const width = Math.round(Math.min(maxStageWidth, 420 * ratio));
    return { width, height: Math.round(width / ratio) };
  }, [aspect, image, maxStageWidth]);

  const coverScale = image
    ? Math.max(stage.width / image.naturalWidth, stage.height / image.naturalHeight)
    : 1;
  const displayWidth = (image?.naturalWidth ?? 0) * coverScale * zoom;
  const displayHeight = (image?.naturalHeight ?? 0) * coverScale * zoom;
  const maxOffsetX = Math.max(0, (displayWidth - stage.width) / 2);
  const maxOffsetY = Math.max(0, (displayHeight - stage.height) / 2);

  useEffect(() => {
    setOffset((prev) => ({
      x: clamp(prev.x, -maxOffsetX, maxOffsetX),
      y: clamp(prev.y, -maxOffsetY, maxOffsetY),
    }));
  }, [maxOffsetX, maxOffsetY]);

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (!image || busy) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    dragRef.current = {
      x: e.clientX,
      y: e.clientY,
      origin: { ...offset },
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    setOffset({
      x: clamp(drag.origin.x + (e.clientX - drag.x), -maxOffsetX, maxOffsetX),
      y: clamp(drag.origin.y + (e.clientY - drag.y), -maxOffsetY, maxOffsetY),
    });
  };

  const handlePointerUp = () => {
    dragRef.current = null;
    setDragging(false);
  };

  const getCropRect = useCallback(() => {
    if (!image) return null;
    const scale = coverScale * zoom;
    const sourceWidth = stage.width / scale;
    const sourceHeight = stage.height / scale;
    return {
      sourceX: clamp(
        (stage.width / 2 - offset.x) / scale,
        0,
        Math.max(0, image.naturalWidth - sourceWidth)
      ),
      sourceY: clamp(
        (stage.height / 2 - offset.y) / scale,
        0,
        Math.max(0, image.naturalHeight - sourceHeight)
      ),
      sourceWidth,
      sourceHeight,
    };
  }, [coverScale, image, offset.x, offset.y, stage.height, stage.width, zoom]);

  const drawCrop = useCallback(
    (ctx: CanvasRenderingContext2D, width: number, height: number) => {
      const rect = getCropRect();
      if (!image || !rect) return;
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(
        image,
        rect.sourceX,
        rect.sourceY,
        rect.sourceWidth,
        rect.sourceHeight,
        0,
        0,
        width,
        height
      );
    },
    [getCropRect, image]
  );

  useEffect(() => {
    const canvas = previewRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (ctx) drawCrop(ctx, canvas.width, canvas.height);
  }, [drawCrop]);

  const handleConfirm = useCallback(async () => {
    if (!image || busy) return;
    setBusy(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(stage.width * 2);
      canvas.height = Math.round(stage.height * 2);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Não foi possível processar a imagem neste navegador.");

      drawCrop(ctx, canvas.width, canvas.height);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.9)
      );
      if (!blob) throw new Error("Não foi possível gerar a imagem recortada.");

      const baseName = file.name.replace(/\.[^.]+$/, "") || "imagem";
      await onConfirm(new File([blob], `${baseName}.jpg`, { type: "image/jpeg" }));
    } finally {
      setBusy(false);
    }
  }, [busy, drawCrop, file.name, image, onConfirm, stage.height, stage.width]);

  return (
    <Modal
      open
      onClose={() => {
        if (!busy) onClose();
      }}
      title="Ajustar imagem"
      subtitle="Arraste para escolher a área e use o zoom para enquadrar."
      maxWidthClass="max-w-2xl"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] text-[var(--text-muted)]">
            A imagem será recortada antes do envio.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              disabled={busy}
              className="btn-ghost-glass rounded-xl px-4 py-2 text-xs font-medium disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => void handleConfirm()}
              disabled={!image || busy}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--accent)] bg-[var(--accent)]/15 px-4 py-2 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--accent)]/25 disabled:opacity-50"
            >
              {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              {busy ? "Processando..." : "Usar esta área"}
            </button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        <div
          className="relative mx-auto overflow-hidden rounded-xl border border-[var(--border-strong)] bg-black"
          style={{
            width: stage.width,
            height: stage.height,
            maxWidth: "100%",
            cursor: image ? (dragging ? "grabbing" : "grab") : "default",
            touchAction: "none",
          }}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          role="application"
          aria-label="Área de recorte da imagem"
        >
          {image ? (
            <img
              src={image.src}
              alt="Pré-visualização para recorte"
              draggable={false}
              className="pointer-events-none absolute max-w-none select-none"
              style={{
                width: displayWidth,
                height: displayHeight,
                left: (stage.width - displayWidth) / 2 + offset.x,
                top: (stage.height - displayHeight) / 2 + offset.y,
              }}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-zinc-400">
              <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Carregando imagem...
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <canvas
            ref={previewRef}
            width={140}
            height={Math.round((140 * stage.height) / stage.width)}
            className="rounded-lg border border-[var(--border-strong)] bg-black"
            aria-label="Prévia do recorte"
          />
          <div className="space-y-0.5 text-[11px]">
            <p className="inline-flex items-center gap-1.5 font-medium text-[var(--text-secondary)]">
              <Move className="h-3 w-3" /> Prévia do recorte
            </p>
            <p className="text-[var(--text-muted)]">
              É exatamente essa área que será enviada. Arraste a imagem acima para ajustar.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={!image || zoom <= 1}
            onClick={() => setZoom((prev) => clamp(Number((prev - 0.1).toFixed(2)), 1, 3))}
            aria-label="Diminuir zoom"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] disabled:opacity-40"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </button>
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            disabled={!image}
            onChange={(e) => setZoom(Number(e.target.value))}
            aria-label="Zoom da imagem"
            className="min-w-[160px] flex-1 accent-[var(--accent)] disabled:opacity-50"
          />
          <button
            type="button"
            disabled={!image || zoom >= 3}
            onClick={() => setZoom((prev) => clamp(Number((prev + 0.1).toFixed(2)), 1, 3))}
            aria-label="Aumentar zoom"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] disabled:opacity-40"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </button>
          <span className="font-mono-num w-12 text-center text-xs text-[var(--text-secondary)]">
            {zoom.toFixed(1)}x
          </span>
          <button
            type="button"
            disabled={!image}
            onClick={() => {
              setZoom(1);
              setOffset({ x: 0, y: 0 });
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-[11px] text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-40"
          >
            <RotateCcw className="h-3 w-3" /> Centralizar
          </button>
        </div>
      </div>
    </Modal>
  );
}
