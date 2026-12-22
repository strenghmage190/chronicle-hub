"use client";

import { Box, ExternalLink, RotateCw } from "lucide-react";
import { createElement, useEffect, useState } from "react";
import { isAllowedModel3DUrl } from "@/lib/documents/quillBlocks";

interface Model3DViewerProps {
  url: string;
  label?: string;
}

export function Model3DViewer({ url, label = "Artefato 3D" }: Model3DViewerProps) {
  const safe = isAllowedModel3DUrl(url);
  const [hasModelViewerElement, setHasModelViewerElement] = useState(false);
  const [turntableAngle, setTurntableAngle] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setHasModelViewerElement(Boolean(window.customElements?.get("model-viewer")));
  }, []);

  if (!safe) {
    return (
      <div className="vvd-model3d-stage p-4 text-xs text-[var(--text-muted)]">
        URL de modelo 3D bloqueada por segurança (use apenas `https://`, `/models/` ou `/assets/` em `.glb`/`.gltf`).
      </div>
    );
  }

  return (
    <div className="vvd-model3d-stage space-y-3 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Box className="h-4 w-4 text-[var(--vvd-accent)]" />
          <span className="text-xs font-bold text-[var(--text-primary)]">{label}</span>
          <span className="rounded border border-[var(--vvd-border-subtle)] px-1.5 py-0.5 text-[10px] font-mono text-[var(--text-muted)]">
            {url.toLowerCase().includes(".gltf") ? "GLTF" : "GLB"}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {!hasModelViewerElement ? (
            <button
              type="button"
              onClick={() => setTurntableAngle((a) => (a + 45) % 360)}
              className="btn-ghost-glass inline-flex min-h-9 items-center gap-1 rounded-[var(--radius-control)] px-2.5 text-[11px] font-medium"
            >
              <RotateCw className="h-3.5 w-3.5" />
              Girar ({turntableAngle}°)
            </button>
          ) : null}
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-ghost-glass inline-flex min-h-9 items-center gap-1 rounded-[var(--radius-control)] px-2.5 text-[11px] font-medium"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Abrir .GLB
          </a>
        </div>
      </div>

      {hasModelViewerElement ? (
        <div className="h-64 w-full overflow-hidden rounded-[var(--vvd-radius-sm)] bg-black/30">
          {createElement("model-viewer", {
            src: url,
            alt: label,
            "camera-controls": true,
            "auto-rotate": true,
            style: { width: "100%", height: "100%" },
          })}
        </div>
      ) : (
        <div className="flex h-44 flex-col items-center justify-center gap-2 rounded-[var(--vvd-radius-sm)] border border-dashed border-[var(--vvd-border-subtle)] bg-black/25 p-4 text-center">
          <div
            className="flex h-16 w-16 items-center justify-center rounded-xl border border-[var(--vvd-accent)] bg-[var(--vvd-accent-soft)] transition-transform duration-300"
            style={{ transform: `perspective(420px) rotateY(${turntableAngle}deg)` }}
          >
            <Box className="h-8 w-8 text-[var(--vvd-accent)]" />
          </div>
          <p className="text-xs font-semibold text-[var(--text-primary)]">{label}</p>
          <p className="max-w-sm truncate text-[11px] text-[var(--text-muted)]">{url}</p>
        </div>
      )}
    </div>
  );
}
