"use client";

import { useMemo, useRef, useState } from "react";
import {
  Award,
  ChevronDown,
  Crosshair,
  Droplets,
  Hammer,
  HeartPulse,
  Pause,
  Pencil,
  Shield,
  Sprout,
  Trash2,
  Trees,
  UserCheck,
  UserPlus,
  Users,
  Wrench,
} from "lucide-react";
import { hexKey } from "@/lib/map/hexGrid";
import type { RefugeSectors } from "@/lib/map/refugeMap";
import { canGatherInHex, refugeActivity, refugeBuildingKey, simulateRefugeCycle } from "@/lib/systems/refugeCycle";
import { REFUGIO_RESERVE_TYPE_META, type AssimilacaoBuilding, type GroupSheetData } from "@/lib/systems/groupSheet";
import { REFUGE_HEALTH, REFUGE_ROLES, type RefugeHealth, type RefugeRole, type RefugeWorker } from "@/lib/systems/refugeWorkers";
import { cn, safeUuid } from "@/lib/utils";
import type { CampaignMapHex, NpcPublic } from "@/lib/v5/types";
import { Modal } from "@/components/ui/Modal";
import { RefugeOrganicDivider } from "@/components/group/RefugeReserveIcon";

const ROLE_ICONS: Record<RefugeRole, typeof Hammer> = {
  idle: Pause,
  keeper: Droplets,
  hunter: Crosshair,
  farmer: Sprout,
  gatherer: Trees,
  builder: Hammer,
  artisan: Wrench,
  medic: HeartPulse,
  guard: Shield,
};

const HEALTH_STYLE: Record<RefugeHealth, string> = {
  healthy: "border-[var(--assim-moss,#52b788)]/60 bg-[var(--assim-moss,#52b788)]/15 text-[var(--assim-moss,#52b788)]",
  tired: "border-[var(--assim-amber,#d99b26)]/60 bg-[var(--assim-amber,#d99b26)]/15 text-[var(--assim-amber,#d99b26)]",
  injured: "border-[var(--assim-rust,#c44536)]/60 bg-[var(--assim-rust,#c44536)]/15 text-[var(--assim-rust,#c44536)]",
  sick: "border-[var(--accent)]/60 bg-[var(--bg-surface-elevated)]/40 text-[var(--accent-muted)]",
};

const QUICK_NAMES = ["Equipe de Obra", "Grupo de Coleta", "Patrulha", "Vigias"];

export type RefugeWorkerRequest = { building?: AssimilacaoBuilding; worker?: RefugeWorker };

export function RefugeWorkersPanel({ sheet, canEdit, onOpen, onRemove }: {
  sheet: GroupSheetData; canEdit: boolean; onOpen: (request: RefugeWorkerRequest) => void;
  onRemove?: (workerId: string) => Promise<boolean>;
}) {
  const workers = sheet.assimilacao.workers ?? [];
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  return (
    <section aria-label="Moradores e equipes" className="space-y-3 p-1">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Users size={15} className="text-[var(--assim-moss,#52b788)]" aria-hidden />
          <h2 className="font-display text-sm font-bold tracking-wide text-[var(--text-primary)]">
            Moradores &amp; Equipes ({workers.length})
          </h2>
        </div>
        {canEdit && (
          <button
            type="button"
            className="inline-flex min-h-9 items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--assim-moss,#52b788)]/60 bg-[var(--assim-moss,#52b788)]/15 px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--assim-moss,#52b788)]/25"
            onClick={() => onOpen({})}
          >
            <UserPlus size={14} className="text-[var(--assim-moss,#52b788)]" aria-hidden />
            Novo morador
          </button>
        )}
      </div>
      <RefugeOrganicDivider />
      {workers.length === 0 ? (
        <p className="rounded-[var(--radius-control)] border border-dashed border-[var(--border)] bg-[var(--bg-base)]/50 p-3 text-center text-xs text-[var(--text-secondary)]">
          Nenhum morador cadastrado para trabalhar ainda.
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-2">
          {workers.map((worker) => {
            const location = sheet.assimilacao.buildings.find((building) => building.id === worker.buildingId);
            const RoleIcon = ROLE_ICONS[worker.role] ?? Pause;
            return (
              <li
                key={worker.id}
                className="flex min-w-0 items-center justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/75 px-3 py-2"
              >
                <div className="flex min-w-0 items-start gap-2">
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] text-[var(--assim-moss,#52b788)]">
                    <RoleIcon size={14} aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-1.5 break-words text-sm font-medium text-[var(--text-primary)]">
                      <span className="truncate">{worker.name}</span>
                      {worker.skillBonus > 0 && (
                        <span className="font-mono-num rounded bg-[var(--assim-amber,#d99b26)]/20 px-1 text-[10px] font-bold text-[var(--assim-amber,#d99b26)]">
                          +1
                        </span>
                      )}
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      {worker.expeditionId ? "Em expedição" : `${REFUGE_ROLES[worker.role]} · ${REFUGE_HEALTH[worker.status]}`}
                      {location ? ` · ${location.name}` : ""}
                    </p>
                  </div>
                </div>
                {canEdit && !worker.expeditionId && (
                  <div className="flex shrink-0 items-center gap-1">
                    {confirmId === worker.id && onRemove ? (
                      <button
                        type="button"
                        disabled={removingId === worker.id}
                        className="btn-danger min-h-8 rounded-[var(--radius-control)] px-2 text-[11px] font-semibold"
                        onClick={async () => {
                          setRemovingId(worker.id);
                          try {
                            if (await onRemove(worker.id)) setConfirmId(null);
                          } finally {
                            setRemovingId(null);
                          }
                        }}
                      >
                        {removingId === worker.id ? "…" : "Confirmar"}
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          aria-label={`Editar ${worker.name}`}
                          className="grid h-8 w-8 place-items-center rounded-[var(--radius-control)] border border-[var(--border)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                          onClick={() => onOpen({ worker })}
                        >
                          <Pencil size={13} aria-hidden />
                        </button>
                        {onRemove && (
                          <button
                            type="button"
                            aria-label={`Remover ${worker.name}`}
                            className="grid h-8 w-8 place-items-center rounded-[var(--radius-control)] border border-[var(--border)] text-[var(--text-muted)] transition hover:border-[var(--accent)]/50 hover:text-[var(--accent-muted)]"
                            onClick={() => setConfirmId(worker.id)}
                          >
                            <Trash2 size={13} aria-hidden />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export function RefugeWorkerDialog({ sheet, request, npcs, sectors, macroHexes, close, save, remove }: {
  sheet: GroupSheetData;
  request: RefugeWorkerRequest;
  npcs: NpcPublic[];
  sectors: RefugeSectors;
  macroHexes: CampaignMapHex[];
  close: () => void;
  save: (worker: RefugeWorker) => Promise<boolean>;
  remove?: (workerId: string) => Promise<boolean>;
}) {
  const workers = sheet.assimilacao.workers ?? [];
  const makeWorker = (): RefugeWorker => ({
    id: safeUuid(), npcId: null, name: "", role: "idle", buildingId: null,
    sourceHexKey: null, status: "healthy", expeditionId: null, skillBonus: 0,
  });
  const [draft, setDraft] = useState<RefugeWorker>(() =>
    request.building ? assign(request.worker ?? makeWorker(), request.building) : request.worker ?? makeWorker());
  const [pending, setPending] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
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

  const isExisting = workers.some(({ id }) => id === draft.id);
  const availableWorkers = workers.filter((worker) => !worker.expeditionId);

  return (
    <Modal open onClose={close} title={request.building ? `Alocar em ${request.building.name}` : request.worker ? "Editar morador" : "Novo morador ou equipe"}
      bodyClassName="chronicle-scroll" frameClassName="assim-paper-surface">
      <form className="grid gap-3.5 px-5 pt-4 pb-6 text-sm" onSubmit={(event) => { event.preventDefault(); void submit(); }}>
        {request.building && availableWorkers.length > 0 && (
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
              Seleção rápida
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                aria-pressed={!isExisting}
                onClick={() => setDraft(assign(makeWorker(), request.building))}
                className={cn(
                  "inline-flex min-h-8 items-center gap-1 rounded-[var(--radius-control)] border px-2.5 text-xs transition",
                  !isExisting
                    ? "border-[var(--assim-moss,#52b788)] bg-[var(--assim-moss,#52b788)]/15 font-semibold text-[var(--text-primary)]"
                    : "border-[var(--border)] bg-[var(--bg-base)]/60 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )}
              >
                <UserPlus size={12} aria-hidden /> Novo
              </button>
              {availableWorkers.map((worker) => {
                const selected = draft.id === worker.id;
                return (
                  <button
                    key={worker.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setDraft(assign(worker, request.building))}
                    className={cn(
                      "inline-flex min-h-8 items-center gap-1.5 rounded-[var(--radius-control)] border px-2.5 text-xs transition",
                      selected
                        ? "border-[var(--assim-moss,#52b788)] bg-[var(--assim-moss,#52b788)]/15 font-semibold text-[var(--text-primary)]"
                        : "border-[var(--border)] bg-[var(--bg-base)]/60 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    <span>{worker.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {residentNpcs.length > 0 && (
          <div className="space-y-1.5">
            <span className="text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
              NPCs residentes da ficha
            </span>
            <div className="flex flex-wrap gap-1.5">
              {residentNpcs.map((npc) => {
                const selected = draft.npcId === npc.id;
                return (
                  <button
                    key={npc.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setDraft({
                      ...draft,
                      npcId: selected ? null : npc.id,
                      name: selected ? "" : npc.name,
                    })}
                    className={cn(
                      "inline-flex min-h-8 items-center gap-1.5 rounded-[var(--radius-control)] border px-2.5 text-xs transition",
                      selected
                        ? "border-[var(--assim-amber,#d99b26)] bg-[var(--assim-amber,#d99b26)]/15 font-semibold text-[var(--text-primary)]"
                        : "border-[var(--border)] bg-[var(--bg-base)]/60 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    {npc.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
            Nome do morador ou equipe
            <input
              autoFocus
              className="input-dark mt-1 block min-h-11 w-full px-3"
              placeholder="Ex: Clara, Equipe Alfa, Vigias…"
              required
              maxLength={100}
              value={draft.name}
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
            />
          </label>
          {!draft.name && !isExisting && (
            <div className="flex flex-wrap gap-1">
              {QUICK_NAMES.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setDraft({ ...draft, name: preset })}
                  className="rounded-[var(--radius-badge)] border border-[var(--border)] bg-[var(--bg-base)]/50 px-2 py-0.5 text-[11px] text-[var(--text-muted)] transition hover:border-[var(--assim-moss,#52b788)]/60 hover:text-[var(--text-primary)]"
                >
                  + {preset}
                </button>
              ))}
            </div>
          )}
        </div>

        <label className="block text-xs font-medium text-[var(--text-secondary)]">
          Construção alocada
          <div className="relative mt-1">
            <select className="input-dark block min-h-11 w-full appearance-none px-3 pr-9" value={draft.buildingId ?? ""}
              onChange={(event) => setDraft(assign(draft, buildings.find(({ id }) => id === event.target.value)))}>
              <option value="">Sem alocação (reserva do pátio)</option>
              {buildings.map((item) => <option key={item.id} value={item.id}>{item.name} ({item.hexQ}, {item.hexR})</option>)}
            </select>
            <ChevronDown size={15} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-[var(--text-muted)]" aria-hidden />
          </div>
        </label>

        <div className="space-y-1.5">
          <span className="text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
            Função
          </span>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3" role="group" aria-label="Função">
            {(Object.entries(REFUGE_ROLES) as [RefugeRole, string][]).map(([key, label]) => {
              const RoleIcon = ROLE_ICONS[key];
              const active = draft.role === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDraft({ ...draft, role: key })}
                  className={cn(
                    "flex min-h-9 items-center gap-1.5 rounded-[var(--radius-control)] border px-2 py-1 text-left text-xs transition",
                    active
                      ? "border-[var(--assim-moss,#52b788)] bg-[var(--assim-moss,#52b788)]/15 font-semibold text-[var(--text-primary)]"
                      : "border-[var(--border)] bg-[var(--bg-base)]/60 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  )}
                >
                  <RoleIcon size={12} className={active ? "text-[var(--assim-moss,#52b788)]" : "text-[var(--text-muted)]"} aria-hidden />
                  <span className="min-w-0 truncate">{label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
            Estado
          </span>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4" role="group" aria-label="Estado">
            {(Object.entries(REFUGE_HEALTH) as [RefugeHealth, string][]).map(([key, label]) => {
              const active = draft.status === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDraft({ ...draft, status: key })}
                  className={cn(
                    "min-h-9 rounded-[var(--radius-control)] border px-2 py-1 text-xs transition",
                    active
                      ? `${HEALTH_STYLE[key]} font-semibold`
                      : "border-[var(--border)] bg-[var(--bg-base)]/60 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  )}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          aria-pressed={draft.skillBonus > 0}
          onClick={() => setDraft({ ...draft, skillBonus: draft.skillBonus ? 0 : 1 })}
          className={cn(
            "flex min-h-10 items-center justify-between gap-2 rounded-[var(--radius-control)] border px-3 text-xs transition",
            draft.skillBonus > 0
              ? "border-[var(--assim-amber,#d99b26)] bg-[var(--assim-amber,#d99b26)]/15 font-semibold text-[var(--text-primary)]"
              : "border-[var(--border)] bg-[var(--bg-base)]/60 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          )}
        >
          <span className="inline-flex items-center gap-2">
            <Award size={14} className={draft.skillBonus > 0 ? "text-[var(--assim-amber,#d99b26)]" : "text-[var(--text-muted)]"} aria-hidden />
            Especialista na função
          </span>
          <span className="font-mono-num rounded px-1.5 py-0.5 text-[11px] font-bold text-[var(--assim-amber,#d99b26)]">
            {draft.skillBonus > 0 ? "+1 ativo" : "+1"}
          </span>
        </button>

        {resource && <>
          {possibleSources.length > 8 && <input aria-label="Filtrar setores de coleta" className="input-dark min-h-11 w-full" placeholder="Buscar setor" value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value)} />}
          <label className="block text-xs font-medium text-[var(--text-secondary)]">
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
        {allocationEffects.length > 0 && (
          <p role="status" className="rounded-[var(--radius-control)] border border-[var(--assim-moss,#52b788)]/40 bg-[var(--assim-moss,#52b788)]/10 px-3 py-2 font-mono-num text-xs font-semibold text-[var(--assim-moss,#52b788)]">
            Impacto diário: {allocationEffects.join(" · ")}
          </p>
        )}
        <div className="flex flex-wrap items-center gap-2">
          {isExisting && !draft.expeditionId && remove && (
            <button
              type="button"
              disabled={pending}
              onClick={async () => {
                if (!confirmRemove) {
                  setConfirmRemove(true);
                  return;
                }
                setPending(true);
                try {
                  if (await remove(draft.id)) close();
                } finally {
                  setPending(false);
                }
              }}
              className={cn(
                "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[var(--radius-control)] border px-3 text-xs font-semibold transition",
                confirmRemove
                  ? "btn-danger"
                  : "border-[var(--border)] text-[var(--accent-muted)] hover:border-[var(--accent)]/50 hover:bg-[var(--bg-surface-elevated)]/30"
              )}
            >
              <Trash2 size={14} aria-hidden />
              {confirmRemove ? "Confirmar remoção" : "Remover"}
            </button>
          )}
          <button
            type="submit"
            disabled={pending}
            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-[var(--assim-moss,#52b788)]/70 bg-[var(--assim-moss,#52b788)]/20 px-4 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--assim-moss,#52b788)]/30 disabled:opacity-50"
          >
            <UserCheck size={16} className="text-[var(--assim-moss,#52b788)]" aria-hidden />
            {pending ? "Salvando…" : "Salvar alocação"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
