"use client";

import { Arsenal, InventoryArsenal } from "@/components/compendium/Arsenal";
import "./ordem-sheet.css";

import { applySheetFields, changedSheetFields } from "@/lib/systems/sheetPatch";

import {
  AlertTriangle,
  ArrowLeft,
  Backpack,
  BookMarked,
  BookOpen,
  Dices,
  Flame,
  Lock,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Zap,
} from "lucide-react";
import { CollectibleArcanaCard } from "@/components/rpg/CollectibleArcanaCard";
import { ritualPeOptions } from "@/lib/systems/ordem";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  OrdemCompendiumDrawer,
  type OrdemCompendiumTab,
} from "@/components/character/OrdemCompendiumDrawer";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { OrdemAttributeSigil } from "@/components/character/OrdemAttributeSigil";
import {
  OrdemDirectRollToast,
  OrdemModifierPopover,
  type OrdemDirectRollResult,
} from "@/components/character/OrdemQuickRoll";
import { PowerAccordionRow } from "@/components/character/shared/PowerAccordionRow";
import { SheetCockpitLayout } from "@/components/character/shared/SheetCockpitLayout";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCampaign } from "@/components/providers/CampaignProvider";
import {
  OrdemElementSymbol,
  getOrdemElementTone,
} from "@/components/rpg/OrdemElementSymbol";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useToast } from "@/components/ui/ToastProvider";
import { OrdemBar } from "./shared/OrdemBar";
import { TrackerSymbol } from "@/components/ui/TrackerSymbol";
import { clearActiveCharacter, setActiveCharacter } from "@/lib/dice/activeCharacter";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { rollOrdemCheck } from "@/lib/dice/engine";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { logDiceRoll, logSecretDiceRoll } from "@/lib/firebase/dice";
import { useCharacterAutoSave } from "./useCharacterAutoSave";
import { subscribeCampaignMembers } from "@/lib/firebase/campaigns";
import {
  adjustOrdemResource,
  deleteCharacter,
  subscribeCharacter,
  updateCharacter,
} from "@/lib/firebase/characters";
import {
  ORDEM_ATTRIBUTES,
  ORDEM_CLASSES,
  ORDEM_ELEMENTS,
  ORDEM_ITEM_CATEGORIES,
  ORDEM_ORIGENS,
  ORDEM_PATENTES,
  ORDEM_SKILL_ATTRIBUTE,
  ORDEM_TRAINED_ONLY_SKILLS,
  getOrdemCategoryLimits,
  getOrdemExposureSteps,
  ORDEM_SKILLS,
  ORDEM_TRILHAS_BY_CLASS,
  calcOrdemMaxLoad,
  calcOrdemPdMax,
  calcParanormalCost,
  changeOrdemAttribute,
  changeOrdemNex,
  calcOrdemUsedLoad,
  normalizeOrdemData,
  type OrdemClass,
  type OrdemElement,
  type OrdemInventoryItem,
  type OrdemItemCategory,
  type OrdemSystemData,
  type OrdemTrainingBonus,
} from "@/lib/systems/ordem";
import { getOrdemRitualSymbolSrc, ORDEM_ELEMENT_SYMBOLS } from "@/lib/systems/ordemAssets";
import { cn, safeUuid } from "@/lib/utils";
import type { CampaignMember, CharacterData } from "@/lib/v5/types";

type OrdemCenterTab = "rituals" | "abilities" | "inventory" | "secrets";

function makeId(): string {
  return safeUuid();
}

function parsePeCostNumber(raw: string): number {
  const m = raw.match(/\d+/);
  return m ? Math.max(0, Number(m[0])) : 0;
}

export function OrdemCharacterSheet({ characterId }: { characterId: string }) {
  const { campaign, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const router = useRouter();
  const { pushToast } = useToast();

  const [character, setCharacter] = useState<CharacterData | null>(null);
  const [members, setMembers] = useState<CampaignMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
  const [isEditMode, setIsEditMode] = useState(false);
  const [centerTab, setCenterTab] = useState<OrdemCenterTab>("rituals");
  const [paperMode, setPaperMode] = useState<"slate" | "manila">("slate");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("chronicle:ordem-paper-mode");
      if (saved === "manila" || saved === "slate") setPaperMode(saved);
    } catch {
      // ignore storage errors
    }
  }, []);

  const togglePaperMode = useCallback(() => {
    setPaperMode((prev) => {
      const next = prev === "slate" ? "manila" : "slate";
      try {
        window.localStorage.setItem("chronicle:ordem-paper-mode", next);
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);
  const [skillFilter, setSkillFilter] = useState<"all" | "trained">("all");
  const [skillSearch, setSkillSearch] = useState("");
  const [ritualElementFilter, setRitualElementFilter] = useState<OrdemElement | "Todos">("Todos");
  const [ritualSearch, setRitualSearch] = useState("");
  const [directRollMode, setDirectRollMode] = useState(true);
  const [directRollToast, setDirectRollToast] = useState<OrdemDirectRollResult | null>(null);
  const [modifierTarget, setModifierTarget] = useState<{
    label: string;
    subtitle: string;
    attrVal: number;
    bonus: number;
  } | null>(null);
  const [compendiumOpen, setCompendiumOpen] = useState(false);
  const [compendiumTab, setCompendiumTab] = useState<OrdemCompendiumTab>("rituals");
  const [flash, setFlash] = useState<"none" | "damage" | "xp">("none");
  const [castingRitualId, setCastingRitualId] = useState<string | null>(null);
  const [ritualVersionById, setRitualVersionById] = useState<Record<string, string>>({});
  const [paranormalCostPrompt, setParanormalCostPrompt] = useState<{
    ritualName: string;
    peSpent: number;
    dt: number;
    sanLossOnFail: number;
    permanentLossMargin: number;
  } | null>(null);

  const prevRef = useRef<CharacterData | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRef = useRef<Partial<CharacterData>>({});
  const flushRef = useRef<(() => void) | null>(null);
  const pendingSystemRef = useRef<Record<string, unknown>>({});

  useEffect(() => {
    setLoading(true);
    const unsub = subscribeCharacter(
      campaign.id,
      characterId,
      (incoming) => {
        setLoading(false);
        if (!incoming) {
          setCharacter(null);
          return;
        }
        const prev = prevRef.current;
        if (prev) {
          const prevOrd = normalizeOrdemData(prev.systemData);
          const nextOrd = normalizeOrdemData(incoming.systemData);
          if (
            nextOrd.pvCurrent < prevOrd.pvCurrent ||
            nextOrd.sanCurrent < prevOrd.sanCurrent
          ) {
            setFlash("damage");
            setTimeout(() => setFlash("none"), 950);
          } else if (incoming.xpCurrent > prev.xpCurrent) {
            setFlash("xp");
            setTimeout(() => setFlash("none"), 1150);
            pushToast({
              title: `+${incoming.xpCurrent - prev.xpCurrent} XP recebido!`,
              variant: "xp",
            });
          }
        }
        prevRef.current = incoming;
        setCharacter({
          ...incoming, ...pendingRef.current,
          systemData: applySheetFields(incoming.systemData ?? {}, pendingSystemRef.current),
        });
      },
      (err) => {
        setLoading(false);
        pushToast({
          title: "Erro ao carregar ficha",
          description: formatFirebaseError(err),
          variant: "error",
        });
      }
    );
    const unsubMembers = isStoryteller
      ? subscribeCampaignMembers(campaign.id, setMembers)
      : () => {};

    return () => {
      unsub();
      unsubMembers();
      if (timerRef.current) clearTimeout(timerRef.current);
      flushRef.current?.();
    };
  }, [campaign.id, characterId, isStoryteller, pushToast]);

  const canEdit = Boolean(
    character && (isStoryteller || (user && character.userId === user.uid))
  );

  useEffect(() => {
    if (!character) return;
    const ordemSnap = normalizeOrdemData(character.systemData);
    setActiveCharacter({
      id: character.id,
      campaignId: campaign.id,
      name: character.name,
      system: "ordem_paranormal",
      ordemPeCurrent: ordemSnap.peCurrent,
    });
  }, [character, campaign.id]);

  useEffect(() => {
    return () => {
      clearActiveCharacter(characterId);
    };
  }, [characterId]);

  const queuePatch = useCallback(
    (restPatch: Partial<CharacterData>, immediate = false, fields: Record<string, unknown> = {}) => {
      if (!character || !canEdit) return;
      Object.assign(pendingSystemRef.current, fields);
      setCharacter((prev) => prev && ({
        ...prev,
        ...restPatch,
        systemData: applySheetFields(prev.systemData ?? {}, fields),
      }));
      pendingRef.current = { ...pendingRef.current, ...restPatch };
      setSaveState("saving");
      if (timerRef.current) clearTimeout(timerRef.current);

      const flush = async () => {
        flushRef.current = null;
        const toSave = {
          ...pendingRef.current,
          ...(Object.keys(pendingSystemRef.current).length > 0
            ? { systemDataPatch: { ...pendingSystemRef.current } }
            : {}),
        };
        pendingRef.current = {};
        pendingSystemRef.current = {};
        try {
          await updateCharacter(campaign.id, character.id, toSave);
          setSaveState("saved");
          setTimeout(() => setSaveState("idle"), 1500);
        } catch (err) {
          setSaveState("idle");
          pushToast({
            title: "Erro ao salvar",
            description: formatFirebaseError(err),
            variant: "error",
          });
        }
      };

      flushRef.current = flush;
      if (immediate) void flush();
      else timerRef.current = setTimeout(() => void flush(), 550);
    },
    [campaign.id, canEdit, character, pushToast]
  );

  const filteredSkills = useMemo(() => {
    const currentOrd = character ? normalizeOrdemData(character.systemData) : null;
    const q = skillSearch.trim().toLowerCase();
    return ORDEM_SKILLS.filter((skill) => {
      const bonus = currentOrd?.skills[skill] ?? 0;
      if (skillFilter === "trained" && bonus <= 0) return false;
      if (q && !skill.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [character, skillFilter, skillSearch]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1600px] space-y-4 px-4 py-6 sm:px-6">
        <div className="h-12 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]" />
        <div className="grid gap-4 lg:grid-cols-[310px_minmax(0,1fr)_310px]">
          <div className="h-96 animate-pulse rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)]" />
          <div className="h-96 animate-pulse rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)]" />
          <div className="h-96 animate-pulse rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)]" />
        </div>
      </div>
    );
  }

  if (!character) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <p className="font-display text-xl text-zinc-200">Ficha não encontrada</p>
        <Link
          href={`/c/${campaign.id}/characters`}
          className="mt-3 inline-flex items-center gap-2 text-sm text-[#d4af37]"
        >
          <ArrowLeft className="h-4 w-4" /> Voltar
        </Link>
      </div>
    );
  }

  const currentCharacter = { ...character, ...pendingRef.current } as CharacterData;
  const ordem = normalizeOrdemData(currentCharacter.systemData);
  const updateOrdem = (patch: Partial<OrdemSystemData>, immediate = false) => {
    queuePatch({}, immediate, changedSheetFields(ordem, patch));
  };



  const ordemItems: OrdemInventoryItem[] =
    ordem.ordemInventory.length > 0
      ? ordem.ordemInventory
      : (character.inventory ?? []).map((item) => ({
          id: item.id,
          name: item.name,
          prestigeCategory: "0" as OrdemItemCategory,
          spaces: 1,
          quantity: item.quantity ?? 1,
          notes: item.notes ?? "",
        }));

  const maxLoad = calcOrdemMaxLoad(ordem.attributes.for, ordem.maxLoadOverride);
  const usedLoad = calcOrdemUsedLoad(ordemItems);
  const overloaded = usedLoad > maxLoad;
  const classTrilhas = ORDEM_TRILHAS_BY_CLASS[ordem.classe] ?? [];

  const categoryCounts = ordemItems.reduce<Record<OrdemItemCategory, number>>(
    (acc, item) => {
      acc[item.prestigeCategory] = (acc[item.prestigeCategory] ?? 0) + item.quantity;
      return acc;
    },
    { "0": 0, I: 0, II: 0, III: 0, IV: 0 }
  );

  const pePerTurn = ordem.classe === "Sobrevivente" ? (ordem.survivorStage ?? 1) : getOrdemExposureSteps(ordem.nex);
  const usePd = Boolean(ordem.optionalRules?.determinationPoints);
  const pdMax = ordem.pdMax ?? calcOrdemPdMax(ordem.classe, ordem.nex, ordem.attributes.pre, ordem.survivorStage ?? 1);
  const pdCurrent = ordem.pdCurrent ?? pdMax;
  const categoryLimits = getOrdemCategoryLimits(ordem.patente);
  const isDying = ordem.pvCurrent <= 0;
  const isBloodied = !isDying && ordem.pvCurrent <= Math.floor(ordem.pvMax / 2);
  const isMaddening = usePd ? pdCurrent <= 0 : ordem.sanCurrent <= 0;
  const isDisturbed = !isMaddening && (usePd ? pdCurrent <= Math.floor(pdMax / 2) : ordem.sanCurrent <= Math.floor(ordem.sanMax / 2));

  const handleAdjustResource = (field: "pv" | "san" | "pe" | "pd" | "nex", delta: number) => {
    if (!canEdit) return;
    void adjustOrdemResource(campaign.id, character.id, field, delta).catch(err => pushToast({
      title: "Erro ao atualizar recurso", description: formatFirebaseError(err), variant: "error",
    }));
  };

  const executeDirectOrdemRoll = (opts: {
    label: string;
    subtitle: string;
    attrVal: number;
    bonus: number;
    extraDice?: number;
    extraBonus?: number;
    secret?: boolean;
  }) => {
    const extraDice = opts.extraDice ?? 0;
    const extraBonus = opts.extraBonus ?? 0;
    const secret = Boolean(opts.secret && isStoryteller);
    const res = rollOrdemCheck(opts.attrVal, opts.bonus + extraBonus, Math.random, 20, extraDice);
    setDirectRollToast({
      id: makeId(),
      label: opts.label,
      subtitle: opts.subtitle,
      attrVal: opts.attrVal,
      bonus: opts.bonus,
      extraDice,
      extraBonus,
      secret,
      res,
    });

    if (!user) return;
    const payload = {
      rollerUid: user.uid,
      rollerName: character.name,
      system: "ordem_paranormal" as const,
      rollType: "ordem_check",
      label: `${opts.label} (${opts.subtitle})`,
      summary: res.summary,
      details: {
        dice: res.dice,
        chosen: res.chosen,
        bonus: res.bonus,
        total: res.total,
      },
      outcome: res.outcome,
    };
    const fn = secret ? logSecretDiceRoll : logDiceRoll;
    void fn(campaign.id, payload).catch((err) =>
      pushToast({
        title: "Erro ao registrar rolagem",
        description: formatFirebaseError(err),
        variant: "error",
      })
    );
  };

  const handleDelete = async () => {
    if (!canEdit || window.prompt(`Digite o nome da ficha para excluir “${character.name}”.`) !== character.name) return;
    try {
      await deleteCharacter(campaign.id, character.id);
      pushToast({ title: "Ficha excluída", variant: "info" });
      router.replace(`/c/${campaign.id}/characters`);
    } catch (err) {
      pushToast({
        title: "Erro ao excluir ficha",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  const saveStatusText =
    saveState === "saving"
      ? "Salvando..."
      : saveState === "saved"
        ? "Salvo"
        : "Sincronizado";

  const leftColumn = (
    <div
      className={cn(
        "ordem-dossier-surface ordem-dossier-panel space-y-3 border border-[var(--border)] bg-[var(--bg-surface)]/90 p-3.5 shadow-xl",
        flash === "damage" && "animate-damage-flash",
        flash === "xp" && "animate-xp-glow"
      )}
    >
      <div className="ordem-folder-tab -mx-3.5 -mt-3.5 mb-1">
        <span>ORDO REALITAS // AGENTE</span>
        <span>{ordem.patente}</span>
      </div>

      {/* Identidade */}
      <div className="flex items-start gap-3 pt-1">
        {character.avatarUrl ? (
          <div className="ordem-photo-pin h-18 w-18 shrink-0 overflow-visible bg-[var(--bg-base)]">
            <span className="ordem-brass-clip" aria-hidden="true" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={character.avatarUrl}
              alt={character.name}
              className="h-full w-full rounded-[2px] object-cover"
            />
          </div>
        ) : (
          <div className="ordem-photo-pin flex h-18 w-18 shrink-0 flex-col items-center justify-center bg-gradient-to-br from-[#23201b] to-[#111114]">
            <span className="ordem-brass-clip" aria-hidden="true" />
            <span className="font-display text-3xl font-bold text-[var(--accent)]">
              {character.name.slice(0, 1).toUpperCase()}
            </span>
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-1">
          {isEditMode && canEdit ? (
            <input
              type="text"
              value={character.name}
              onChange={(e) => queuePatch({ name: e.target.value })}
              className="font-display w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-base font-bold text-[var(--text-primary)]"
            />
          ) : (
            <h1 className="font-display truncate text-lg font-bold text-[var(--text-primary)]">
              {character.name}
            </h1>
          )}

          <p className="truncate text-xs font-semibold text-[#d4af37]">
            {ordem.classe}
            {ordem.trilha ? ` · ${ordem.trilha}` : ""}
          </p>
          <p className="ordem-typewriter truncate text-[10.5px] text-[#b8b0a2]">
            {ordem.origem || "Origem não definida"} · {ordem.patente}
          </p>
          {character.playerName ? (
            <p className="ordem-signature truncate text-sm leading-none text-[var(--accent-muted)]">
              {character.playerName}
            </p>
          ) : null}
        </div>
      </div>

      {/* Barra Unificada de 4 Métricas */}
      <div className="grid grid-cols-4 divide-x divide-[var(--border)] rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/75 py-1.5 text-center">
        <div className="px-1">
          <span className="block text-[9px] font-semibold tracking-wider text-[#b8b0a2] uppercase">
            {ordem.classe === "Sobrevivente" ? "ESTÁGIO" : "NEX"}
          </span>
          <strong className="font-mono-num text-xs font-bold text-[#e6dfd3]">
            {ordem.classe === "Sobrevivente" ? `${ordem.survivorStage ?? 1}` : `${ordem.nex}%`}
          </strong>
        </div>
        <div className="px-1">
          <span className="block text-[9px] font-semibold tracking-wider text-[#b8b0a2] uppercase">
            DEF
          </span>
          <strong className="font-mono-num text-xs font-bold text-[#e6dfd3]">{ordem.defense}</strong>
        </div>
        <div className="px-1">
          <span className="block text-[9px] font-semibold tracking-wider text-[#b8b0a2] uppercase">
            DESL
          </span>
          <strong className="font-mono-num text-xs font-bold text-[#e6dfd3]">
            {ordem.movement || "9m"}
          </strong>
        </div>
        <div className="px-1">
          <span className="block text-[9px] font-semibold tracking-wider text-[#b8b0a2] uppercase">
            {usePd ? "PD/T" : "PE/T"}
          </span>
          <strong className="font-mono-num text-xs font-bold text-[#d4af37]">{pePerTurn}</strong>
        </div>
      </div>

      {isEditMode && canEdit ? (
        <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/65 p-2.5">
          <ImageUpload
            label=""
            value={character.avatarUrl}
            onChange={(nextUrl) => queuePatch({ avatarUrl: nextUrl }, true)}
            placeholder="URL do retrato..."
            aspect={1}
          />
          <div className="grid grid-cols-2 gap-2 text-xs">
            <label className="space-y-0.5">
              <span className="text-[10px] text-[var(--text-muted)] uppercase">Jogador</span>
              <input
                type="text"
                value={character.playerName}
                onChange={(e) => queuePatch({ playerName: e.target.value })}
                className="w-full rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-xs"
              />
            </label>
            <div className="col-span-2 space-y-1">
              <span className="text-[10px] text-[var(--text-muted)] uppercase">Patente</span>
              <div className="flex flex-wrap gap-1">
                {ORDEM_PATENTES.map((pat) => (
                  <button
                    key={pat}
                    type="button"
                    onClick={() => updateOrdem({ patente: pat }, true)}
                    className={cn(
                      "rounded border px-2 py-1 text-[10px] font-semibold transition",
                      ordem.patente === pat
                        ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                        : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-muted)]"
                    )}
                  >
                    {pat}
                  </button>
                ))}
              </div>
            </div>
            <div className="col-span-2 space-y-1">
              <span className="text-[10px] text-[var(--text-muted)] uppercase">Classe</span>
              <div className="grid grid-cols-2 gap-1">
                {ORDEM_CLASSES.map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => updateOrdem({ classe: cls }, true)}
                    className={cn(
                      "rounded border px-2 py-1 text-[10px] font-semibold transition",
                      ordem.classe === cls
                        ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                        : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-muted)]"
                    )}
                  >
                    {cls}
                  </button>
                ))}
              </div>
            </div>
            {ordem.classe === "Sobrevivente" ? (
              <div className="col-span-2 space-y-1">
                <span className="text-[10px] text-[var(--text-muted)] uppercase">Estágio Sobrevivente</span>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => updateOrdem({ survivorStage: st }, true)}
                      className={cn(
                        "flex-1 rounded border py-1 text-[11px] font-bold",
                        (ordem.survivorStage ?? 1) === st
                          ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                          : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-muted)]"
                      )}
                    >
                      Est. {st}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
            <label className="space-y-0.5">
              <span className="text-[10px] text-[var(--text-muted)] uppercase">Trilha</span>
              <input
                type="text"
                list="ordem-trilhas-list"
                value={ordem.trilha}
                onChange={(e) => updateOrdem({ trilha: e.target.value })}
                className="w-full rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-xs"
              />
              <datalist id="ordem-trilhas-list">
                {classTrilhas.map((t) => (
                  <option key={t} value={t} />
                ))}
              </datalist>
            </label>
            <label className="col-span-2 space-y-0.5">
              <span className="text-[10px] text-[var(--text-muted)] uppercase">Origem</span>
              <input
                type="text"
                list="ordem-origens-list"
                value={ordem.origem}
                onChange={(e) => updateOrdem({ origem: e.target.value })}
                className="w-full rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-xs"
              />
              <datalist id="ordem-origens-list">
                {ORDEM_ORIGENS.map((o) => (
                  <option key={o} value={o} />
                ))}
              </datalist>
            </label>
            <label className="space-y-0.5">
              <span className="text-[10px] text-[var(--text-muted)] uppercase">NEX %</span>
              <input
                type="number"
                min={0}
                max={99}
                value={ordem.nex}
                onChange={(e) =>
                  updateOrdem(changeOrdemNex(ordem, Number(e.target.value) || 0))
                }
                className="font-mono-num w-full rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-xs font-bold text-[#d4af37]"
              />
            </label>
            <label className="space-y-0.5">
              <span className="text-[10px] text-[var(--text-muted)] uppercase">Defesa</span>
              <input
                type="number"
                min={0}
                value={ordem.defense}
                onChange={(e) =>
                  updateOrdem({ defense: Math.max(0, Number(e.target.value) || 0) })
                }
                className="font-mono-num w-full rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-xs"
              />
            </label>
            <label className="space-y-0.5">
              <span className="text-[10px] text-[var(--text-muted)] uppercase">Desloc.</span>
              <input
                type="text"
                value={ordem.movement}
                onChange={(e) => updateOrdem({ movement: e.target.value })}
                className="font-mono-num w-full rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-xs"
              />
            </label>
            <label className="space-y-0.5">
              <span className="text-[10px] text-[var(--text-muted)] uppercase">XP</span>
              <input
                type="number"
                min={0}
                value={character.xpCurrent}
                onChange={(e) =>
                  queuePatch({ xpCurrent: Math.max(0, Number(e.target.value) || 0) })
                }
                className="font-mono-num w-full rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-xs text-amber-300"
              />
            </label>
          </div>

          {isStoryteller && members.length > 0 ? (
            <div className="space-y-1 border-t border-[var(--border)] pt-2 text-[11px] text-[var(--text-muted)]">
              <span>Dono:</span>
              <div className="flex flex-wrap gap-1">
                {members.map((m) => (
                  <button
                    key={m.uid}
                    type="button"
                    onClick={() =>
                      queuePatch(
                        {
                          userId: m.uid,
                          playerName: m.displayName ?? character.playerName,
                        },
                        true
                      )
                    }
                    className={cn(
                      "rounded border px-2 py-0.5 text-[10px] font-medium",
                      character.userId === m.uid
                        ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                        : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-muted)]"
                    )}
                  >
                    {m.displayName} {m.role === "storyteller" ? "(Mestre)" : ""}
                  </button>
                ))}
              </div>
            </div>
          ) : null}

          <button
            type="button"
            onClick={handleDelete}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-red-900/50 bg-red-950/30 py-1.5 text-xs font-medium text-red-300 hover:bg-red-950/60"
          >
            <Trash2 className="h-3.5 w-3.5" /> Excluir Ficha
          </button>
        </div>
      ) : null}

      {/* Carimbos automáticos de condição */}
      {(isDying || isBloodied || isMaddening || isDisturbed || overloaded) ? (
        <div className="flex flex-wrap items-center gap-2 py-0.5">
          {isDying ? (
            <span className="ordem-status-stamp" data-tone="danger">
              Morrendo
            </span>
          ) : isBloodied ? (
            <span className="ordem-status-stamp" data-tone="warn">
              Machucado
            </span>
          ) : null}
          {isMaddening ? (
            <span className="ordem-status-stamp" data-tone="mental">
              Enlouquecendo
            </span>
          ) : isDisturbed ? (
            <span className="ordem-status-stamp" data-tone="mental">
              Perturbado
            </span>
          ) : null}
          {overloaded ? (
            <span className="ordem-status-stamp" data-tone="load">
              Sobrecarga ({usedLoad}/{maxLoad})
            </span>
          ) : null}
        </div>
      ) : null}

      {/* Modo Sobrevivendo ao Horror (PD) + Afinidade Elemental (50%+ NEX) */}
      {canEdit ? (
        <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/55 p-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold tracking-wider text-[#b8b0a2] uppercase">
              Sistema Vital
            </span>
            <div className="inline-flex shrink-0 items-center rounded-lg border border-[var(--border)] bg-[var(--bg-base)] p-0.5 text-[10px] font-bold">
              <button
                type="button"
                onClick={() => {
                  if (!usePd) return;
                  updateOrdem(
                    {
                      optionalRules: { ...(ordem.optionalRules ?? {}), determinationPoints: false },
                    },
                    true
                  );
                }}
                className={cn(
                  "whitespace-nowrap rounded-md px-2 py-0.5 transition",
                  !usePd ? "bg-[var(--accent)]/25 text-[#e6dfd3]" : "text-[#938b7f]"
                )}
              >
                SAN + PE
              </button>
              <button
                type="button"
                onClick={() => {
                  if (usePd) return;
                  updateOrdem(
                    {
                      optionalRules: { ...(ordem.optionalRules ?? {}), determinationPoints: true },
                      pdMax,
                      pdCurrent,
                    },
                    true
                  );
                }}
                className={cn(
                  "whitespace-nowrap rounded-md px-2 py-0.5 transition",
                  usePd ? "bg-[var(--accent)]/25 text-[#e6dfd3]" : "text-[#938b7f]"
                )}
              >
                PD
              </button>
            </div>
          </div>

          {ordem.nex >= 50 ? (
            <div className="space-y-1 border-t border-[var(--border)] pt-2">
              <span className="text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                Afinidade Elemental
              </span>
              <div className="flex flex-wrap gap-1">
                {ORDEM_ELEMENTS.filter((el) => el !== "Nenhum").map((el) => {
                  const active = ordem.affinity === el;
                  const src = ORDEM_ELEMENT_SYMBOLS[el];
                  return (
                    <button
                      key={el}
                      type="button"
                      onClick={() => updateOrdem({ affinity: active ? "" : el }, true)}
                      className={cn(
                        "inline-flex items-center gap-1 rounded border px-2 py-1 text-[10px] font-semibold transition",
                        active
                          ? "border-[var(--accent)] bg-[var(--accent)]/25 text-[var(--text-primary)]"
                          : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-muted)]"
                      )}
                    >
                      <img src={src} alt="" className="h-3.5 w-3.5 object-contain" />
                      {el}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Barras PV / SAN / PE ou PD */}
      <div className="space-y-2.5">
        <OrdemBar
          label="Vida (PV)"
          icon={<TrackerSymbol kind="ordem-pv" className="h-4 w-4" />}
          barClass="bg-[#dc2626]"
          current={ordem.pvCurrent}
          max={ordem.pvMax}
          disabled={!canEdit}
          isEditMode={isEditMode}
          onDelta={(d) => void handleAdjustResource("pv", d)}
          onMaxChange={(m) =>
            updateOrdem(
              { pvMax: Math.max(1, m), pvCurrent: Math.min(ordem.pvCurrent, Math.max(1, m)) },
              true
            )
          }
        />
        {usePd ? (
          <OrdemBar
            label="Determinação (PD)"
            icon={<TrackerSymbol kind="ordem-pe" className="h-4 w-4" />}
            barClass="bg-[#d4af37]"
            current={pdCurrent}
            max={pdMax}
            disabled={!canEdit}
            isEditMode={isEditMode}
            onDelta={(d) => void handleAdjustResource("pd", d)}
            onMaxChange={(m) =>
              updateOrdem(
                { pdMax: Math.max(1, m), pdCurrent: Math.min(pdCurrent, Math.max(1, m)) },
                true
              )
            }
          />
        ) : (
          <>
            <OrdemBar
              label="Sanidade (SAN)"
              icon={<TrackerSymbol kind="ordem-san" className="h-4 w-4" />}
              barClass="bg-[#818cf8]"
              current={ordem.sanCurrent}
              max={ordem.sanMax}
              disabled={!canEdit}
              isEditMode={isEditMode}
              onDelta={(d) => void handleAdjustResource("san", d)}
              onMaxChange={(m) =>
                updateOrdem(
                  { sanMax: Math.max(1, m), sanCurrent: Math.min(ordem.sanCurrent, Math.max(1, m)) },
                  true
                )
              }
            />
            <OrdemBar
              label="Esforço (PE)"
              icon={<TrackerSymbol kind="ordem-pe" className="h-4 w-4" />}
              barClass="bg-[#d4af37]"
              current={ordem.peCurrent}
              max={ordem.peMax}
              disabled={!canEdit}
              isEditMode={isEditMode}
              onDelta={(d) => void handleAdjustResource("pe", d)}
              onMaxChange={(m) =>
                updateOrdem(
                  { peMax: Math.max(1, m), peCurrent: Math.min(ordem.peCurrent, Math.max(1, m)) },
                  true
                )
              }
            />
          </>
        )}
      </div>

      {/* Atributos — Sigilo-Radar da Ordo Realitas */}
      <div className="space-y-1 border-t border-[var(--border)] pt-3">
        <div className="flex items-center justify-between text-[10px] font-semibold tracking-wider text-[#b8b0a2] uppercase">
          <span>Atributos</span>
          <span>Clique para rolar</span>
        </div>
        <OrdemAttributeSigil
          attributes={ordem.attributes}
          affinity={ordem.affinity}
          isEditMode={isEditMode}
          canEdit={canEdit}
          onRollAttribute={(attrKey, label, val, shiftKey) => {
            if (shiftKey || !directRollMode) {
              setModifierTarget({
                label,
                subtitle: attrKey.toUpperCase(),
                attrVal: val,
                bonus: 0,
              });
              return;
            }
            executeDirectOrdemRoll({
              label,
              subtitle: attrKey.toUpperCase(),
              attrVal: val,
              bonus: 0,
            });
          }}
          onChangeAttribute={(attrKey, nextValue) =>
            updateOrdem(changeOrdemAttribute(ordem, attrKey, nextValue), true)
          }
        />
      </div>
    </div>
  );

  const centerColumn = (
    <div className="ordem-dossier-surface ordem-dossier-panel flex flex-col border border-[var(--border)] bg-[var(--bg-surface)]/90 shadow-xl">
      <div className="ordem-folder-tab">
        <span>ARQUIVO // OPERAÇÕES</span>
        <span>{ordem.classe === "Sobrevivente" ? `ESTÁGIO ${ordem.survivorStage ?? 1}` : `NEX ${ordem.nex}%`}</span>
      </div>
      {/* Abas com underline aceso */}
      <div className="no-print sticky top-0 z-20 flex flex-wrap items-center gap-1 border-b border-[var(--border)] bg-[var(--bg-surface)]/95 px-3 pt-2 backdrop-blur-md">
        {(
          [
            { id: "rituals", label: `Rituais (${ordem.rituals.length})`, icon: Flame },
            { id: "abilities", label: `Poderes (${ordem.abilities.length})`, icon: Sparkles },
            { id: "inventory", label: `Inventário (${usedLoad}/${maxLoad})`, icon: Backpack },
            ...(isStoryteller
              ? [{ id: "secrets" as const, label: "Segredos", icon: Lock }]
              : []),
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          const active = centerTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setCenterTab(t.id)}
              className={cn(
                "relative inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 px-3 py-2.5 text-xs font-semibold transition",
                active
                  ? "text-[#e6dfd3] after:absolute after:right-2 after:bottom-0 after:left-2 after:h-0.5 after:rounded-full after:bg-[var(--accent)] after:shadow-[0_0_10px_rgba(197,160,89,0.75)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              )}
            >
              <Icon className={cn("h-3.5 w-3.5", active && "text-[var(--accent)]")} />
              {t.label}
            </button>
          );
        })}
      </div>

      <div className="p-4">
        {centerTab === "rituals" ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
                Rituais Paranormais
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCompendiumTab("rituals");
                    setCompendiumOpen(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--accent)]/45 bg-[var(--accent)]/15 px-2.5 py-1.5 text-xs font-semibold text-[#e6dfd3] hover:bg-[var(--accent)]/25"
                >
                  <BookOpen className="h-3.5 w-3.5 text-[var(--accent)]" /> Compêndio
                </button>
                {canEdit && isEditMode ? (
                  <button
                    type="button"
                    onClick={() =>
                      updateOrdem(
                        {
                          rituals: [
                            ...ordem.rituals,
                            {
                              id: makeId(),
                              name: "Novo Ritual",
                              element: "Conhecimento",
                              circle: 1,
                              costPe: 1,
                              execution: "Padrão",
                              range: "Curto",
                              description: "",
                            },
                          ],
                        },
                        true
                      )
                    }
                    className="btn-accent inline-flex items-center gap-1 rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs font-semibold"
                  >
                    <Plus className="h-3.5 w-3.5" /> Ritual
                  </button>
                ) : null}
              </div>
            </div>

            {ordem.rituals.length > 0 ? (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1">
                  {(["Todos", "Sangue", "Morte", "Conhecimento", "Energia", "Medo"] as const).map((el) => {
                    const count =
                      el === "Todos"
                        ? ordem.rituals.length
                        : ordem.rituals.filter((r) => r.element === el).length;
                    if (el !== "Todos" && count === 0) return null;
                    const active = ritualElementFilter === el;
                    return (
                      <button
                        key={el}
                        type="button"
                        data-active={active ? "true" : "false"}
                        onClick={() => setRitualElementFilter(el)}
                        className={cn(
                          "ordem-tactical-btn inline-flex items-center gap-1 border px-2 py-1 text-[11px] font-semibold",
                          active
                            ? "border-[var(--accent)]"
                            : "border-[var(--border)] bg-[var(--bg-base)]/60 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                        )}
                      >
                        {el !== "Todos" ? <OrdemElementSymbol element={el} size="sm" className="h-3 w-3" /> : null}
                        <span>{el}</span>
                        <span className="font-mono-num opacity-75">({count})</span>
                      </button>
                    );
                  })}
                </div>
                <input
                  type="search"
                  value={ritualSearch}
                  onChange={(e) => setRitualSearch(e.target.value)}
                  placeholder="Filtrar ritual..."
                  className="min-h-8 w-full rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-2.5 py-1 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none sm:w-44"
                />
              </div>
            ) : null}

            {paranormalCostPrompt ? (
              <div className="rounded-xl border border-amber-500/50 bg-amber-950/35 p-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-amber-200">
                      Custo do Paranormal — {paranormalCostPrompt.ritualName}
                    </p>
                    <p className="text-[11px] text-[var(--text-secondary)]">
                      Teste de Ocultismo <strong className="font-mono-num text-amber-300">DT {paranormalCostPrompt.dt}</strong> (20 + {paranormalCostPrompt.peSpent} PE). Falha: perde{" "}
                      <strong className="text-red-300">{paranormalCostPrompt.sanLossOnFail} {usePd ? "PD" : "SAN"}</strong>.{" "}
                      <span className="font-semibold text-red-400">
                        Falha por 5+: -1 {usePd ? "PD" : "SAN"} permanente.
                      </span>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        requestDiceRoll({
                          label: `Custo do Paranormal (DT ${paranormalCostPrompt.dt})`,
                          skillKey: "Ocultismo",
                          characterId,
                          characterName: character.name,
                          ordemAttr: ordem.attributes.int,
                          ordemBonus: ordem.skills["Ocultismo"] ?? 0,
                          autoRoll: true,
                        })
                      }
                      className="rounded bg-amber-600/85 px-2.5 py-1 text-[11px] font-bold text-black hover:bg-amber-500"
                    >
                      Testar Ocultismo
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        void handleAdjustResource(usePd ? "pd" : "san", -paranormalCostPrompt.sanLossOnFail);
                        setParanormalCostPrompt(null);
                      }}
                      className="rounded border border-red-500/50 bg-red-950/60 px-2.5 py-1 text-[11px] font-semibold text-red-200"
                    >
                      Falhou (−{paranormalCostPrompt.sanLossOnFail})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (usePd) {
                          const nextMax = Math.max(1, pdMax - 1);
                          updateOrdem({ pdMax: nextMax, pdCurrent: Math.max(0, Math.min(nextMax, pdCurrent - paranormalCostPrompt.sanLossOnFail)) }, true);
                        } else {
                          const nextMax = Math.max(1, ordem.sanMax - 1);
                          updateOrdem({ sanMax: nextMax, sanCurrent: Math.max(0, Math.min(nextMax, ordem.sanCurrent - paranormalCostPrompt.sanLossOnFail)) }, true);
                        }
                        setParanormalCostPrompt(null);
                      }}
                      className="rounded border border-red-600 bg-red-900/70 px-2.5 py-1 text-[11px] font-bold text-white"
                    >
                      Falha ≥5 (−1 Máx)
                    </button>
                    <button
                      type="button"
                      onClick={() => setParanormalCostPrompt(null)}
                      className="rounded px-2 py-1 text-[11px] text-[var(--text-muted)] hover:text-white"
                    >
                      Passou
                    </button>
                  </div>
                </div>
              </div>
            ) : null}

            {ordem.rituals.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[var(--border)] p-6 text-center text-xs text-[var(--text-muted)]">
                Nenhum ritual aprendido. Use o Compêndio para adicionar rituais.
              </p>
            ) : (
              <div className={isEditMode ? "space-y-2" : "arcana-grid"}>
                {ordem.rituals
                  .filter((r) => ritualElementFilter === "Todos" || r.element === ritualElementFilter)
                  .filter((r) => !ritualSearch.trim() || r.name.toLowerCase().includes(ritualSearch.trim().toLowerCase()))
                  .map((ritual) => {
                  const tone = getOrdemElementTone(ritual.element);
                  const options = ritualPeOptions(ritual.costPe, ritual.description);
                  const selectedVersion = ritualVersionById[ritual.id] ?? options[0]?.name ?? "Normal";
                  const activeOption = options.find((o) => o.name === selectedVersion) ?? options[0] ?? { name: "Normal", cost: ritual.costPe };
                  const ritualSymbolSrc = getOrdemRitualSymbolSrc(ritual.name, ritual.element, "dark");
                  const isFlashing = castingRitualId === ritual.id;
                  const openRitual = (version: string, cost: number, autoRoll = false) => requestDiceRoll({
                    label: `${ritual.name} · ${version}`, characterId, characterName: character.name,
                    ordemAttr: ordem.attributes.pre, ordemBonus: ordem.skills["Ocultismo"] ?? 0,
                    ordemElement: ritual.element, ordemPeCost: cost, autoRoll,
                  });
                  const handleCastRitual = () => {
                    setCastingRitualId(ritual.id);
                    setTimeout(() => setCastingRitualId((prev) => (prev === ritual.id ? null : prev)), 620);
                    if (activeOption.cost > 0) {
                      handleAdjustResource(usePd ? "pd" : "pe", -activeOption.cost);
                    }
                    setParanormalCostPrompt({
                      ritualName: `${ritual.name} (${activeOption.name})`,
                      peSpent: activeOption.cost,
                      ...calcParanormalCost(activeOption.cost),
                    });
                  };
                  return (
                    <PowerAccordionRow
                      key={ritual.id}
                      cardTheme={{system:"ordem", element:ritual.element}}
                      inscription={`${ritual.circle}º círculo · ${ritual.element}`}
                      level={ritual.circle}
                      name={ritual.name}
                      cost={`${activeOption.cost} PE`}
                      dicePool={`${ritual.execution} · ${ritual.range}`}
                      description={ritual.description}
                      icon={
                        ritualSymbolSrc ? (
                          <img
                            src={ritualSymbolSrc}
                            alt=""
                            className={cn("object-contain", isFlashing && "ordem-cast-flash")}
                          />
                        ) : (
                          <OrdemElementSymbol element={ritual.element} size="sm" />
                        )
                      }
                      className={tone ? cn(tone.border, tone.bg) : undefined}
                      canRoll={false}
                      actions={
                        <div className="flex w-full flex-col gap-1.5">
                          <div className="grid grid-cols-3 gap-1">
                            {options.map((option) => (
                              <button
                                type="button"
                                key={option.name}
                                data-active={activeOption.name === option.name ? "true" : "false"}
                                onClick={() =>
                                  setRitualVersionById((prev) => ({ ...prev, [ritual.id]: option.name }))
                                }
                                className={cn(
                                  "ordem-tactical-btn font-mono-num min-w-0 truncate whitespace-nowrap border px-1 py-1 text-[9.5px] font-semibold",
                                  activeOption.name === option.name
                                    ? "border-[var(--accent)]"
                                    : "border-[var(--border)] bg-black/30 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                                )}
                              >
                                {option.name === "Normal" ? "Padrão" : option.name === "Discente" ? "Disc" : "Verd"} {option.cost}
                              </button>
                            ))}
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => openRitual(activeOption.name, activeOption.cost, true)}
                              className="ordem-tactical-btn inline-flex items-center justify-center gap-1 whitespace-nowrap border border-[var(--border)] bg-black/35 px-1.5 py-1.5 text-[10.5px] font-semibold text-[#ece7de] hover:border-[var(--accent)]"
                            >
                              <Dices className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" /> Rolar
                            </button>
                            {canEdit ? (
                              <button
                                type="button"
                                onClick={handleCastRitual}
                                className="ordem-tactical-btn inline-flex items-center justify-center gap-1 whitespace-nowrap border border-[var(--accent)]/60 bg-[var(--accent)]/20 px-1.5 py-1.5 text-[10.5px] font-bold text-[#e6dfd3] hover:bg-[var(--accent)]/35"
                              >
                                <Sparkles className="h-3 w-3 shrink-0 text-[var(--accent)]" /> Conjurar {activeOption.cost}
                              </button>
                            ) : <span />}
                          </div>
                        </div>
                      }
                      isEditMode={canEdit && isEditMode}
                      onRemove={() =>
                        updateOrdem(
                          { rituals: ordem.rituals.filter((r) => r.id !== ritual.id) },
                          true
                        )
                      }
                      editForm={
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="text"
                              value={ritual.name}
                              onChange={(e) =>
                                updateOrdem({
                                  rituals: ordem.rituals.map((r) =>
                                    r.id === ritual.id ? { ...r, name: e.target.value } : r
                                  ),
                                })
                              }
                              className="min-w-[140px] flex-1 rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-xs font-semibold"
                            />
                            <div className="flex flex-wrap gap-1">
                              {ORDEM_ELEMENTS.map((el) => (
                                <button
                                  key={el}
                                  type="button"
                                  onClick={() =>
                                    updateOrdem(
                                      {
                                        rituals: ordem.rituals.map((r) =>
                                          r.id === ritual.id ? { ...r, element: el } : r
                                        ),
                                      },
                                      true
                                    )
                                  }
                                  className={cn(
                                    "rounded border px-1.5 py-0.5 text-[10px] font-semibold",
                                    ritual.element === el
                                      ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                                      : "border-[var(--border)] text-[var(--text-muted)]"
                                  )}
                                >
                                  {el}
                                </button>
                              ))}
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-[11px] sm:grid-cols-4">
                            <label className="space-y-0.5 text-[var(--text-muted)]">
                              <span>Círculo</span>
                              <input
                                type="number"
                                min={1}
                                max={4}
                                value={ritual.circle}
                                onChange={(e) =>
                                  updateOrdem(
                                    {
                                      rituals: ordem.rituals.map((r) =>
                                        r.id === ritual.id
                                          ? {
                                              ...r,
                                              circle: Math.max(
                                                1,
                                                Math.min(4, Number(e.target.value) || 1)
                                              ),
                                            }
                                          : r
                                      ),
                                    },
                                    true
                                  )
                                }
                                className="font-mono-num w-full rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-xs"
                              />
                            </label>
                            <label className="space-y-0.5 text-[var(--text-muted)]">
                              <span>Custo PE</span>
                              <input
                                type="number"
                                min={0}
                                max={30}
                                value={ritual.costPe}
                                onChange={(e) =>
                                  updateOrdem(
                                    {
                                      rituals: ordem.rituals.map((r) =>
                                        r.id === ritual.id
                                          ? {
                                              ...r,
                                              costPe: Math.max(0, Number(e.target.value) || 0),
                                            }
                                          : r
                                      ),
                                    },
                                    true
                                  )
                                }
                                className="font-mono-num w-full rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-xs text-amber-300"
                              />
                            </label>
                            <label className="space-y-0.5 text-[var(--text-muted)]">
                              <span>Execução</span>
                              <input
                                type="text"
                                value={ritual.execution}
                                onChange={(e) =>
                                  updateOrdem({
                                    rituals: ordem.rituals.map((r) =>
                                      r.id === ritual.id
                                        ? { ...r, execution: e.target.value }
                                        : r
                                    ),
                                  })
                                }
                                className="w-full rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-xs"
                              />
                            </label>
                            <label className="space-y-0.5 text-[var(--text-muted)]">
                              <span>Alcance</span>
                              <input
                                type="text"
                                value={ritual.range}
                                onChange={(e) =>
                                  updateOrdem({
                                    rituals: ordem.rituals.map((r) =>
                                      r.id === ritual.id ? { ...r, range: e.target.value } : r
                                    ),
                                  })
                                }
                                className="w-full rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-xs"
                              />
                            </label>
                          </div>
                          <textarea
                            rows={2}
                            value={ritual.description}
                            onChange={(e) =>
                              updateOrdem({
                                rituals: ordem.rituals.map((r) =>
                                  r.id === ritual.id
                                    ? { ...r, description: e.target.value }
                                    : r
                                ),
                              })
                            }
                            placeholder="Descrição e aprimoramentos..."
                            className="w-full rounded border border-[var(--border)] bg-[var(--bg-base)] p-2 text-xs"
                          />
                        </div>
                      }
                    />
                  );
                })}
              </div>
            )}
          </div>
        ) : null}

        {centerTab === "abilities" ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
                Poderes Paranormais & Habilidades
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCompendiumTab("abilities");
                    setCompendiumOpen(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-950/40 px-2.5 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-900/50"
                >
                  <BookOpen className="h-3.5 w-3.5" /> Compêndio
                </button>
                {canEdit && isEditMode ? (
                  <button
                    type="button"
                    onClick={() =>
                      updateOrdem(
                        {
                          abilities: [
                            ...ordem.abilities,
                            {
                              id: makeId(),
                              name: "Nova Habilidade",
                              kind: "habilidade",
                              element: "Nenhum",
                              costPe: "2 PE",
                              description: "",
                            },
                          ],
                        },
                        true
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-amber-700 px-2.5 py-1.5 text-xs font-semibold text-white"
                  >
                    <Plus className="h-3.5 w-3.5" /> Habilidade
                  </button>
                ) : null}
              </div>
            </div>

            {ordem.abilities.length === 0 ? (
              <p className="rounded-xl border border-dashed border-[var(--border)] p-6 text-center text-xs text-[var(--text-muted)]">
                Nenhuma habilidade ou poder adicionado.
              </p>
            ) : (
              <div className={isEditMode ? "space-y-2" : "arcana-grid"}>
                {ordem.abilities.map((ab) => {
                  const tone = getOrdemElementTone(ab.element);
                  const peCost = parsePeCostNumber(ab.costPe);
                  const hasElement = Boolean(ab.element && ab.element !== "Nenhum");
                  return (
                    <PowerAccordionRow
                      key={ab.id}
                      cardTheme={{system:"ordem", element:ab.element}}
                      inscription={hasElement ? ab.element : "Habilidade"}
                      name={ab.name}
                      cost={ab.costPe}
                      description={ab.description}
                      icon={
                        hasElement ? (
                          <OrdemElementSymbol element={ab.element} size="sm" />
                        ) : undefined
                      }
                      className={tone ? cn(tone.border, tone.bg) : undefined}
                      canRoll={hasElement || peCost > 0}
                      onRoll={() =>
                        requestDiceRoll({
                          label: ab.name,
                          characterId,
                          characterName: character.name,
                          ordemAttr: ordem.attributes.pre,
                          ordemBonus: 0,
                          ordemElement: ab.element,
                          ordemPeCost: peCost,
                          autoRoll: true,
                        })
                      }
                      isEditMode={canEdit && isEditMode}
                      onRemove={() =>
                        updateOrdem(
                          { abilities: ordem.abilities.filter((a) => a.id !== ab.id) },
                          true
                        )
                      }
                      editForm={
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="text"
                              value={ab.name}
                              onChange={(e) =>
                                updateOrdem({
                                  abilities: ordem.abilities.map((a) =>
                                    a.id === ab.id ? { ...a, name: e.target.value } : a
                                  ),
                                })
                              }
                              className="min-w-[130px] flex-1 rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-xs font-semibold"
                            />
                            <div className="flex flex-wrap gap-1">
                              {ORDEM_ELEMENTS.map((el) => {
                                const currentEl = ab.element ?? "Nenhum";
                                return (
                                  <button
                                    key={el}
                                    type="button"
                                    onClick={() =>
                                      updateOrdem(
                                        {
                                          abilities: ordem.abilities.map((a) =>
                                            a.id === ab.id
                                              ? {
                                                  ...a,
                                                  element: el,
                                                  kind: el === "Nenhum" ? "habilidade" : "poder",
                                                }
                                              : a
                                          ),
                                        },
                                        true
                                      )
                                    }
                                    className={cn(
                                      "rounded border px-1.5 py-0.5 text-[10px] font-semibold",
                                      currentEl === el
                                        ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                                        : "border-[var(--border)] text-[var(--text-muted)]"
                                    )}
                                  >
                                    {el === "Nenhum" ? "Habilidade" : el}
                                  </button>
                                );
                              })}
                            </div>
                            <input
                              type="text"
                              value={ab.costPe}
                              onChange={(e) =>
                                updateOrdem({
                                  abilities: ordem.abilities.map((a) =>
                                    a.id === ab.id ? { ...a, costPe: e.target.value } : a
                                  ),
                                })
                              }
                              className="w-20 rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-xs text-amber-300"
                            />
                          </div>
                          <textarea
                            rows={2}
                            value={ab.description}
                            onChange={(e) =>
                              updateOrdem({
                                abilities: ordem.abilities.map((a) =>
                                  a.id === ab.id ? { ...a, description: e.target.value } : a
                                ),
                              })
                            }
                            placeholder="Efeito da habilidade ou poder..."
                            className="w-full rounded border border-[var(--border)] bg-[var(--bg-base)] p-2 text-xs"
                          />
                        </div>
                      }
                    />
                  );
                })}
              </div>
            )}
          </div>
        ) : null}

        {centerTab === "inventory" ? (
          <div className="space-y-4">
            <InventoryArsenal characterId={characterId} canEdit={canEdit}/>
            <div className="space-y-2.5 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/60 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                    Carga & Categorias de Prestígio
                  </h3>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    Carga:{" "}
                    <strong className={overloaded ? "text-red-400" : "text-[#d4af37]"}>
                      {usedLoad} / {maxLoad} espaços
                    </strong>
                    {overloaded ? (
                      <span className="ml-2 inline-flex items-center gap-1 text-red-400">
                        <AlertTriangle className="h-3 w-3" /> Sobrecarga!
                      </span>
                    ) : null}
                  </p>
                </div>

                {canEdit && isEditMode ? (
                  <button
                    type="button"
                    onClick={() =>
                      updateOrdem(
                        {
                          ordemInventory: [
                            ...ordemItems,
                            {
                              id: makeId(),
                              name: "Novo Item",
                              prestigeCategory: "0",
                              spaces: 1,
                              quantity: 1,
                              notes: "",
                            },
                          ],
                        },
                        true
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[#111114] hover:opacity-90"
                  >
                    <Plus className="h-3.5 w-3.5" /> Adicionar Item
                  </button>
                ) : null}
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-zinc-900">
                <div
                  className={cn(
                    "h-full transition-all",
                    overloaded ? "bg-red-500" : "bg-[var(--accent)]"
                  )}
                  style={{
                    width: `${Math.min(100, (usedLoad / Math.max(1, maxLoad)) * 100)}%`,
                  }}
                />
              </div>

              <div className="flex flex-wrap gap-1.5 text-[10px]">
                {(["I", "II", "III", "IV"] as const).map((cat) => {
                  const limit = categoryLimits[cat];
                  const over = categoryCounts[cat] > limit;
                  return (
                    <span
                      key={cat}
                      className={cn(
                        "font-mono-num rounded border px-2 py-0.5",
                        over
                          ? "border-red-500/60 bg-red-950/60 font-bold text-red-200"
                          : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                      )}
                    >
                      Cat. {cat}: <strong>{categoryCounts[cat]}/{limit}</strong>
                    </span>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              {ordemItems.length === 0 ? (
                <p className="text-xs text-[var(--text-muted)]">
                  Nenhum equipamento no inventário.
                </p>
              ) : (
                ordemItems.map((item) => item.curseElement && !isEditMode ? (
                  <CollectibleArcanaCard key={item.id} theme={{system:"ordem", element:item.curseElement}}
                    title={item.name} inscription={`Item amaldiçoado · Cat. ${item.prestigeCategory}`}
                    subtitle={item.curseElement === "Nenhum" ? undefined : item.curseElement}
                    cost={`${item.quantity} × ${item.spaces} espaços`}
                    art={item.curseElement === "Nenhum" ? "◇" : <OrdemElementSymbol element={item.curseElement} size="lg"/>}>
                    {item.notes || "Sem anotações."}
                  </CollectibleArcanaCard>
                ) : (
                  <div
                    key={item.id}
                    className="space-y-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-base)]/75 p-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {isEditMode && canEdit ? (
                        <>
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) =>
                              updateOrdem({
                                ordemInventory: ordemItems.map((i) =>
                                  i.id === item.id ? { ...i, name: e.target.value } : i
                                ),
                              })
                            }
                            className="min-w-[140px] flex-1 rounded border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-1 text-xs font-medium"
                          />
                          <div className="flex flex-wrap items-center gap-1">
                            <span className="text-[10px] text-[var(--text-muted)]">Maldição:</span>
                            {(["", ...ORDEM_ELEMENTS] as const).map((el) => (
                              <button
                                key={el || "comum"}
                                type="button"
                                onClick={() =>
                                  updateOrdem(
                                    {
                                      ordemInventory: ordemItems.map((current) =>
                                        current.id === item.id ? { ...current, curseElement: el } : current
                                      ),
                                    },
                                    true
                                  )
                                }
                                className={cn(
                                  "rounded border px-1.5 py-0.5 text-[10px]",
                                  (item.curseElement ?? "") === el
                                    ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                                    : "border-[var(--border)] text-[var(--text-muted)]"
                                )}
                              >
                                {el === "" ? "Comum" : el}
                              </button>
                            ))}
                          </div>
                          <div className="flex flex-wrap items-center gap-1">
                            {ORDEM_ITEM_CATEGORIES.map((cat) => (
                              <button
                                key={cat}
                                type="button"
                                onClick={() =>
                                  updateOrdem(
                                    {
                                      ordemInventory: ordemItems.map((i) =>
                                        i.id === item.id ? { ...i, prestigeCategory: cat } : i
                                      ),
                                    },
                                    true
                                  )
                                }
                                className={cn(
                                  "rounded border px-1.5 py-0.5 text-[10px] font-semibold",
                                  item.prestigeCategory === cat
                                    ? "border-[var(--accent)] bg-[var(--accent)]/20 text-amber-300"
                                    : "border-[var(--border)] text-[var(--text-muted)]"
                                )}
                              >
                                Cat. {cat}
                              </button>
                            ))}
                          </div>
                          <input
                            type="number"
                            min={0}
                            max={20}
                            value={item.spaces}
                            onChange={(e) =>
                              updateOrdem(
                                {
                                  ordemInventory: ordemItems.map((i) =>
                                    i.id === item.id
                                      ? {
                                          ...i,
                                          spaces: Math.max(0, Number(e.target.value) || 0),
                                        }
                                      : i
                                  ),
                                },
                                true
                              )
                            }
                            className="font-mono-num w-11 rounded border border-[var(--border)] bg-[var(--bg-surface)] px-1.5 py-1 text-center text-xs text-[#d4af37]"
                            title="Espaços"
                          />
                          <input
                            type="number"
                            min={1}
                            max={99}
                            value={item.quantity}
                            onChange={(e) =>
                              updateOrdem(
                                {
                                  ordemInventory: ordemItems.map((i) =>
                                    i.id === item.id
                                      ? {
                                          ...i,
                                          quantity: Math.max(1, Number(e.target.value) || 1),
                                        }
                                      : i
                                  ),
                                },
                                true
                              )
                            }
                            className="font-mono-num w-11 rounded border border-[var(--border)] bg-[var(--bg-surface)] px-1.5 py-1 text-center text-xs"
                            title="Quantidade"
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateOrdem(
                                {
                                  ordemInventory: ordemItems.filter((i) => i.id !== item.id),
                                },
                                true
                              )
                            }
                            className="text-zinc-500 hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </>
                      ) : (
                        <>
                          <span className="text-xs font-semibold text-[var(--text-primary)]">
                            {item.name}
                            {item.quantity > 1 ? ` ×${item.quantity}` : ""}
                          </span>
                          <div className="flex items-center gap-1.5 text-[10px]">
                            <span className="rounded border border-amber-500/40 bg-amber-950/40 px-1.5 py-0.5 font-semibold text-amber-200">
                              Cat. {item.prestigeCategory}
                            </span>
                            <span className="font-mono-num rounded border border-[var(--border)] px-1.5 py-0.5 text-[#d4af37]">
                              {item.spaces * item.quantity} esp.
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                    {isEditMode && canEdit ? (
                      <input
                        type="text"
                        value={item.notes}
                        onChange={(e) =>
                          updateOrdem({
                            ordemInventory: ordemItems.map((i) =>
                              i.id === item.id ? { ...i, notes: e.target.value } : i
                            ),
                          })
                        }
                        placeholder="Modificações, dano, alcance..."
                        className="w-full rounded border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-1 text-[11px]"
                      />
                    ) : item.notes ? (
                      <p className="text-[11px] text-[var(--text-muted)]">{item.notes}</p>
                    ) : null}
                  </div>
                ))
              )}
            </div>

            <div className="space-y-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/60 p-3">
              <div className="flex items-center gap-2">
                <BookMarked className="h-4 w-4 text-[var(--text-muted)]" />
                <h4 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                  Diário & Pistas do Agente
                </h4>
              </div>
              <textarea
                rows={4}
                disabled={!canEdit}
                value={character.personalNotes}
                onChange={(e) => queuePatch({ personalNotes: e.target.value })}
                placeholder="Anotações de investigação, contatos da Ordo Realitas..."
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-base)] p-2.5 text-xs text-[var(--text-primary)]"
              />
            </div>
          </div>
        ) : null}

        {centerTab === "secrets" && isStoryteller ? (
          <SecretNotesPanel
            campaignId={campaign.id}
            entityType="character"
            entityId={character.id}
            entityTitle={character.name}
          />
        ) : null}
      </div>
    </div>
  );

  const rightColumn = (
    <div className="ordem-dossier-surface ordem-dossier-panel flex flex-col gap-2.5 border border-[var(--border)] bg-[var(--bg-surface)]/90 p-3.5 shadow-xl lg:h-full lg:min-h-0">
      <div className="ordem-folder-tab -mx-3.5 -mt-3.5 mb-0.5">
        <span>PERÍCIAS // TREINAMENTO</span>
        <span>{ORDEM_SKILLS.length} REGISTROS</span>
      </div>
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
          Perícias ({ORDEM_SKILLS.length})
        </h2>
        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-pressed={directRollMode}
            onClick={() => setDirectRollMode((v) => !v)}
            title="Quando ativo, clicar na perícia ou atributo rola imediatamente (Shift+Clique ou ± abre modificadores)"
            className={cn(
              "inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 text-[10px] font-bold transition",
              directRollMode
                ? "border-[var(--accent)]/60 bg-[var(--accent)]/18 text-[#e6dfd3]"
                : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-muted)]"
            )}
          >
            <Zap className="h-2.5 w-2.5 text-[var(--accent)]" />
            Direto
          </button>
          <div className="flex items-center gap-0.5 rounded-lg border border-[var(--border)] bg-[var(--bg-base)] p-0.5 text-[10px]">
            <button
              type="button"
              onClick={() => setSkillFilter("all")}
              className={cn(
                "rounded px-1.5 py-0.5 font-semibold transition",
                skillFilter === "all"
                  ? "bg-[var(--accent)]/25 text-[#e6dfd3]"
                  : "text-[var(--text-muted)]"
              )}
            >
              Todas
            </button>
            <button
              type="button"
              onClick={() => setSkillFilter("trained")}
              className={cn(
                "rounded px-1.5 py-0.5 font-semibold transition",
                skillFilter === "trained"
                  ? "bg-[var(--accent)]/25 text-[#e6dfd3]"
                  : "text-[var(--text-muted)]"
              )}
            >
              Treinadas
            </button>
          </div>
        </div>
      </div>

      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          type="search"
          value={skillSearch}
          onChange={(e) => setSkillSearch(e.target.value)}
          placeholder="Filtrar perícia..."
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg-base)] py-1.5 pr-2.5 pl-8 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
        />
      </div>

      <div className="min-h-0 flex-1 space-y-1 overflow-y-auto pr-0.5">
        {filteredSkills.map((skill) => {
          const bonus = ordem.skills[skill] ?? 0;
          const attrKey = ORDEM_SKILL_ATTRIBUTE[skill] ?? "int";
          const stripeClass =
            attrKey === "for" || attrKey === "vig"
              ? "bg-rose-500/80"
              : attrKey === "agi"
                ? "bg-emerald-400/75"
                : attrKey === "int"
                  ? "bg-indigo-400/80"
                  : "bg-[#c5a059]";
          return (
            <div
              key={skill}
              className={cn(
                "group flex items-center justify-between gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-base)]/75 px-2 py-1.5 transition",
                bonus === 0 && !isEditMode && "opacity-50 hover:opacity-95"
              )}
            >
              <span aria-hidden="true" className={cn("w-1 shrink-0 self-stretch rounded-full", stripeClass)} />
              <button
                type="button"
                onClick={(e) => {
                  const attrVal = ordem.attributes[attrKey] ?? 1;
                  if (e.shiftKey || !directRollMode) {
                    setModifierTarget({
                      label: skill,
                      subtitle: attrKey.toUpperCase(),
                      attrVal,
                      bonus,
                    });
                    return;
                  }
                  executeDirectOrdemRoll({
                    label: skill,
                    subtitle: attrKey.toUpperCase(),
                    attrVal,
                    bonus,
                  });
                }}
                onContextMenu={(e) => {
                  e.preventDefault();
                  setModifierTarget({
                    label: skill,
                    subtitle: attrKey.toUpperCase(),
                    attrVal: ordem.attributes[attrKey] ?? 1,
                    bonus,
                  });
                }}
                title={`Rolar ${skill} (${attrKey.toUpperCase()} + ${bonus}) · Shift+Clique para modificadores`}
                className="flex min-w-0 flex-1 items-center gap-1.5 text-left text-xs text-[var(--text-primary)] transition hover:text-[#e6dfd3]"
              >
                <Dices className="no-print h-3 w-3 shrink-0 text-[var(--text-muted)]" />
                <span className="truncate">{skill}</span>
                <span className="shrink-0 rounded bg-white/5 px-1 py-0.5 text-[9px] font-bold text-[var(--text-muted)] uppercase">
                  {attrKey}
                </span>
                {bonus === 0 && ORDEM_TRAINED_ONLY_SKILLS.has(skill) ? (
                  <span className="shrink-0 text-[9px] text-amber-300">Exige treino</span>
                ) : null}
              </button>

              {isEditMode && canEdit ? (
                <div className="flex shrink-0 items-center gap-0.5">
                  {([0, 5, 10, 15] as const).map((rank) => (
                    <button
                      key={rank}
                      type="button"
                      onClick={() =>
                        updateOrdem(
                          {
                            skills: {
                              ...ordem.skills,
                              [skill]: rank as OrdemTrainingBonus,
                            },
                          },
                          true
                        )
                      }
                      className={cn(
                        "font-mono-num rounded border px-1.5 py-0.5 text-[10px] font-bold",
                        bonus === rank
                          ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                          : "border-[var(--border)] text-[var(--text-muted)]"
                      )}
                    >
                      +{rank}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Modificadores de ${skill}`}
                    title="Abrir modificadores (±1d20, bônus, secreta)"
                    onClick={() =>
                      setModifierTarget({
                        label: skill,
                        subtitle: attrKey.toUpperCase(),
                        attrVal: ordem.attributes[attrKey] ?? 1,
                        bonus,
                      })
                    }
                    className="no-print flex h-5 w-5 items-center justify-center rounded border border-[var(--border)] bg-black/30 text-[10px] font-bold text-[#b8b0a2] opacity-70 transition hover:border-[var(--accent)] hover:text-[#ece7de] group-hover:opacity-100"
                  >
                    ±
                  </button>
                  <span
                    className={cn(
                      "font-mono-num inline-flex shrink-0 items-center gap-1 rounded-[var(--radius-badge)] border px-1.5 py-0.5 text-[10px] font-bold",
                      bonus >= 15
                        ? "border-rose-500/60 bg-rose-600/20 text-rose-200"
                        : bonus >= 10
                          ? "border-[#d4af37]/50 bg-[#d4af37]/15 text-[#f3d478]"
                          : bonus >= 5
                            ? "border-zinc-400/40 bg-zinc-200/10 text-zinc-100"
                            : "border-transparent text-zinc-500"
                    )}
                  >
                    <span className="ordem-punch-dot" data-trained={bonus >= 5 ? "true" : "false"} aria-hidden="true" />
                    {bonus === 15 ? "Expert +15" : bonus === 10 ? "Veterano +10" : bonus === 5 ? "Treinado +5" : "Destreinado"}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );

  const mentalCritical = usePd
    ? pdCurrent <= Math.max(1, Math.floor(pdMax * 0.25))
    : ordem.sanCurrent <= Math.max(1, Math.floor(ordem.sanMax * 0.25));

  return (
    <div
      data-edition="ordem_paranormal"
      data-system="ordem"
      data-paper={paperMode}
      data-affinity={ordem.affinity ? ordem.affinity.toLowerCase() : undefined}
      data-mental-critical={mentalCritical ? "true" : undefined}
      className="system-surface edition-sheet ordem-sheet-root arcana-dossier lg:flex lg:h-dvh lg:flex-col lg:overflow-hidden print:h-auto print:overflow-visible"
      style={{"--exposure": Math.max(ordem.nex / 99, 1 - (usePd ? pdCurrent / Math.max(1, pdMax) : ordem.sanCurrent / Math.max(1, ordem.sanMax)))} as React.CSSProperties}
    >
    <SheetCockpitLayout
      lockDesktopViewport
      arsenalAction={<Arsenal characterId={characterId} canEdit={canEdit}/>}
      backHref={`/c/${campaign.id}/characters`}
      backLabel="Fichas"
      saveStatusText={saveStatusText}
      headerStatus={
        <button
          type="button"
          onClick={togglePaperMode}
          aria-pressed={paperMode === "manila"}
          title="Alternar papel do dossiê entre Ardósia Noturna e Papel Manila"
          className="btn-ghost-glass ordem-typewriter inline-flex min-h-[30px] items-center gap-1 rounded-[var(--radius-control)] px-2 text-[10.5px] font-semibold"
        >
          {paperMode === "manila" ? "Manila" : "Ardósia"}
        </button>
      }
      canEdit={canEdit}
      isEditMode={isEditMode}
      onToggleEditMode={() => setIsEditMode((v) => !v)}
      onOpenTree={() => router.push(`/c/${campaign.id}/relations`)}
      onOpenCompendium={() => {
        setCompendiumTab("rituals");
        setCompendiumOpen(true);
      }}
      onOpenDice={() =>
        requestDiceRoll({
          label: "Teste da Ordem",
          characterId,
          characterName: character.name,
          ordemAttr: ordem.attributes.int,
          ordemBonus: 0,
        })
      }
      onPrint={() => window.print()}
      mobileLabels={{
        vitals: "Vitais & Atributos",
        center: "Rituais & Ficha",
        skills: "Perícias",
      }}
      leftColumn={leftColumn}
      centerColumn={centerColumn}
      rightColumn={rightColumn}
      dialogs={
        <OrdemCompendiumDrawer
          open={compendiumOpen}
          onClose={() => setCompendiumOpen(false)}
          initialTab={compendiumTab}
          ownedRitualNames={ordem.rituals.map((r) => r.name)}
          ownedAbilityNames={ordem.abilities.map((a) => a.name)}
          canEdit={canEdit}
          onAddRitual={(ritual) => {
            updateOrdem(
              {
                rituals: [
                  ...ordem.rituals,
                  {
                    id: makeId(),
                    ...ritual,
                  },
                ],
              },
              true
            );
            pushToast({
              title: `${ritual.name} adicionado`,
              variant: "success",
            });
          }}
          onAddAbility={(ability) => {
            updateOrdem(
              {
                abilities: [
                  ...ordem.abilities,
                  {
                    id: makeId(),
                    ...ability,
                  },
                ],
              },
              true
            );
            pushToast({
              title: `${ability.name} adicionado`,
              variant: "success",
            });
          }}
        />
      }
    />
    <OrdemModifierPopover
      target={modifierTarget}
      isStoryteller={isStoryteller}
      onClose={() => setModifierTarget(null)}
      onRoll={({ extraDice, extraBonus, secret }) => {
        if (!modifierTarget) return;
        executeDirectOrdemRoll({
          ...modifierTarget,
          extraDice,
          extraBonus,
          secret,
        });
        setModifierTarget(null);
      }}
    />
    <OrdemDirectRollToast
      roll={directRollToast}
      onClose={() => setDirectRollToast(null)}
      onReroll={(prev) => executeDirectOrdemRoll(prev)}
    />
    </div>
  );
}
