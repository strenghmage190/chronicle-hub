"use client";

import dynamic from "next/dynamic";
import { Minus, Plus, Lock, X } from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  createMapLabel,
  createMapSketch,
  DEFAULT_MAP_CONFIG,
  DEFAULT_MAP_FOG,
  deleteMapHex,
  deleteMapLabel,
  deleteMapSketch,
  publishMasterMapDrawing,
  saveMapHexBiome,
  subscribeMapHexes,
  subscribeMapLabels,
  subscribeMapSketches,
  updateMapLabel,
  upsertMapHex,
  type MapHexUpsertInput,
} from "@/lib/firebase/map";
import type {
  CampaignMapHex,
  CampaignMapLabel,
  CampaignMapPoint,
  CampaignMapSketch,
} from "@/lib/v5/types";
import { HEX_BIOMES } from "@/lib/map/hexGrid";
import { cn } from "@/lib/utils";
import { HexInspectorPanel } from "./HexInspectorPanel";
import type { MapPlacingMode } from "./LeafletMapCanvas";
import { PlayerMapToolbar } from "./PlayerMapToolbar";

const LeafletMapCanvas = dynamic(
  () => import("./LeafletMapCanvas").then((module) => module.LeafletMapCanvas),
  { ssr: false }
);

type SketchShape = "free" | "line" | "rect" | "circle" | "arrow";
type SelectedHex = { q: number; r: number; key: string; isFrontier: boolean };
type Selection =
  | { kind: "hex"; target: SelectedHex }
  | { kind: "sketch" | "label"; id: string }
  | { kind: "new-label"; point: CampaignMapPoint };

interface MasterMapWorkspaceProps {
  campaignId: string;
  campaignSystem: string;
  refugeName: string;
  author: { createdBy: string | null; createdByName: string };
  playerCartographyEnabled: boolean;
  isFullscreen: boolean;
  navigation: ReactNode;
}

const ignoreMapItem = () => {};
const EMPTY_ITEMS: never[] = [];
const SKETCH_SHORTCUTS: Partial<Record<string, SketchShape>> = {
  "2": "free",
  "3": "arrow",
  "4": "line",
  "5": "rect",
  "6": "circle",
};

export function MasterMapWorkspace({
  campaignId,
  campaignSystem,
  refugeName,
  author,
  playerCartographyEnabled,
  isFullscreen,
  navigation,
}: MasterMapWorkspaceProps) {
  const { pushToast } = useToast();
  const [hexes, setHexes] = useState<CampaignMapHex[]>([]);
  const [sketches, setSketches] = useState<CampaignMapSketch[]>([]);
  const [labels, setLabels] = useState<CampaignMapLabel[]>([]);
  const [selection, setSelection] = useState<Selection | null>(null);
  const [labelText, setLabelText] = useState("");
  const [busy, setBusy] = useState(false);
  const [toolTab, setToolTab] = useState<"explore" | "draw">("explore");
  const [placingMode, setPlacingMode] = useState<MapPlacingMode>("none");
  const [showHexGrid, setShowHexGrid] = useState(true);
  const [showSketches, setShowSketches] = useState(true);
  const [showBlankGrid, setShowBlankGrid] = useState(false);
  const [terrainBrush, setTerrainBrush] = useState<CampaignMapHex["biome"] | "">("");
  const [sketchShape, setSketchShape] = useState<SketchShape>("free");
  const [sketchStyle, setSketchStyle] = useState<"solid" | "dashed">("solid");
  const [sketchColor, setSketchColor] = useState("#d4a359");
  const [sketchWeight, setSketchWeight] = useState(3);
  const [zoomCommand, setZoomCommand] = useState<{ delta: number; seq: number } | null>(null);
  const target = selection?.kind === "hex" ? selection.target : null;
  const hex = target ? hexes.find((item) => item.id === target.key) ?? null : null;
  const sketch = selection?.kind === "sketch" ? sketches.find((item) => item.id === selection.id) : undefined;
  const label = selection?.kind === "label" ? labels.find((item) => item.id === selection.id) : undefined;
  const editingLabel = Boolean(label) || selection?.kind === "new-label";
  const drawing = label ?? sketch;

  useEffect(() => {
    const onError = (err: Error) => pushToast({
      title: "Não foi possível carregar o mapa do mestre",
      description: formatFirebaseError(err),
      variant: "error",
    });
    const stopHexes = subscribeMapHexes(campaignId, setHexes, onError, "master");
    const stopSketches = subscribeMapSketches(campaignId, setSketches, onError, "player_map", "master");
    const stopLabels = subscribeMapLabels(campaignId, true, setLabels, onError, "player_map", "master");
    return () => {
      stopHexes();
      stopSketches();
      stopLabels();
    };
  }, [campaignId, pushToast]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSelection(null);
        setPlacingMode("none");
        setTerrainBrush("");
        return;
      }

      const element = event.target;
      if (
        event.metaKey || event.ctrlKey || event.altKey ||
        (element instanceof HTMLElement && (element.isContentEditable || element.closest("input, textarea, select")))
      ) return;

      const shape = SKETCH_SHORTCUTS[event.key];
      if (toolTab === "draw" && shape) {
        setSelection(null);
        setSketchShape(shape);
        setPlacingMode("sketch");
        setShowSketches(true);
      } else if (toolTab === "draw" && (event.key === "7" || event.key === "8")) {
        setSelection(null);
        setPlacingMode(event.key === "7" ? "label" : "sketch-erase");
      } else if (event.key.toLowerCase() === "v" || (toolTab === "draw" && event.key === "1")) {
        setSelection(null);
        setPlacingMode("none");
        setTerrainBrush("");
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [toolTab]);

  async function write(title: string, action: () => Promise<unknown>) {
    try {
      await action();
      return true;
    } catch (err) {
      pushToast({ title, description: formatFirebaseError(err), variant: "error" });
      return false;
    }
  }

  async function edit(title: string, action: () => Promise<unknown>) {
    setBusy(true);
    try {
      return await write(title, action);
    } finally {
      setBusy(false);
    }
  }

  function handleModeChange(mode: MapPlacingMode) {
    setSelection(null);
    setPlacingMode(mode);
    setTerrainBrush("");
    if (mode === "sketch") setShowSketches(true);
  }

  async function saveHex(input: MapHexUpsertInput) {
    await edit("Erro ao salvar hexágono", () =>
      upsertMapHex(campaignId, { ...input, ...author }, Boolean(hex), "master")
    );
  }

  async function removeHex() {
    if (hex && await edit("Erro ao apagar hexágono", () => deleteMapHex(campaignId, hex.id, "master"))) {
      setSelection((current) => current === selection ? null : current);
    }
  }

  async function saveLabel(event: FormEvent) {
    event.preventDefault();
    const clean = labelText.trim();
    if (!clean) return;
    const point = selection?.kind === "new-label" ? selection.point : null;
    const save = label
      ? () => updateMapLabel(campaignId, label.id, { text: clean }, "master")
      : point && (() => createMapLabel(campaignId, { ...point, ...author, mapId: "player_map", text: clean }, "master"));
    if (!save) return;
    const saved = await edit("Erro ao salvar rótulo", save);
    if (saved) setSelection((current) => current === selection ? null : current);
  }

  async function removeDrawing() {
    if (!drawing) return;
    const removed = await edit("Erro ao apagar desenho", () => "points" in drawing
      ? deleteMapSketch(campaignId, drawing.id, "master")
      : deleteMapLabel(campaignId, drawing.id, "master")
    );
    if (removed) setSelection((current) => current === selection ? null : current);
  }

  async function publish(action: () => Promise<void>) {
    if (await edit("Erro ao revelar no mapa dos jogadores", action)) {
      pushToast({
        title: "Enviado ao Caderno de Exploração",
        description: playerCartographyEnabled ? undefined : "Ative o Modo Exploração para os jogadores verem o caderno.",
        variant: "success",
      });
    }
  }

  return (
    <div className={cn(
      "isolate overflow-hidden bg-[var(--bg-base)]",
      isFullscreen ? "fixed inset-0 z-40 h-dvh w-screen" : "relative h-full w-full"
    )}>
      <div className="absolute inset-0">
        <LeafletMapCanvas
          config={DEFAULT_MAP_CONFIG}
          fog={DEFAULT_MAP_FOG}
          pins={EMPTY_ITEMS}
          zones={EMPTY_ITEMS}
          labels={labels}
          sketches={sketches}
          hexes={hexes}
          blankCanvas
          showHexGrid={showHexGrid}
          showBlankGrid={showBlankGrid && !showHexGrid}
          showSketches={showSketches}
          selectedPinId={null}
          selectedHexId={target?.key}
          selectedLabelId={label?.id}
          selectedSketchId={sketch?.id}
          focusTarget={null}
          zoomCommand={zoomCommand}
          isStoryteller
          currentUserId={author.createdBy}
          placingMode={placingMode}
          campaignSystem={campaignSystem}
          refugeName={refugeName}
          brushRadius={0}
          sketchColor={sketchColor}
          sketchShape={sketchShape}
          sketchStyle={sketchStyle}
          sketchWeight={sketchWeight}
          onSelectPin={ignoreMapItem}
          onSelectZone={ignoreMapItem}
          onPinMove={ignoreMapItem}
          onSelectHex={(next) => {
            if (toolTab === "explore" && terrainBrush) {
              void write("Erro ao pintar terreno", () =>
                saveMapHexBiome(campaignId, { q: next.q, r: next.r, biome: terrainBrush }, "master")
              );
            } else {
              setSelection({ kind: "hex", target: next });
            }
          }}
          onSelectSketch={toolTab === "draw" ? (id) => setSelection({ kind: "sketch", id }) : undefined}
          onSelectLabel={(id) => {
            setLabelText(labels.find((item) => item.id === id)?.text ?? "");
            setSelection({ kind: "label", id });
          }}
          onLabelMove={(id, lat, lng) => void write("Erro ao mover rótulo", () =>
            updateMapLabel(campaignId, id, { lat, lng }, "master")
          )}
          onCreateSketch={(points) => void write("Erro ao salvar traço", () =>
            createMapSketch(campaignId, {
              ...author, points, color: sketchColor, weight: sketchWeight, style: sketchStyle,
            }, "master")
          )}
          onDeleteSketch={(id) => void write("Erro ao apagar traço", () => deleteMapSketch(campaignId, id, "master"))}
          onMapClick={(lat, lng) => {
            if (placingMode === "label") {
              setLabelText("");
              setSelection({ kind: "new-label", point: { lat, lng } });
              setPlacingMode("none");
            }
          }}
        />
      </div>

      <div className="pointer-events-none absolute inset-x-3 top-3 z-[530] flex items-center justify-end gap-2 sm:justify-between">
        <span className="hidden items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-2 text-xs text-[var(--text-secondary)] sm:inline-flex">
          <Lock className="h-3.5 w-3.5" />
          Só Mestres · Jogadores veem: {playerCartographyEnabled ? "Caderno Jogadores" : "Mapa da Mesa"}
        </span>
        <div className="pointer-events-auto rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)] p-1 shadow-xl">
          {navigation}
        </div>
      </div>

      <div className="absolute bottom-44 left-3 z-[500] flex gap-1 md:bottom-5">
        {[{ delta: -1, Icon: Minus, label: "Afastar" }, { delta: 1, Icon: Plus, label: "Aproximar" }]
          .map(({ delta, Icon, label: title }) => (
            <button
              key={delta}
              type="button"
              aria-label={title}
              className="btn-ghost-glass grid h-11 w-11 place-items-center rounded-[var(--radius-control)] bg-[var(--bg-surface)]"
              onClick={() => setZoomCommand((prev) => ({ delta, seq: (prev?.seq ?? 0) + 1 }))}
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
      </div>

      {toolTab === "explore" && showHexGrid ? (
        <label className="absolute bottom-36 left-1/2 z-[500] flex max-w-[calc(100%-1.5rem)] -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] p-1 pl-2 text-xs md:bottom-20">
          Pincel de terreno
          <select
            className="input-dark min-h-9 min-w-0 rounded-[var(--radius-control)] px-1"
            value={terrainBrush}
            onChange={(event) => {
              const selected = HEX_BIOMES.find((biome) => biome.id === event.target.value);
              setTerrainBrush(selected?.id ?? "");
              setSelection(null);
            }}
          >
            <option value="">Desligado</option>
            {HEX_BIOMES.map((biome) => (
              <option key={biome.id} value={biome.id}>{biome.label}</option>
            ))}
          </select>
        </label>
      ) : null}

      <PlayerMapToolbar
        isMasterMap
        toolTab={toolTab}
        onChangeToolTab={(tab) => {
          setToolTab(tab);
          setTerrainBrush("");
          setSelection(null);
        }}
        placingMode={placingMode}
        onChangePlacingMode={handleModeChange}
        sketchShape={sketchShape}
        onChangeSketchShape={setSketchShape}
        sketchColor={sketchColor}
        onChangeSketchColor={setSketchColor}
        sketchWeight={sketchWeight}
        onChangeSketchWeight={setSketchWeight}
        sketchStyle={sketchStyle}
        onChangeSketchStyle={setSketchStyle}
        showHexGrid={showHexGrid}
        onToggleHexGrid={() => {
          setShowHexGrid(!showHexGrid);
          setTerrainBrush("");
          if (target) setSelection(null);
        }}
        showSketches={showSketches}
        onToggleSketches={() => {
          setShowSketches(!showSketches);
          if (sketch) setSelection(null);
        }}
        showBlankGrid={showBlankGrid}
        onToggleBlankGrid={() => setShowBlankGrid(!showBlankGrid)}
        canUndoSketch={sketches.length > 0}
        onUndoLastSketch={() => {
          const last = sketches[sketches.length - 1];
          if (last) void write("Erro ao desfazer traço", () => deleteMapSketch(campaignId, last.id, "master"));
        }}
      />

      {target ? (
        <HexInspectorPanel
          isRefuge={target.q === 0 && target.r === 0}
          hex={hex}
          coords={target}
          isFrontier={!hex && target.isFrontier}
          refugeName={refugeName}
          canDelete={Boolean(hex)}
          canExpedition={false}
          saving={busy}
          onClose={() => setSelection(null)}
          onSave={saveHex}
          onDelete={removeHex}
          onPublishTerrain={hex ? () => void publish(() => saveMapHexBiome(campaignId, hex)) : undefined}
        />
      ) : null}

      {editingLabel || sketch ? (
        <form
          onSubmit={saveLabel}
          className="absolute inset-x-3 top-16 z-[510] grid gap-2 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)] p-3 shadow-xl sm:left-auto sm:w-80"
        >
          <div className="flex items-center justify-between gap-2">
            <strong className="font-display text-sm">{editingLabel ? "Rótulo" : "Traço selecionado"}</strong>
            <button type="button" className="btn-ghost-glass grid h-11 w-11 place-items-center" aria-label="Fechar" onClick={() => setSelection(null)}>
              <X className="h-4 w-4" />
            </button>
          </div>
          {editingLabel ? (
            <>
              <input className="input-dark min-h-11 px-2" aria-label="Texto do rótulo" value={labelText} maxLength={120} onChange={(event) => setLabelText(event.target.value)} />
              <button type="submit" className="btn-accent min-h-11 px-2 text-xs" disabled={busy || !labelText.trim()}>Salvar rótulo</button>
            </>
          ) : null}
          {drawing ? (
            <div className="flex gap-2">
              <button type="button" className="btn-ghost-glass min-h-11 flex-1 px-2 text-xs" disabled={busy || Boolean(label && labelText.trim() !== label.text)} onClick={() => void publish(() => publishMasterMapDrawing(campaignId, drawing))}>
                Enviar aos jogadores
              </button>
              <button type="button" className="btn-danger min-h-11 px-2 text-xs" disabled={busy} onClick={() => void removeDrawing()}>Apagar</button>
            </div>
          ) : null}
        </form>
      ) : null}
    </div>
  );
}
