"use client";

import {
  ArrowDownWideNarrow,
  ChevronLeft,
  ChevronRight,
  Plus,
  Swords,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { BeyondersSheetBadge } from "@/components/character/BeyondersSheetBadge";
import { EnemyInitiativeBadge } from "@/components/wiki/studio/NpcEnemyStatblockPanel";
import { RpgPanel } from "@/components/rpg";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  DEFAULT_INITIATIVE_STATE,
  saveInitiativeState,
  subscribeInitiativeState,
} from "@/lib/firebase/live";
import { getTotalHealthMax, normalizeAssimilacaoData } from "@/lib/systems/assimilacao";
import { normalizeGenericData } from "@/lib/systems/generic";
import { normalizeOrdemData } from "@/lib/systems/ordem";
import type { CampaignSystem } from "@/lib/systems/types";
import { normalizeV20Data } from "@/lib/systems/v20";
import { cn } from "@/lib/utils";
import type {
  CampaignInitiativeState,
  CharacterData,
  InitiativeEntry,
  NpcComposite,
} from "@/lib/v5/types";

const QUICK_CONDITIONS_BY_SYSTEM: Record<CampaignSystem, string[]> = {
  vtm_v5: ["Frenesi", "Compulsão", "Torpor", "Ferido", "Caído", "Ofuscado"],
  vtm_v20: ["Frenesi", "Rötschreck", "Torpor", "Ferido", "Caído", "Incapacitado"],
  ordem_paranormal: [
    "Morrendo",
    "Sangrando",
    "Vulnerável",
    "Enlouquecendo",
    "Caído",
    "Inconsciente",
  ],
  assimilacao: [
    "Suscetível",
    "Debilitado",
    "Incapacitado",
    "Exausto",
    "Caído",
    "Pressionado",
  ],
  beyonders: ["Ferido", "Sangrando", "Atordoado", "Vulnerável", "Caído", "Em agonia"],
  generic: ["Ferido", "Sangrando", "Atordoado", "Vulnerável", "Caído", "Incapacitado"],
};

function getCharacterLiveBadge(char: CharacterData): string | null {
  const sys = char.system ?? "vtm_v5";
  if (sys === "vtm_v5") {
    const vit = Math.max(0, char.healthMax - char.healthSuperficial - char.healthAggravated);
    return `Vit ${vit}/${char.healthMax} · Fome ${char.hunger}`;
  }
  if (sys === "vtm_v20") {
    const v20 = normalizeV20Data(char.systemData, char.generation);
    const free = v20.healthBoxes.filter((b) => b === "none").length;
    return `Vit ${free}/7 · Sangue ${v20.bloodPoolCurrent}/${v20.bloodPoolMax}`;
  }
  if (sys === "ordem_paranormal") {
    const ordem = normalizeOrdemData(char.systemData);
    return `PV ${ordem.pvCurrent}/${ordem.pvMax} · SAN ${ordem.sanCurrent}/${ordem.sanMax}`;
  }
  if (sys === "assimilacao") {
    const assim = normalizeAssimilacaoData(char.systemData);
    const total = getTotalHealthMax(assim.instincts.potencia, assim.instincts.resolucao);
    const cur = Math.max(0, total - assim.healthDamage);
    return `Saúde ${cur}/${total} · Det ${assim.determinationPoints}/${assim.determinationLevel}`;
  }
  const gen = normalizeGenericData(char.systemData);
  const first = gen.resources[0];
  return first ? `${first.label} ${first.current}/${first.max}` : null;
}

function InitiativeBadge({ character, campaignId, system, className }: {
  character?: CharacterData;
  campaignId: string;
  system: CampaignSystem;
  className: string;
}) {
  if (!character) return null;
  if ((character.system ?? system) === "beyonders") {
    return <BeyondersSheetBadge campaignId={campaignId} characterId={character.id}
      ownerId={character.userId} field="vitality" className={className} />;
  }
  const label = getCharacterLiveBadge(character);
  return label ? <span className={className}>{label}</span> : null;
}

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function InitiativeTracker({
  campaignId,
  isStoryteller,
  system = "vtm_v5",
  characters = [],
  npcs = [],
  compact = false,
}: {
  campaignId: string;
  isStoryteller: boolean;
  system?: CampaignSystem;
  characters?: CharacterData[];
  npcs?: NpcComposite[];
  compact?: boolean;
}) {
  const { pushToast } = useToast();
  const quickConditions = QUICK_CONDITIONS_BY_SYSTEM[system] ?? QUICK_CONDITIONS_BY_SYSTEM.generic;

  const findLinkedCharacter = (entry: InitiativeEntry): CharacterData | undefined => {
    if (entry.characterId) {
      const byId = characters.find((c) => c.id === entry.characterId);
      if (byId) return byId;
    }
    if (entry.kind === "pc") {
      return characters.find((c) => c.name.toLowerCase() === entry.name.toLowerCase());
    }
    return undefined;
  };
  const [state, setState] = useState<CampaignInitiativeState>(DEFAULT_INITIATIVE_STATE);
  const latest = useRef(DEFAULT_INITIATIVE_STATE);
  const [customName, setCustomName] = useState("");
  const [importing, setImporting] = useState(false);
  const [customInit, setCustomInit] = useState(10);

  useEffect(() => {
    return subscribeInitiativeState(campaignId, snapshot => {latest.current = snapshot; setState(snapshot);});
  }, [campaignId]);

  const persist = async (next: Omit<CampaignInitiativeState, "updatedAt">) => {
    setState(next);
    try {
      await saveInitiativeState(campaignId, next, state);
    } catch (err) {
      setState(latest.current);
      pushToast({
        title: "Erro ao sincronizar iniciativa",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  // Compact read-only banner for Player Chronicle Home
  if (compact) {
    if (!state.active || state.entries.length === 0) return null;
    const current = state.entries[state.turnIndex];
    return (
      <RpgPanel className="p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Swords className="h-4 w-4 text-[var(--accent-muted)]" />
            <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
              {state.sceneName || "Cena em Andamento"}
            </h3>
            <span className="font-mono-num rounded-full border border-[var(--border)] bg-[var(--accent-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--accent-muted)]">
              Rodada {state.round}
            </span>
          </div>
          {current ? (
            <span className="text-xs text-[var(--text-secondary)]">
              Turno atual: <strong className="text-[var(--text-primary)]">{current.name}</strong>
            </span>
          ) : null}
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {state.entries.map((entry, idx) => {
            const isTurn = idx === state.turnIndex;
            const linkedChar = findLinkedCharacter(entry);
            return (
              <div
                key={entry.id}
                className={cn(
                  "rounded-xl border px-3 py-1.5 text-xs",
                  isTurn
                    ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                    : "border-[var(--border)] bg-[var(--bg-base)]/60 text-[var(--text-secondary)]"
                )}
              >
                <span className="font-mono-num mr-1.5 font-semibold">{entry.initiative}</span>
                <span className="font-medium">{entry.name}</span>
                <InitiativeBadge character={linkedChar} campaignId={campaignId} system={system} className="font-mono-num ml-1.5 rounded bg-black/35 px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]" />
                {entry.conditions.length > 0 ? (
                  <span className="ml-1.5 text-[10px] text-amber-300">
                    ({entry.conditions.join(", ")})
                  </span>
                ) : null}
              </div>
            );
          })}
        </div>
      </RpgPanel>
    );
  }

  if (!isStoryteller) return null;

  const importPcs = async () => {
    const existingCharIds = new Set(
      state.entries.map((e) => e.characterId).filter((v): v is string => Boolean(v))
    );
    const existingNames = new Set(state.entries.map((e) => e.name.toLowerCase()));
    const additions: InitiativeEntry[] = characters
      .filter((c) => (system !== "beyonders" || (c.system ?? system) === "beyonders") && !existingCharIds.has(c.id) && !existingNames.has(c.name.toLowerCase()))
      .map((c) => ({
        id: makeId(),
        name: c.name,
        initiative: 10,
        kind: "pc",
        characterId: c.id,
        conditions: [],
        notes: "",
      }));
    if (additions.length === 0) return;
    setImporting(true);
    try {
      if (system === "beyonders") {
        const { doc, getDoc } = await import("firebase/firestore");
        const { requireFirebaseDb } = await import("@/lib/firebase/config");
        const { rolarDados } = await import("../../../packages/beyonders-sheet/utils/narrativeDiceSystem");
        const perception = new Map<string, number>();
        await Promise.all(additions.map(async entry => {
          const sheet = await getDoc(doc(requireFirebaseDb(), "campaigns", campaignId, "characters", entry.characterId!, "beyonders", "sheet"));
          if (!sheet.exists()) throw new Error("Ficha Beyonders indisponível: " + entry.name);
          const attributes = sheet.get("agent.attributes") ?? {};
          const dice = rolarDados("d6", Math.max(0, Number(attributes.raciocinio) || 0));
          entry.initiative = dice.reduce((sum, die) => sum + die.simbolos.filter(symbol => symbol === "S").length, 0);
          perception.set(entry.id, Number(attributes.percepcao) || 0);
        }));
        additions.sort((a, b) => b.initiative - a.initiative || perception.get(b.id)! - perception.get(a.id)!);
      }
      await persist({ ...state, active: true, entries: [...state.entries, ...additions] });
    } catch (err) {
      pushToast({ title: "Erro ao importar combatentes", description: formatFirebaseError(err), variant: "error" });
    } finally { setImporting(false); }
  };

  const importVisibleNpcs = () => {
    const existingNpcIds = new Set(
      state.entries.map((e) => e.npcId).filter((v): v is string => Boolean(v))
    );
    const existingNames = new Set(state.entries.map((e) => e.name.toLowerCase()));
    const additions: InitiativeEntry[] = npcs
      .filter(
        (n) =>
          n.visibilityState !== "hidden" &&
          !existingNpcIds.has(n.id) &&
          !existingNames.has(n.name.toLowerCase())
      )
      .slice(0, 12)
      .map((n) => ({
        id: makeId(),
        name: n.name,
        initiative: 10,
        kind: "npc",
        npcId: n.id,
        conditions: [],
        notes: "",
      }));
    if (additions.length === 0) return;
    void persist({
      ...state,
      active: true,
      entries: [...state.entries, ...additions],
    });
  };

  const addCustom = () => {
    if (!customName.trim()) return;
    const entry: InitiativeEntry = {
      id: makeId(),
      name: customName.trim(),
      initiative: customInit,
      kind: "other",
      conditions: [],
      notes: "",
    };
    setCustomName("");
    void persist({
      ...state,
      active: true,
      entries: [...state.entries, entry],
    });
  };

  const sortEntries = () => {
    const sorted = [...state.entries].sort((a, b) => b.initiative - a.initiative);
    void persist({ ...state, entries: sorted, turnIndex: 0 });
  };

  const nextTurn = () => {
    if (state.entries.length === 0) return;
    const nextIdx = state.turnIndex + 1;
    if (nextIdx >= state.entries.length) {
      void persist({ ...state, turnIndex: 0, round: state.round + 1 });
    } else {
      void persist({ ...state, turnIndex: nextIdx });
    }
  };

  const prevTurn = () => {
    if (state.entries.length === 0) return;
    if (state.turnIndex === 0) {
      void persist({
        ...state,
        turnIndex: state.entries.length - 1,
        round: Math.max(1, state.round - 1),
      });
    } else {
      void persist({ ...state, turnIndex: state.turnIndex - 1 });
    }
  };

  const toggleCondition = (entryId: string, cond: string) => {
    const entries = state.entries.map((e) => {
      if (e.id !== entryId) return e;
      const has = e.conditions.includes(cond);
      return {
        ...e,
        conditions: has ? e.conditions.filter((c) => c !== cond) : [...e.conditions, cond],
      };
    });
    void persist({ ...state, entries });
  };

  return (
    <RpgPanel className="space-y-4 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Swords className="h-5 w-5 text-[var(--accent-muted)]" />
          <div>
            <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
              Rastreador de Iniciativa & Cena
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Sincronizado em tempo real para os jogadores quando ativo.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void persist({ ...state, active: !state.active })}
            className={cn(
              "rounded-xl border px-3 py-1.5 text-xs font-semibold transition",
              state.active
                ? "border-emerald-500/60 bg-emerald-950/50 text-emerald-200"
                : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)]"
            )}
          >
            {state.active ? "Cena Ao Vivo (Ativa)" : "Ativar Cena na Mesa"}
          </button>
          {state.entries.length > 0 ? (
            <button
              type="button"
              onClick={() =>
                void persist({
                  active: false,
                  sceneName: "Cena em Andamento",
                  round: 1,
                  turnIndex: 0,
                  entries: [],
                })
              }
              className="rounded-xl border border-rose-500/35 bg-rose-950/35 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-950/60"
            >
              Encerrar Cena
            </button>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={state.sceneName}
          onChange={(e) => setState((s) => ({ ...s, sceneName: e.target.value }))}
          onBlur={() => void persist(state)}
          placeholder="Nome da cena (ex.: Emboscada no Porto)"
          className="input-dark min-w-[200px] flex-1 rounded-xl px-3 py-1.5 text-xs"
        />
        <button
          type="button"
          onClick={() => void importPcs()}
          disabled={importing}
          className="btn-ghost-glass inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-medium"
        >
          <UserPlus className="h-3.5 w-3.5" /> {system === "beyonders" ? "Rolar iniciativa dos agentes e importar" : "Importar PCs"}
        </button>
        <button
          type="button"
          onClick={importVisibleNpcs}
          className="btn-ghost-glass inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-medium"
        >
          <Users className="h-3.5 w-3.5" /> Importar NPCs
        </button>
        <button
          type="button"
          onClick={sortEntries}
          className="btn-ghost-glass inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-medium"
        >
          <ArrowDownWideNarrow className="h-3.5 w-3.5" /> Ordenar
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={customName}
          onChange={(e) => setCustomName(e.target.value)}
          placeholder="Adicionar combatente / perigo..."
          className="input-dark min-w-[180px] flex-1 rounded-xl px-3 py-1.5 text-xs"
        />
        <input
          type="number"
          value={customInit}
          onChange={(e) => setCustomInit(Number(e.target.value) || 0)}
          className="input-dark font-mono-num w-20 rounded-xl px-2.5 py-1.5 text-center text-xs"
          title="Valor de iniciativa"
        />
        <button
          type="button"
          onClick={addCustom}
          className="btn-accent inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold"
        >
          <Plus className="h-3.5 w-3.5" /> Adicionar
        </button>
      </div>

      {state.entries.length > 0 ? (
        <div className="space-y-2">
          <div className="flex items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/60 px-3 py-2 text-xs">
            <span className="font-mono-num font-semibold text-[var(--accent-muted)]">
              Rodada {state.round}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={prevTurn}
                className="btn-ghost-glass inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs"
              >
                <ChevronLeft className="h-3.5 w-3.5" /> Anterior
              </button>
              <button
                type="button"
                onClick={nextTurn}
                className="btn-accent inline-flex items-center gap-1 rounded-lg px-3 py-1 text-xs font-semibold"
              >
                Próximo Turno <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            {state.entries.map((entry, idx) => {
              const activeTurn = idx === state.turnIndex;
              const linkedChar = findLinkedCharacter(entry);
              return (
                <div
                  key={entry.id}
                  className={cn(
                    "space-y-2 rounded-xl border p-2.5 transition",
                    activeTurn
                      ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                      : "border-[var(--border)] bg-[var(--bg-base)]/60"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={entry.initiative}
                      onChange={(e) => {
                        const val = Number(e.target.value) || 0;
                        const entries = state.entries.map((item) =>
                          item.id === entry.id ? { ...item, initiative: val } : item
                        );
                        setState((s) => ({ ...s, entries }));
                      }}
                      onBlur={() => void persist(state)}
                      className="input-dark font-mono-num w-14 rounded-lg px-2 py-1 text-center text-xs font-semibold"
                    />
                    <span className="min-w-0 flex-1 truncate text-xs font-semibold text-[var(--text-primary)]">
                      {entry.name}
                    </span>
                    <InitiativeBadge character={linkedChar} campaignId={campaignId} system={system} className="font-mono-num shrink-0 rounded-lg border border-white/[0.08] bg-black/45 px-2 py-0.5 text-[10px] text-[var(--text-secondary)]" />
                    <button
                      type="button"
                      onClick={() =>
                        void persist({
                          ...state,
                          entries: state.entries.filter((x) => x.id !== entry.id),
                          turnIndex: Math.min(state.turnIndex, Math.max(0, state.entries.length - 2)),
                        })
                      }
                      aria-label={`Remover ${entry.name}`}
                      className="text-[var(--text-muted)] hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                    {isStoryteller && entry.npcId && <EnemyInitiativeBadge key={campaignId+entry.npcId} campaign={campaignId} npc={entry.npcId} name={entry.name}/>}
                  <div className="flex flex-wrap gap-1">
                    {quickConditions.map((cond) => {
                      const has = entry.conditions.includes(cond);
                      return (
                        <button
                          key={cond}
                          type="button"
                          onClick={() => toggleCondition(entry.id, cond)}
                          className={cn(
                            "rounded-full border px-2 py-0.5 text-[10px] font-medium transition",
                            has
                              ? "border-amber-500/70 bg-amber-950/60 text-amber-200"
                              : "border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                          )}
                        >
                          {cond}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </RpgPanel>
  );
}
