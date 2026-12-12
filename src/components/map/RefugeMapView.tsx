"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowLeft, Clock3, Eye, EyeOff, Maximize, Minimize, Trash2, Undo2, Users } from "lucide-react";
import { RefugeHexBlueprint } from "@/components/group/RefugeHexBlueprint";
import { RefugeBuildDock, type RefugeTool } from "@/components/group/RefugeBuildDock";
import { RefugeCyclePanel } from "@/components/group/RefugeCyclePanel";
import { RefugeWorkerDialog, RefugeWorkersPanel, type RefugeWorkerRequest } from "@/components/group/RefugeWorkersPanel";
import { RefugeShopModal } from "@/components/group/RefugeShopModal";
import { RefugeSketchLayer, REFUGE_DRAWING_TOOLS, type RefugeDrawingTool } from "@/components/group/RefugeSketchLayer";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { adjustGroupProjectStep, moveRefugeBuildingHex, purchaseRefugeBuilding, saveGroupSheetSection, subscribeGroupSheet, updateRefugeBuilding } from "@/lib/firebase/groupSheet";
import {
  createMapLabel, createMapPin, createMapRoute, createMapSketch,
  deleteMapLabel, deleteMapPin, deleteMapRoute, deleteMapSketch,
  subscribeMapHexes, subscribeMapLabels, subscribeMapPins, subscribeMapRoutes, subscribeMapSketches,
} from "@/lib/firebase/map";
import { subscribeWorldClock } from "@/lib/firebase/live";
import { advanceRefugeCycle, refugeForecastKey, removeRefugeWorker, saveRefugeWorker, subscribeRefugeCycleLog } from "@/lib/firebase/refugeCycle";
import { subscribeNpcDirectory } from "@/lib/firebase/wiki";
import { paintRefugeSectors, saveRefugeTerrain, subscribeRefugeSectors } from "@/lib/firebase/refugeMap";
import { refugeMapId, type RefugeFortification, type RefugeSector, type RefugeSectors, type RefugeTerrain } from "@/lib/map/refugeMap";
import { refugeEffectiveRadius, type GroupSheetData } from "@/lib/systems/groupSheet";
import type { CampaignMapHex, CampaignMapLabel, CampaignMapPin, CampaignMapPoint, CampaignMapRoute, CampaignMapSketch, NpcPublic, WorldClockPeriod } from "@/lib/v5/types";

const actionClass = "refuge-btn";
const activeActionClass = "refuge-btn refuge-btn--active";

export function RefugeMapView({ sheetId }: { sheetId: string }) {
  const { campaign, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const advanceClockOnEntry = useSearchParams()?.get("ciclo") === "1";
  const { pushToast } = useToast();
  const campaignId = campaign.id;
  const mapId = refugeMapId(sheetId);
  const hasPlayerMap = isStoryteller || campaign.playerCartographyMode;

  const [period, setPeriod] = useState<WorldClockPeriod>();
  const [sheet, setSheet] = useState<GroupSheetData | null>(null);
  const [loadError, setLoadError] = useState("");
  const [sectors, setSectors] = useState<RefugeSectors>({});
  const [sketches, setSketches] = useState<CampaignMapSketch[]>([]);
  const [pins, setPins] = useState<CampaignMapPin[]>([]);
  const [routes, setRoutes] = useState<CampaignMapRoute[]>([]);
  const [labels, setLabels] = useState<CampaignMapLabel[]>([]);
  const [macroHexes, setMacroHexes] = useState<CampaignMapHex[]>([]);
  const [cycleLogs, setCycleLogs] = useState<{ day: number; report: string }[]>([]);
  const [npcs, setNpcs] = useState<NpcPublic[]>([]);
  const [workerRequest, setWorkerRequest] = useState<RefugeWorkerRequest | null>(null);
  const residentAvatars = useMemo(() => new Map(npcs.flatMap((npc) => npc.avatarUrl ? [[npc.id, npc.avatarUrl] as const] : [])), [npcs]);
  const [catalogSector, setCatalogSector] = useState<{ q: number; r: number } | null>(null);

  const [panel, setPanel] = useState<"production" | "workers" | null>(advanceClockOnEntry ? "production" : null);
  const [fullscreen, setFullscreen] = useState(true);
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || workerRequest || catalogSector) return;
      if (panel) setPanel(null);
      else setFullscreen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [panel, workerRequest, catalogSector]);

  const [mode, setMode] = useState<RefugeTool>("inspect");
  const [terrain, setTerrain] = useState<RefugeTerrain>("grass");
  const [fortification, setFortification] = useState<RefugeFortification>("fence");
  const [erase, setErase] = useState(false);
  const drawing = mode === "drawing";
  const brush: Partial<RefugeSector> | null =
    mode === "terrain" ? { refugeTerrain: terrain }
    : mode === "road" ? { hasRoad: !erase }
    : mode === "river" ? { hasRiver: !erase }
    : mode === "fortification" ? { fortification }
    : null;
  const [tool, setTool] = useState<RefugeDrawingTool>("free");
  const [color, setColor] = useState("#e3bc7a");
  const [weight, setWeight] = useState(3);
  const [dashed, setDashed] = useState(false);
  const [annotation, setAnnotation] = useState("");
  const [showAnnotations, setShowAnnotations] = useState(true);

  const canEdit = Boolean(user && sheet && (isStoryteller || sheet.allowPlayerEdit));
  const isNamedTool = tool === "pin" || tool === "label" || tool === "route";
  const lastSketch = sketches.findLast((sketch) => isStoryteller || sketch.createdBy === user?.uid);

  useEffect(() => {
    const report = (error: Error) => pushToast({
      title: "Erro ao carregar dados da planta",
      description: formatFirebaseError(error),
      variant: "error",
    });
    const subscriptions = [
      subscribeWorldClock(campaignId, (clock) => setPeriod(clock?.period), () => setPeriod(undefined)),
      subscribeGroupSheet(campaignId, "assimilacao", setSheet, (error) => setLoadError(formatFirebaseError(error)), sheetId),
      subscribeRefugeSectors(campaignId, mapId, setSectors, report),
      subscribeMapSketches(campaignId, setSketches, report, mapId),
      subscribeMapPins(campaignId, isStoryteller, setPins, report, mapId),
      subscribeMapRoutes(campaignId, isStoryteller, setRoutes, report, mapId),
      subscribeMapLabels(campaignId, isStoryteller, setLabels, report, mapId),
      subscribeMapHexes(campaignId, setMacroHexes, report),
      subscribeRefugeCycleLog(campaignId, sheetId, setCycleLogs, report),
      subscribeNpcDirectory(campaignId, false, setNpcs, report),
    ];
    return () => subscriptions.forEach((unsubscribe) => unsubscribe());
  }, [campaignId, isStoryteller, mapId, pushToast, sheetId]);

  async function save(title: string, operation: () => Promise<unknown>, allowed = canEdit) {
    if (!allowed) return false;
    try {
      await operation();
      return true;
    } catch (error) {
      pushToast({ title, description: formatFirebaseError(error), variant: "error" });
      return false;
    }
  }

  async function draw(points: CampaignMapPoint[]) {
    if (!user || !canEdit || !drawing || tool === "eraser") return;
    const text = annotation.trim();
    if (isNamedTool && !text) return;
    const author = { mapId, createdBy: user.uid, createdByName: user.displayName || "" };
    const style = dashed ? "dashed" : "solid";
    const [point] = points;
    const success = await save("Falha ao salvar anotação", async () => {
      if (tool === "label") return createMapLabel(campaignId, { ...author, ...point, text, color });
      if (tool === "pin") return createMapPin(campaignId, { ...author, ...point, label: text, color });
      if (points.length < 2) return;
      if (tool === "route") return createMapRoute(campaignId, { ...author, name: text, points, color, style, weight });
      return createMapSketch(campaignId, { ...author, points, color, style, weight });
    });
    if (success && isNamedTool) setAnnotation((current) => current === annotation ? "" : current);
  }

  const annotations = [
    ...pins.map((pin) => ({ ...pin, name: pin.label, kind: "Marcador", remove: deleteMapPin })),
    ...routes.map((route) => ({ ...route, kind: "Rota", remove: deleteMapRoute })),
    ...labels.map((label) => ({ ...label, name: label.text, kind: "Rótulo", remove: deleteMapLabel })),
  ];

  return (
    <main data-period={period} className={`refuge-map-shell isolate overflow-hidden bg-[var(--bg-base)] ${fullscreen ? "fixed inset-0 z-40 h-dvh" : "relative h-full w-full"}`}>
        <nav aria-label="Caminho do mapa" className="refuge-map-nav refuge-map-panel">
          <Link className={actionClass} href={`/c/${campaignId}/map${hasPlayerMap ? "?map=player_map" : ""}`}>
            <ArrowLeft size={14} aria-hidden />
            <span>{hasPlayerMap ? "Mapa dos Jogadores" : "Mapa de Territórios"}</span>
          </Link>
          <span className="h-4 w-px shrink-0 bg-[var(--border)]" aria-hidden />
          <span className="min-w-0 truncate px-1.5 font-display text-xs font-semibold tracking-wide text-[var(--text-primary)]" aria-current="page">{sheet?.name || "Refúgio"}</span>
        </nav>

        {loadError ? <p className="p-4 pt-20" role="alert">{loadError}</p> : !sheet ? <p className="p-4 pt-20" role="status">Carregando ficha do Refúgio…</p> : (
          <>
            <div className="refuge-map-top-actions refuge-map-panel">
              <button
                type="button"
                className={panel === "production" ? activeActionClass : actionClass}
                aria-expanded={panel === "production"}
                aria-controls="refuge-production"
                onClick={() => setPanel(panel === "production" ? null : "production")}
              >
                <Clock3 size={14} aria-hidden />
                <span className="font-mono-num">Produção · Dia {(sheet.assimilacao.refugeDay ?? 0) + 1}</span>
              </button>
              <span className="h-4 w-px shrink-0 bg-[var(--border)]" aria-hidden />
              <button type="button" className={`${actionClass} px-2`} aria-label={fullscreen ? "Sair da tela cheia" : "Tela cheia"} aria-pressed={fullscreen} onClick={() => setFullscreen(!fullscreen)}>
                {fullscreen ? <Minimize size={15} /> : <Maximize size={15} />}
              </button>
            </div>
            <div id="refuge-production" hidden={panel !== "production"} className="refuge-map-popover refuge-production refuge-map-panel chronicle-scroll">
              <RefugeCyclePanel
                sheet={sheet}
                sectors={sectors}
                macroHexes={macroHexes}
                logs={cycleLogs}
                advanceClockOnEntry={advanceClockOnEntry}
                isStoryteller={isStoryteller && Boolean(user)}
                advance={async (day, result, overrides, clock) => {
                  if (!user || !isStoryteller) return false;
                  return save("Falha ao virar o dia", () =>
                    advanceRefugeCycle(campaignId, sheetId, user.uid, day, refugeForecastKey(result), overrides, clock), true);
                }}
              />
            </div>
            <div className="refuge-map-quickbar refuge-map-panel">
              <button
                type="button"
                className={panel === "workers" ? activeActionClass : actionClass}
                aria-expanded={panel === "workers"}
                aria-controls="refuge-workers"
                onClick={() => setPanel(panel === "workers" ? null : "workers")}
              >
                <Users size={14} aria-hidden />
                <span>Moradores (<span className="font-mono-num">{sheet.assimilacao.workers?.length ?? 0}</span>)</span>
              </button>
              {!drawing && (
                <>
                  <span className="h-4 w-px shrink-0 bg-[var(--border)]" aria-hidden />
                  <button
                    type="button"
                    className={showAnnotations ? `${actionClass} refuge-btn--subtle` : actionClass}
                    aria-pressed={showAnnotations}
                    onClick={() => setShowAnnotations((visible) => !visible)}
                  >
                    {showAnnotations ? <Eye size={14} aria-hidden /> : <EyeOff size={14} aria-hidden />}
                    <span>Anotações</span>
                  </button>
                </>
              )}
            </div>
            <div hidden={panel !== "workers"} id="refuge-workers" className="refuge-map-popover refuge-workers refuge-map-panel chronicle-scroll">
              <RefugeWorkersPanel
                sheet={sheet}
                canEdit={canEdit}
                onOpen={setWorkerRequest}
                onRemove={(workerId) => user
                  ? save("Falha ao remover morador", () => removeRefugeWorker(campaignId, sheetId, user.uid, workerId))
                  : Promise.resolve(false)}
              />
            </div>

            {drawing && (
              <div className="refuge-map-annotation-tools refuge-map-panel chronicle-scroll">
                {canEdit ? (
                  <div className="flex flex-wrap items-end gap-3">
                    <label className="text-xs font-medium text-[var(--text-secondary)]">
                      Ferramenta
                      <select className="input-dark mt-1 block min-h-11" value={tool} onChange={(event) => setTool(event.target.value as RefugeDrawingTool)}>
                        {Object.entries(REFUGE_DRAWING_TOOLS).map(([value, title]) => <option key={value} value={value}>{title}</option>)}
                      </select>
                    </label>
                    {isNamedTool && <label className="min-w-0 text-xs font-medium text-[var(--text-secondary)]">
                      Nome
                      <input className="input-dark mt-1 block min-h-11 max-w-full" maxLength={120} value={annotation} onChange={(event) => setAnnotation(event.target.value)} />
                    </label>}
                    <label className="text-xs font-medium text-[var(--text-secondary)]">
                      Cor
                      <input type="color" className="input-dark mt-1 block h-11 w-14" value={color} onChange={(event) => setColor(event.target.value)} />
                    </label>
                    <label className="text-xs font-medium text-[var(--text-secondary)]">
                      Espessura
                      <select className="input-dark mt-1 block min-h-11" value={weight} onChange={(event) => setWeight(Number(event.target.value))}>
                        {[1, 3, 5, 8].map((width) => <option key={width}>{width}</option>)}
                      </select>
                    </label>
                    <button type="button" className={dashed ? activeActionClass : actionClass} aria-pressed={dashed} onClick={() => setDashed((active) => !active)}>Tracejado</button>
                    <button type="button" className={actionClass} disabled={!lastSketch} onClick={() => {
                      if (lastSketch) void save("Falha ao apagar traço", () => deleteMapSketch(campaignId, lastSketch.id));
                    }}>
                      <Undo2 size={16} aria-hidden /> Desfazer traço
                    </button>
                  </div>
                ) : <p className="text-sm text-[var(--text-secondary)]">Desenho em modo de leitura.</p>}
              </div>
            )}
            <RefugeHexBlueprint
              viewerId={user?.uid}
              sheet={sheet}
              canEdit={canEdit && !drawing && !brush}
              sectors={sectors}
              brushTerrain={brush?.refugeTerrain}
              paint={canEdit && brush ? (keys) => void save("Falha ao pintar setores", async () => {
                await paintRefugeSectors(campaignId, mapId, keys, brush);
                if (user && sheet && !erase && brush.refugeTerrain !== "clear") {
                  const currentRadius = refugeEffectiveRadius(sheet.assimilacao);
                  const maxPainted = keys.reduce((acc, key) => {
                    const [q, r] = key.split("_").map(Number);
                    if (!Number.isFinite(q) || !Number.isFinite(r)) return acc;
                    return Math.max(acc, Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)));
                  }, 0);
                  if (maxPainted >= currentRadius && currentRadius < 8) {
                    await saveGroupSheetSection(campaignId, user.uid, { "assimilacao.refugeRadius": Math.min(8, maxPainted + 1) }, "assimilacao", sheetId);
                  }
                }
              }) : undefined}
              showBuildings={mode === "buildings"}
              onCloseBuildings={() => setMode("inspect")}
              onOpenBuildings={() => setMode("buildings")}
              residentAvatars={residentAvatars}
              onAllocate={(building) => setWorkerRequest({ building })}
              onUnassignWorker={(worker) => user
                ? save("Falha ao desalocar morador", () => saveRefugeWorker(campaignId, sheetId, user.uid, { ...worker, buildingId: null, role: "idle", sourceHexKey: null }))
                : Promise.resolve(false)}
              onRemoveBuilding={(id) => user
                ? save("Falha ao demolir construção", () => updateRefugeBuilding(campaignId, user.uid, sheetId, id, "remove"))
                : Promise.resolve(false)}
              onUpgradeBuilding={(id, action) => user
                ? save("Falha ao atualizar nível", () => updateRefugeBuilding(campaignId, user.uid, sheetId, id, action))
                : Promise.resolve(false)}
              onRadiusChange={(nextRadius) => user
                ? save("Falha ao ajustar tamanho da planta", () => saveGroupSheetSection(campaignId, user.uid, { "assimilacao.refugeRadius": nextRadius }, "assimilacao", sheetId))
                : Promise.resolve(false)}
              drawing={drawing && canEdit}
              onAdjustProject={(id, delta) => {
                if (user) void save("Falha ao atualizar obra", () => adjustGroupProjectStep(campaignId, user.uid, id, delta, "assimilacao", sheetId));
              }}
              onMoveBuildingHex={(id, q, r) => user
                ? save("Falha ao posicionar construção", () => moveRefugeBuildingHex(campaignId, user.uid, sheetId, id, q, r))
                : Promise.resolve(false)}
              onOpenCatalog={setCatalogSector}
              onTerrainChange={(q, r, value) => void save("Falha ao alterar terreno", () => saveRefugeTerrain(campaignId, mapId, q, r, value))}
              drawLayer={showAnnotations ? (bounds) => (
                <RefugeSketchLayer
                  key={`${drawing}:${tool}`}
                  bounds={bounds}
                  tool={drawing && canEdit && (!isNamedTool || annotation.trim()) ? tool : null}
                  color={color}
                  weight={weight}
                  dashed={dashed}
                  sketches={sketches}
                  pins={pins}
                  routes={routes}
                  labels={labels}
                  onDraw={(points) => void draw(points)}
                  canErase={(sketch) => isStoryteller || sketch.createdBy === user?.uid}
                  onErase={(sketch) => void save("Falha ao apagar traço", () => deleteMapSketch(campaignId, sketch.id))}
                />
              ) : undefined}
            />

            {drawing && annotations.length > 0 && (
              <details className="refuge-map-annotation-list refuge-map-panel"><summary>Anotações da planta ({annotations.length})</summary><ul className="grid gap-2">
                {annotations.map((item) => (
                  <li key={`${item.kind}:${item.id}`} className="flex min-w-0 items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--border)] px-3 py-2 text-sm">
                    <span className="min-w-0 break-words">{item.name} · {item.kind}</span>
                    {canEdit && (isStoryteller || item.createdBy === user?.uid) && (
                      <button type="button" className={actionClass} aria-label={`Apagar ${item.name}`} onClick={() => void save("Falha ao apagar anotação", () => item.remove(campaignId, item.id))}>
                        <Trash2 size={16} aria-hidden />
                      </button>
                    )}
                  </li>
                ))}
              </ul></details>
            )}

            <RefugeBuildDock
              tool={mode}
              onTool={(next) => {
                setMode(next);
                setPanel(null);
                setErase(false);
                if (next === "drawing") setShowAnnotations(true);
              }}
              canEdit={canEdit}
              terrain={terrain}
              setTerrain={setTerrain}
              fortification={fortification}
              setFortification={setFortification}
              erase={erase}
              setErase={setErase}
            />

            {typeof document !== "undefined" && createPortal(
              <div className="relative z-[600]">
                {canEdit && workerRequest && (
                  <RefugeWorkerDialog
                    sheet={sheet}
                    request={workerRequest}
                    npcs={npcs}
                    sectors={sectors}
                    macroHexes={macroHexes}
                    close={() => setWorkerRequest(null)}
                    save={(worker) => user
                      ? save("Falha ao salvar morador", () => saveRefugeWorker(campaignId, sheetId, user.uid, worker))
                      : Promise.resolve(false)}
                    remove={(workerId) => user
                      ? save("Falha ao remover morador", () => removeRefugeWorker(campaignId, sheetId, user.uid, workerId))
                      : Promise.resolve(false)}
                  />
                )}

                <RefugeShopModal
                  open={Boolean(catalogSector && canEdit)}
                  onClose={() => setCatalogSector(null)}
                  data={sheet.assimilacao}
                  isStoryteller={isStoryteller}
                  buy={(plan, payment, completed, steps) => {
                    if (!user || !catalogSector || ((payment === "grant" || completed) && !isStoryteller)) return Promise.resolve(false);
                    return save("Falha ao iniciar construção", () => purchaseRefugeBuilding(campaignId, user.uid, sheetId, plan, payment, completed, steps, catalogSector));
                  }}
                />
              </div>,
              document.body
            )}
          </>
        )}
    </main>
  );
}
