"use client";

import { Music2, Pause, Play } from "lucide-react";
import { useEffect, useState } from "react";
import { ambientEngine, type AmbientEngineState } from "@/lib/audio/ambientEngine";
import type { MediaEmbedData } from "@/lib/wiki/wikiBlocks";

interface MediaEmbedBlockProps {
  media: MediaEmbedData;
}

export function MediaEmbedBlock({ media }: MediaEmbedBlockProps) {
  const [audioState, setAudioState] = useState<AmbientEngineState>(() =>
    ambientEngine.getState()
  );

  useEffect(() => {
    if (media.kind !== "audio") return;
    return ambientEngine.subscribe(setAudioState);
  }, [media.kind]);

  if (media.kind === "spotify") {
    return (
      <section className="vvd-widget-card overflow-hidden p-3" aria-label={media.label}>
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-[var(--text-secondary)]">
          <Music2 className="h-3.5 w-3.5 text-[var(--vvd-accent)]" aria-hidden />
          <span className="truncate">{media.label}</span>
        </div>
        <iframe
          title={media.label}
          src={media.url}
          width="100%"
          height="152"
          loading="lazy"
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          className="rounded-[var(--vvd-radius-sm)] border-0"
        />
      </section>
    );
  }

  const isCurrent = audioState.activeUrl === media.url;
  const isPlaying = isCurrent && audioState.playing;

  return (
    <section
      className="vvd-widget-card flex flex-wrap items-center justify-between gap-3 p-3.5"
      aria-label={media.label}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <Music2 className="h-4 w-4 shrink-0 text-[var(--vvd-accent)]" aria-hidden />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
            {media.label}
          </p>
          <p className="truncate text-xs text-[var(--text-muted)]">
            {isPlaying ? "Tocando na mesa" : "Trilha ambiente vinculada"}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          if (isPlaying) {
            ambientEngine.pauseAmbient();
          } else {
            void ambientEngine.playAmbient(media.url, media.label);
          }
        }}
        className="btn-accent inline-flex min-h-[44px] items-center gap-2 rounded-[var(--vvd-radius-sm)] px-4 text-xs font-semibold"
      >
        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        {isPlaying ? "Pausar" : "Tocar na mesa"}
      </button>
    </section>
  );
}
