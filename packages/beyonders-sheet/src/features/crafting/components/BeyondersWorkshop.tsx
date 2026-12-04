import { safeUuid } from "@/lib/utils";
import React, { useState } from "react";
import type { SheetProps, WorkshopChange } from "../../../../contract";
import type { Material } from "../../../../types";
import BeyonderCrafting from "./BeyonderCrafting";

type Diagram = { id: string | number; name: string; integrity?: number; level?: number };
type Project = { id: number; diagram: Diagram; materials: Material[] };
type Craft = Extract<WorkshopChange, { kind: "craft" }>;
const button = "rounded-lg border border-amber-800/60 px-3 py-2 text-sm disabled:opacity-40";
const input = "rounded-lg border border-zinc-700 bg-zinc-900 px-2 py-1.5";

export function BeyondersWorkshop({ materials, diagrams, intelligence, occultism, roll, save }: {
  materials: Material[]; diagrams: Diagram[]; intelligence: number; occultism: number;
  roll: SheetProps["openWorkshopRoll"]; save: SheetProps["saveWorkshop"];
}) {
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [diagramId, setDiagramId] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [project, setProject] = useState<Project>();
  const [quality, setQuality] = useState<number>();
  const [result, setResult] = useState<Craft>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const diagram = diagrams.find(d => String(d.id) === diagramId);
  const ingredients = materials.filter(m => selected.includes(m.id) && (m.qty ?? 1) > 0);

  async function addMaterial() {
    if (busy || !name.trim() || quantity < 1) return;
    setBusy(true);
    try {
      await save({ kind: "material", material: { id: safeUuid(), name: name.trim(), qty: quantity } });
      setName(""); setQuantity(1); setMessage("Material guardado.");
    } catch (error) { setMessage(String(error)); }
    finally { setBusy(false); }
  }

  function reset() {
    setProject(undefined); setQuality(undefined); setResult(undefined); setSelected([]);
  }

  function rollCraft() {
    if (!project || quality === undefined) return;
    setBusy(true);
    roll({
      actionName: "Forja espiritual · " + project.diagram.name, attrPool: intelligence, skillPool: occultism,
      onCancel: () => setBusy(false),
      onRollComplete: (successes, corruption, acting) => {
        setResult({ kind: "craft", id: project.id, diagramId: project.diagram.id,
          materials: project.materials.map(m => m.id), quality, successes, corruption, acting });
        setBusy(false);
      },
    });
  }

  async function storeArtifact() {
    if (!result || busy) return;
    setBusy(true);
    try { await save(result); reset(); setMessage("Artefato guardado no inventário."); }
    catch (error) { setMessage(String(error)); }
    finally { setBusy(false); }
  }

  return <section className="beyonders-workshop space-y-3 rounded-xl border border-amber-800/40 p-3">
    <h3 className="font-semibold">Oficina de criação</h3>
    {!project ? <>
      <div className="flex flex-wrap items-end gap-2">
        <label>Material<input className={input + " block"} value={name} maxLength={120} onChange={e => setName(e.target.value)} /></label>
        <label>Quantidade<input type="number" min={1} max={999} className={input + " block w-20"} value={quantity}
          onChange={e => setQuantity(Math.min(999, Math.max(0, Math.floor(Number(e.target.value)))))} /></label>
        <button className={button} disabled={busy || !name.trim() || !quantity} onClick={addMaterial}>Guardar material</button>
      </div>
      <label className="block">Diagrama
        <select className={input + " ml-2"} value={diagramId} onChange={e => setDiagramId(e.target.value)}>
          <option value="">Selecione um diagrama</option>
          {diagrams.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
      </label>
      {!diagrams.length && <p>Crie um diagrama na seção Diagramas do inventário.</p>}
      {!!materials.length && <fieldset><legend>Materiais para consumir (uma unidade de cada)</legend>
        {materials.map(m => <label key={m.id} className="mr-3 inline-flex items-center gap-2">
          <input type="checkbox" disabled={(m.qty ?? 1) < 1} checked={selected.includes(m.id)}
            onChange={e => setSelected(e.target.checked ? [...selected, m.id] : selected.filter(id => id !== m.id))} />
          {m.name} × {m.qty ?? 1}
        </label>)}
      </fieldset>}
      <button className={button} disabled={busy || !diagram || !ingredients.length} onClick={() => {
        if (diagram) {
          const [a, b] = crypto.getRandomValues(new Uint32Array(2));
          setProject({ id: a * 0x100000 + (b >>> 12), diagram, materials: ingredients }); setMessage("");
        }
      }}>Iniciar forja espiritual</button>
    </> : <>
      {quality === undefined ? <BeyonderCrafting onCancel={reset} recipeName={project.diagram.name} materiais={project.materials}
        masteryLevel={project.diagram.level ?? 0} diagramQuality={project.diagram.integrity ?? 100}
        onComplete={(scores: { avg: number }) => setQuality(scores.avg)} /> :
        <p>{project.diagram.name} · Qualidade {quality}%</p>}
      {quality !== undefined && (result
        ? <button className={button} disabled={busy} onClick={storeArtifact}>Guardar artefato e consumir materiais</button>
        : <button className={button} disabled={busy} onClick={rollCraft}>Rolar teste de crafting</button>)}
      {quality !== undefined && <button className={button} disabled={busy} onClick={reset}>Cancelar projeto</button>}
    </>}
    {message && <p role="status">{message}</p>}
  </section>;
}
