"use client";

import { useState, type FormEvent } from "react";
import { Crosshair } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { normalizeHexOverlay } from "@/lib/map/hexOverlay";
import type {
  CampaignMapConfig,
  CampaignMapPoint,
  MapHexOverlay,
} from "@/lib/v5/types";

export function MapHexSettings({
  config,
  center,
  close,
  save,
  pick,
}: {
  config: CampaignMapConfig;
  center: CampaignMapPoint;
  close: () => void;
  save: (grid: MapHexOverlay) => Promise<void>;
  pick: (grid: MapHexOverlay) => void;
}) {
  const grid = config.hexOverlay;
  const centerLng =
    config.mode === "geo"
      ? ((((center.lng + 180) % 360) + 360) % 360) - 180
      : center.lng;
  const [size, setSize] = useState(
    String(grid?.spacingMeters ?? (config.mode === "image" ? 1.5 : 250)),
  );
  const [lat, setLat] = useState(String(grid?.originLat ?? center.lat));
  const [lng, setLng] = useState(String(grid?.originLng ?? centerLng));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function readGrid() {
    const overlay = normalizeHexOverlay(
      {
        mode: config.mode,
        spacingMeters: Number(size),
        originLat: Number(lat),
        originLng: Number(lng),
      },
      config.mode,
    );
    if (!overlay || !lat.trim() || !lng.trim()) {
      setError(
        "Confira a distância e as coordenadas do centro do hexágono de origem.",
      );
      return null;
    }
    return overlay;
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const overlay = readGrid();
    if (!overlay) return;
    setSaving(true);
    setError("");
    try {
      await save(overlay);
      close();
    } catch (err) {
      setError(formatFirebaseError(err));
    } finally {
      setSaving(false);
    }
  }

  const needsCalibration = config.mode === "image" && !config.pixelsPerMeter;
  return (
    <Modal
      open
      onClose={() => {
        if (!saving) close();
      }}
      title="Grade hexagonal do mapa"
      maxWidthClass="max-w-lg"
    >
      <form onSubmit={submit} className="space-y-3">
        {needsCalibration && (
          <p role="status" className="text-sm text-[var(--text-secondary)]">
            Calibre a escala da imagem pela régua antes de salvar a grade.
          </p>
        )}
        <label className="grid gap-1 text-sm">
          Distância entre centros (m)
          <input
            className="input-dark min-h-11 w-full min-w-0 p-2"
            type="number"
            step="any"
            min="0.5"
            max="100000"
            required
            value={size}
            onChange={(event) => setSize(event.target.value)}
          />
        </label>
        <button
          type="button"
          className="btn-ghost-glass inline-flex min-h-11 w-full items-center gap-2 px-3 text-left text-sm"
          disabled={saving || needsCalibration}
          onClick={() => {
            const overlay = readGrid();
            if (overlay) pick(overlay);
          }}
        >
          <Crosshair size={16} /> Escolher origem no mapa
        </button>
        <details className="rounded-[var(--radius-control)] border border-[var(--border)] px-3">
          <summary className="min-h-11 cursor-pointer py-3 text-sm">Coordenadas da origem</summary>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <label className="grid min-w-0 gap-1 text-sm">
              {config.mode === "image" ? "Origem Y (px)" : "Latitude"}
              <input
                className="input-dark min-h-11 w-full min-w-0 p-2"
                type="number"
                step="any"
                required
                value={lat}
                onChange={(event) => setLat(event.target.value)}
              />
            </label>
            <label className="grid min-w-0 gap-1 text-sm">
              {config.mode === "image" ? "Origem X (px)" : "Longitude"}
              <input
                className="input-dark min-h-11 w-full min-w-0 p-2"
                type="number"
                step="any"
                required
                value={lng}
                onChange={(event) => setLng(event.target.value)}
              />
            </label>
          </div>
          <button
            type="button"
            className="btn-ghost-glass my-1 min-h-11 px-2 text-sm"
            onClick={() => {
              setLat(String(center.lat));
              setLng(String(centerLng));
            }}
          >
            Usar centro da vista
          </button>
        </details>
        {error && <p role="alert" className="text-sm text-[var(--text-primary)]">{error}</p>}
        <div className="flex justify-end">
          <button
            type="submit"
            className="btn-accent min-h-11 px-4"
            disabled={saving || needsCalibration}
          >
            {saving ? "Salvando…" : "Salvar grade"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
