"use client";

import { Fence, Hammer, Mountain, Pencil, Route, Waves, MousePointer2 } from "lucide-react";
import { RefugeBtnCorners } from "@/components/group/RefugeBtnCorners";
import { REFUGE_FORTIFICATIONS, REFUGE_TERRAINS, type RefugeFortification, type RefugeTerrain } from "@/lib/map/refugeMap";

export type RefugeTool = "inspect" | "terrain" | "road" | "river" | "fortification" | "buildings" | "drawing";

const TOOLS = [
  { id: "inspect", label: "Planta", Icon: MousePointer2 },
  { id: "terrain", label: "Terreno", Icon: Mountain },
  { id: "road", label: "Estrada", Icon: Route },
  { id: "river", label: "Rio", Icon: Waves },
  { id: "fortification", label: "Muralha", Icon: Fence },
  { id: "buildings", label: "Construções", Icon: Hammer },
  { id: "drawing", label: "Desenho", Icon: Pencil },
] as const;

export function RefugeBuildDock({
  tool, onTool, canEdit, terrain, setTerrain, fortification, setFortification, erase, setErase,
}: {
  tool: RefugeTool; onTool: (tool: RefugeTool) => void; canEdit: boolean;
  terrain: RefugeTerrain; setTerrain: (value: RefugeTerrain) => void;
  fortification: RefugeFortification; setFortification: (value: RefugeFortification) => void;
  erase: boolean; setErase: (value: boolean) => void;
}) {
  return (
    <div className="refuge-map-dock refuge-map-panel flex flex-col-reverse gap-2">
      <div role="group" aria-label="Construção do Refúgio" className="chronicle-scroll flex items-center gap-1.5 overflow-x-auto">
        {TOOLS.map(({ id, label, Icon }) => {
          const active = tool === id;
          return (
            <button
              key={id}
              type="button"
              className={`refuge-btn shrink-0 px-3 ${active ? "refuge-btn--active" : ""}`}
              aria-pressed={active}
              disabled={!canEdit && id !== "inspect" && id !== "drawing"}
              onClick={() => onTool(id)}
            >
              <RefugeBtnCorners active={active} />
              <Icon size={15} aria-hidden />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
      {canEdit && tool === "terrain" && (
        <label className="flex flex-wrap items-center gap-2 border-b border-[var(--border)] px-1 pb-2 text-xs font-medium text-[var(--text-secondary)]">
          Terreno
          <select className="input-dark min-h-11 max-w-full" value={terrain} onChange={(event) => setTerrain(event.target.value as RefugeTerrain)}>
            {Object.entries(REFUGE_TERRAINS).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}
          </select>
          <small className="text-[11px] text-[var(--text-muted)]">Pinte por clique ou arraste fora do pátio central.</small>
        </label>
      )}
      {canEdit && tool === "fortification" && (
        <label className="flex flex-wrap items-center gap-2 border-b border-[var(--border)] px-1 pb-2 text-xs font-medium text-[var(--text-secondary)]">
          Fortificação
          <select className="input-dark min-h-11 max-w-full" value={fortification} onChange={(event) => setFortification(event.target.value as RefugeFortification)}>
            {Object.entries(REFUGE_FORTIFICATIONS).map(([key, value]) => <option key={key} value={key}>{value}</option>)}
          </select>
        </label>
      )}
      {canEdit && (tool === "road" || tool === "river") && (
        <div className="flex items-center border-b border-[var(--border)] px-1 pb-2">
          <button className={`refuge-btn ${erase ? "refuge-btn--active" : ""}`} type="button" aria-pressed={erase} onClick={() => setErase(!erase)}>
            <RefugeBtnCorners active={erase} />
            {erase ? "Apagando trechos" : "Apagar trechos"}
          </button>
        </div>
      )}
    </div>
  );
}
