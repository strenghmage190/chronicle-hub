"use client";

import { useMemo, useRef, useState } from "react";
import { hexKey } from "@/lib/map/hexGrid";
import type { RefugeSectors } from "@/lib/map/refugeMap";
import { canGatherInHex, refugeActivity, refugeBuildingKey, simulateRefugeCycle } from "@/lib/systems/refugeCycle";
import { REFUGIO_RESERVE_TYPE_META, type AssimilacaoBuilding, type GroupSheetData } from "@/lib/systems/groupSheet";
import { REFUGE_HEALTH, REFUGE_ROLES, type RefugeWorker } from "@/lib/systems/refugeWorkers";
import { safeUuid } from "@/lib/utils";
import type { CampaignMapHex, NpcPublic } from "@/lib/v5/types";
import { Modal } from "@/components/ui/Modal";

const control = "btn-ghost-glass min-h-11 rounded-[var(--radius-control)] px-3 text-sm";

export type RefugeWorkerRequest = { building?: AssimilacaoBuilding; worker?: RefugeWorker };

export function RefugeWorkersPanel({ sheet, canEdit, onOpen }: {
  sheet: GroupSheetData; canEdit: boolean; onOpen: (request: RefugeWorkerRequest) => void;
}) {
  const workers = sheet.assimilacao.workers ?? [];
  return (
    <details>
      <summary className="min-h-11 cursor-pointer py-3 font-display font-semibold">Moradores e equipes · {workers.length}</summary>
      <div className="space-y-2">
        {canEdit && <button type="button" className={control} onClick={() => onOpen({})}>Cadastrar morador ou equipe</button>}
        {workers.length === 0 && <p className="text-sm text-[var(--text-secondary)]">Nenhum morador cadastrado para trabalhar.</p>}
        <ul className="grid gap-2 sm:grid-cols-2">
          {workers.map((worker) => {
            const location = sheet.assimilacao.buildings.find((building) => building.id === worker.buildingId);
            return (
              <li key={worker.id} className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--border)] px-3 py-2">
                <div className="min-w-0">
                  <p className="break-words text-sm font-medium">{worker.name}</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {worker.expeditionId ? "Em expedição" : `${REFUGE_ROLES[worker.role]} · ${REFUGE_HEALTH[worker.status]}`}
                    {location ? ` · ${location.name}` : ""}
                  </p>
                </div>
                {canEdit && !worker.expeditionId && <button type="button" className={control} onClick={() => onOpen({ worker })}>Editar</button>}
              </li>
            );
          })}
        </ul>
      </div>
    </details>
  );
}

export function RefugeWorkerDialog({ sheet, request, npcs, sectors, macroHexes, close, save }: {
  sheet: GroupSheetData;
  request: RefugeWorkerRequest;
  npcs: NpcPublic[];
  sectors: RefugeSectors;
  macroHexes: CampaignMapHex[];
  close: () => void;
  save: (worker: RefugeWorker) => Promise<boolean>;
}) {
  const workers = sheet.assimilacao.workers ?? [];
  const makeWorker = (): RefugeWorker => ({
    id: safeUuid(), npcId: null, name: "", role: "idle", buildingId: null,
    sourceHexKey: null, status: "healthy", expeditionId: null, skillBonus: 0,
  });
  const [draft, setDraft] = useState<RefugeWorker>(() =>
    request.building ? assign(request.worker ?? makeWorker(), request.building) : request.worker ?? makeWorker());
  const [pending, setPending] = useState(false);
  const inFlight = useRef(false);
  const [sourceFilter, setSourceFilter] = useState("");
  const buildings = sheet.assimilacao.buildings.filter((building) => refugeBuildingKey(building));
  const residentNpcs = npcs.filter((npc) =>
    sheet.assimilacao.residentNpcIds.includes(npc.id) && !workers.some((worker) => worker.id !== draft.id && worker.npcId === npc.id));
  const building = buildings.find((item) => item.id === draft.buildingId);
  const activity = building ? refugeActivity(building)?.key : null;
  const resource = draft.role === "hunter" && activity === "hunt" ? "animals"
    : draft.role === "gatherer" && activity === "wood" ? "wood" : null;
  const possibleSources = useMemo(() => resource ? macroHexes.filter((hex) => canGatherInHex(hex, resource)) : [], [macroHexes, resource]);
  const shownSources = possibleSources.filter((hex) =>
    hexKey(hex.q, hex.r) === draft.sourceHexKey || `${hex.name} ${hex.q},${hex.r}`.toLocaleLowerCase().includes(sourceFilter.toLocaleLowerCase()));
  const allocationEffects = useMemo(() => {
    const existing = sheet.assimilacao.workers ?? [];
    const before = simulateRefugeCycle(sheet, sectors, macroHexes);
    const after = simulateRefugeCycle({ ...sheet, assimilacao: { ...sheet.assimilacao,
      workers: [...existing.filter((worker) => worker.id !== draft.id), draft],
    } }, sectors, macroHexes);
    return REFUGIO_RESERVE_TYPE_META.flatMap(({ key, label }) => {
      const difference = after.production[key] - before.production[key];
      return difference ? [`${difference > 0 ? "+" : "−"}${Math.abs(difference)} ${label}/dia`] : [];
    });
  }, [draft, macroHexes, sectors, sheet]);

  function assign(worker: RefugeWorker, selected?: AssimilacaoBuilding): RefugeWorker {
    return {
      ...worker,
      buildingId: selected?.id ?? null,
      role: selected ? selected.built ? refugeActivity(selected)?.role ?? "idle" : "builder" : "idle",
      sourceHexKey: worker.buildingId === selected?.id ? worker.sourceHexKey : null,
    };
  }

  async function submit() {
    if (inFlight.current) return;
    inFlight.current = true;
    setPending(true);
    try {
      if (await save({ ...draft, sourceHexKey: resource ? draft.sourceHexKey : null })) close();
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }

  return (
    <Modal open onClose={close} title={request.building ? "Alocar morador" : request.worker ? "Editar morador" : "Cadastrar morador ou equipe"}
      bodyClassName="chronicle-scroll" frameClassName="assim-paper-surface">
      <form className="grid gap-3 p-4 text-sm" onSubmit={(event) => { event.preventDefault(); void submit(); }}>
        {request.building && <label>
          Morador
          <select className="input-dark mt-1 block min-h-11 w-full" value={workers.some(({ id }) => id === draft.id) ? draft.id : ""}
            onChange={(event) => setDraft(assign(workers.find(({ id }) => id === event.target.value) ?? makeWorker(), request.building))}>
            <option value="">Cadastrar novo</option>
            {workers.filter((worker) => !worker.expeditionId).map((worker) => <option key={worker.id} value={worker.id}>{worker.name}</option>)}
          </select>
        </label>}
        {residentNpcs.length > 0 && <label>
          NPC da ficha
          <select className="input-dark mt-1 block min-h-11 w-full" value={draft.npcId ?? ""} onChange={(event) => {
            const npc = residentNpcs.find(({ id }) => id === event.target.value);
            setDraft({ ...draft, npcId: npc?.id ?? null, name: npc?.name ?? draft.name });
          }}>
            <option value="">Sem vínculo com NPC</option>
            {residentNpcs.map((npc) => <option key={npc.id} value={npc.id}>{npc.name}</option>)}
          </select>
        </label>}
        <label>
          Nome
          <input className="input-dark mt-1 block min-h-11 w-full" required maxLength={100} value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
        </label>
        <label>
          Construção
          <select className="input-dark mt-1 block min-h-11 w-full" value={draft.buildingId ?? ""}
            onChange={(event) => setDraft(assign(draft, buildings.find(({ id }) => id === event.target.value)))}>
            <option value="">Sem alocação</option>
            {buildings.map((item) => <option key={item.id} value={item.id}>{item.name} ({item.hexQ}, {item.hexR})</option>)}
          </select>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label>
            Função
            <select className="input-dark mt-1 block min-h-11 w-full" value={draft.role} onChange={(event) => setDraft({ ...draft, role: event.target.value as RefugeWorker["role"] })}>
              {Object.entries(REFUGE_ROLES).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </label>
          <label>
            Estado
            <select className="input-dark mt-1 block min-h-11 w-full" value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value as RefugeWorker["status"] })}>
              {Object.entries(REFUGE_HEALTH).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
            </select>
          </label>
        </div>
        <button type="button" className={control} aria-pressed={draft.skillBonus > 0} onClick={() => setDraft({ ...draft, skillBonus: draft.skillBonus ? 0 : 1 })}>
          Especialista (+1 na função)
        </button>
        {resource && <>
          {possibleSources.length > 8 && <input aria-label="Filtrar setores de coleta" className="input-dark min-h-11 w-full" placeholder="Buscar setor" value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value)} />}
          <label>
            Fonte no Mapa dos Jogadores
            <select className="input-dark mt-1 block min-h-11 w-full" value={draft.sourceHexKey ?? ""}
              onChange={(event) => setDraft({ ...draft, sourceHexKey: event.target.value || null })}>
              <option value="">Produção local</option>
              {draft.sourceHexKey && !shownSources.some((hex) => hexKey(hex.q, hex.r) === draft.sourceHexKey) &&
                <option value={draft.sourceHexKey}>Fonte indisponível ({draft.sourceHexKey})</option>}
              {shownSources.map((hex) => <option key={hex.id} value={hexKey(hex.q, hex.r)}>
                {hex.name || "Setor"} ({hex.q}, {hex.r}) · {hex.resources[resource] === "scarce" ? "Escasso" : "Disponível"}
              </option>)}
            </select>
          </label>
        </>}
        {allocationEffects.length > 0 && <p role="status" className="text-amber-300">{allocationEffects.join(" · ")}</p>}
        <button type="submit" className="btn-accent min-h-11 rounded-[var(--radius-control)] px-3" disabled={pending}>Salvar alocação</button>
      </form>
    </Modal>
  );
}
