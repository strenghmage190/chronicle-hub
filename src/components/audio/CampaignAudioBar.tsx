"use client";

import { Minus, Music2, Pause, Play, Plus, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useState } from "react";
import { ambientEngine, type AmbientEngineState } from "@/lib/audio/ambientEngine";

export function CampaignAudioBar({ campaignId }: { campaignId: string }) {
  const [state, setState] = useState<AmbientEngineState>(() => ambientEngine.getState());

  useEffect(() => {
    ambientEngine.resetForCampaignSwitch();
    return () => {
      ambientEngine.resetForCampaignSwitch();
    };
  }, [campaignId]);

  useEffect(() => {
    const unsubscribe = ambientEngine.subscribe(setState);
    const syncFx = () => {
      const fxOff = document.documentElement.getAttribute("data-fx") === "off";
      ambientEngine.syncFocusMode(fxOff);
    };
    syncFx();
    const observer = new MutationObserver(syncFx);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-fx"],
    });
    return () => {
      unsubscribe();
      observer.disconnect();
    };
  }, []);

  if (!state.activeUrl) return null;

  const volumePercent = Math.round(state.ambientVolume * 100);

  return (
    <aside
      aria-label="Controle de trilha sonora da campanha"
      className="no-print vvd-audio-bar mx-3 mb-2 mt-1 flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs text-[var(--text-primary)]"
    >
      <div className="flex min-w-0 items-center gap-2">
        <Music2 className="h-4 w-4 shrink-0 text-[var(--vvd-accent)]" aria-hidden />
        <div className="min-w-0">
          <p className="truncate font-medium text-[var(--text-primary)]">
            {state.activeLabel || "Trilha da cena"}
          </p>
          {state.blockedByFocusMode ? (
            <p className="text-[11px] text-[var(--text-muted)]">
              Pausado pelo Modo Foco
            </p>
          ) : state.error ? (
            <p className="text-[11px] text-[var(--accent-muted)]">{state.error}</p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => void ambientEngine.togglePlayPause()}
          aria-label={state.playing ? "Pausar trilha" : "Reproduzir trilha"}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-elevated)] text-[var(--text-primary)] transition hover:border-[var(--vvd-accent)]"
        >
          {state.playing ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={() => ambientEngine.toggleMute()}
          aria-label={state.muted ? "Ativar som" : "Silenciar trilha"}
          aria-pressed={state.muted}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-elevated)] text-[var(--text-primary)] transition hover:border-[var(--vvd-accent)]"
        >
          {state.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>

        <div className="hidden items-center gap-1.5 sm:flex">
          <button
            type="button"
            onClick={() => ambientEngine.setAmbientVolume(state.ambientVolume - 0.15)}
            aria-label="Diminuir volume"
            className="flex h-9 w-9 items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-elevated)] text-[var(--text-secondary)] hover:border-[var(--vvd-accent)]"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <div className="w-20" aria-label={`Volume ${volumePercent}%`}>
            <div
              className="chronicle-progress"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={state.muted ? 0 : volumePercent}
            >
              <span
                className="chronicle-progress-fill"
                style={{ width: `${state.muted ? 0 : volumePercent}%` }}
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => ambientEngine.setAmbientVolume(state.ambientVolume + 0.15)}
            aria-label="Aumentar volume"
            className="flex h-9 w-9 items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-elevated)] text-[var(--text-secondary)] hover:border-[var(--vvd-accent)]"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={() => ambientEngine.stopAmbient()}
          aria-label="Fechar trilha"
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-elevated)] text-[var(--text-muted)] transition hover:border-[var(--vvd-accent)] hover:text-[var(--text-primary)]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </aside>
  );
}
