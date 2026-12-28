"use client";
import { SheetScope, SheetTabs, useSheetPrinting, useSheetTab } from "./shared/SheetTabs";

import { Arsenal, InventoryArsenal } from "@/components/compendium/Arsenal";
import "./ordem-sheet.css";

import { useCharacterWrites } from "./useCharacterAutoSave";
import { applySheetFields, changedSheetFields } from "@/lib/systems/sheetPatch";

import {
  AlertTriangle,
  FileText,
  ArrowLeft,
  Backpack,
  BookMarked,
  BookOpen,
  Coffee,
  Dices,
  Lock,
  Pencil,
  Plus,
  Search,
  Star,
  Swords,
  Trash2,
  Zap,
} from "lucide-react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { Fragment, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { OrdemCompendiumTab } from "@/components/character/OrdemCompendiumDrawer";
import { OrdemRitualCard } from "@/components/character/OrdemRitualCard";
import { CollectibleArcanaCard } from "@/components/rpg/CollectibleArcanaCard";

const OrdemDossier = dynamic(() => import("./OrdemDossier").then(module => module.OrdemDossier));
import { ordemEdition } from "./ordemDossierData";

const OrdemCompendiumDrawer = dynamic(
  () => import("@/components/character/OrdemCompendiumDrawer").then((m) => m.OrdemCompendiumDrawer),
  { ssr: false }
);
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { OrdemAttributeSigil } from "@/components/character/OrdemAttributeSigil";
import { OrdemInterludeModal } from "@/components/character/OrdemInterludeModal";
import {
  computeOrdemVitalStatus,
  filterOrdemSkills,
  getOrdemAffinityKey,
  resolveOrdemSkillFilter,
} from "@/components/character/ordemSheetHelpers";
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
import { subscribeCampaignMembers } from "@/lib/firebase/campaigns";
import {
  adjustOrdemResource,
  deleteCharacter,
  subscribeCharacter,
} from "@/lib/firebase/characters";
import {
  ORDEM_CLASSES,
  ORDEM_ELEMENTS,
  ORDEM_ITEM_CATEGORIES,
  ORDEM_ORIGENS,
  ORDEM_PATENTES,
  ORDEM_SKILL_ATTRIBUTE,
  ORDEM_TRAINED_ONLY_SKILLS,
  applyOrdemResourceDelta,
  calcOrdemRitualDt,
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
  type OrdemAttributeKey,
  type OrdemElement,
  type OrdemInventoryItem,
  type OrdemItemCategory,
  type OrdemRitual,
  type OrdemSystemData,
  type OrdemTrainingBonus,
} from "@/lib/systems/ordem";
import {
  rollOrdemDiceFormula,
  type OrdemRitualVersionView,
} from "@/lib/systems/ordemRitualParser";
import { ORDEM_ELEMENT_SYMBOLS } from "@/lib/systems/ordemAssets";
import { cn, safeUuid } from "@/lib/utils";
import type { CampaignMember, CharacterData } from "@/lib/v5/types";

const ordemTabs = [
  { id: "combat", label: "Combate", icon: Swords },
  { id: "grimoire", label: "Grimório", icon: BookOpen },
  { id: "inventory", label: "Inventário", icon: Backpack },
  { id: "case", label: "Caso", icon: BookMarked },
  { id: "secrets", label: "Segredos", icon: Lock },
] as const;
type OrdemCenterTab = (typeof ordemTabs)[number]["id"];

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
  const { saveState, enqueue, flushPending, overlay, discard } = useCharacterWrites(campaign.id, characterId, pushToast);
  const [classic, setClassic] = useState(false);
  const [profileEditorOpen, setProfileEditorOpen] = useState(false);
  const [interludeOpen, setInterludeOpen] = useState(false);
  const printing = useSheetPrinting();
  const [editingItem, editItem] = useState<{ id: string; cursed: boolean } | null>(null);
  const editingItemId = printing ? null : editingItem?.id;
  const visibleTabs = ordemTabs.filter(({ id }) => id !== "secrets" || isStoryteller);
  const [centerTab, setCenterTab] = useSheetTab<OrdemCenterTab>(
    "dossie", "combat", visibleTabs.map(({ id }) => id),
  );
  const scope = useContext(SheetScope);
  const favoritesKey = `ordem:pericias-favoritas:${scope}`;
  const [favoriteSkills, setFavoriteSkills] = useState<string[]>([]);
  const [expandedSkill, setExpandedSkill] = useState<string>();
  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(favoritesKey) ?? "[]");
      if (scope && Array.isArray(saved)) {
        setFavoriteSkills(ORDEM_SKILLS.filter((skill) => saved.includes(skill)));
      }
    } catch {
      // Preferências locais são opcionais.
    }
  }, [favoritesKey, scope]);

  function toggleFavoriteSkill(skill: string) {
    const next = favoriteSkills.includes(skill)
      ? favoriteSkills.filter((favorite) => favorite !== skill)
      : [...favoriteSkills, skill];
    setFavoriteSkills(next);
    try {
      if (scope) localStorage.setItem(favoritesKey, JSON.stringify(next));
    } catch {
      // A seleção continua disponível durante esta sessão.
    }
  }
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
  const [skillFilter, setSkillFilter] = useState<"auto" | "trained" | "all">("all");
  const [skillAttrFilter, setSkillAttrFilter] = useState<OrdemAttributeKey | "all">("all");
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

  const prevRef = useRef<CharacterData | null>(null);
  useEffect(() => {
    setLoading(true);
    const unsub = subscribeCharacter(
      campaign.id,
      characterId,
      (incoming) => {
        setLoading(false);
        if (!incoming) {
          discard();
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
        if (!isStoryteller && incoming.userId !== user?.uid) discard();
        setCharacter(overlay(incoming));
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
    };
  }, [campaign.id, characterId, isStoryteller, pushToast, overlay, discard, user?.uid]);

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
      setCharacter((prev) => prev && ({
        ...prev,
        ...restPatch,
        systemData: applySheetFields(prev.systemData ?? {}, fields),
      }));
      enqueue({
        ...restPatch,
        ...(Object.keys(fields).length && {systemDataPatch:fields}),
      },immediate);
    },
    [canEdit, character, enqueue]
  );

  const { trainedCount, effectiveSkillFilter, filteredSkills } = useMemo(() => {
    const currentOrd = character ? normalizeOrdemData(character.systemData) : null;
    const skillsMap = currentOrd?.skills ?? {};
    const trained = ORDEM_SKILLS.filter((skill) => (skillsMap[skill] ?? 0) > 0).length;
    const resolved = resolveOrdemSkillFilter(skillFilter, trained);
    return {
      trainedCount: trained,
      effectiveSkillFilter: resolved,
      filteredSkills: filterOrdemSkills(ORDEM_SKILLS, skillsMap, ORDEM_SKILL_ATTRIBUTE, {
        mode: resolved,
        attr: skillAttrFilter,
        query: skillSearch,
      }),
    };
  }, [character, skillFilter, skillAttrFilter, skillSearch]);

  if (loading) {
    return (
      <div className="mx-auto max-w-[1600px] space-y-4 px-4 py-6 sm:px-6">
        <div className="h-12 animate-pulse rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)]" />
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
          className="mt-3 inline-flex items-center gap-2 text-sm text-[var(--ordem-gold,#d4af37)]"
        >
          <ArrowLeft className="h-4 w-4" /> Voltar
        </Link>
      </div>
    );
  }

  const edition = ordemEdition(character.systemData?.ordemEdition);
  if (!classic || edition !== "arquivo") {
    return <OrdemDossier key={[campaign.id,character.id,user?.uid,canEdit,edition].join(":")} character={character} edition={edition} canEdit={canEdit}
      write={queuePatch} openClassic={() => setClassic(true)} retry={canEdit && saveState === "error" ? flushPending : undefined}
      saveStatusText={!canEdit ? "Somente leitura" : saveState === "error" ? "Falha ao salvar" : saveState === "saving" ? "Salvando…" : "Sincronizado"}
      arsenal={edition === "arquivo" ? <Arsenal compact characterId={characterId} canEdit={canEdit} /> : undefined}
    />;
  }

  const currentCharacter = character;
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
  const {
    isDying,
    isBloodied,
    isMaddening,
    isDisturbed,
    mentalCritical,
  } = computeOrdemVitalStatus({
    pvCurrent: ordem.pvCurrent,
    pvMax: ordem.pvMax,
    sanCurrent: ordem.sanCurrent,
    sanMax: ordem.sanMax,
    pdCurrent,
    pdMax,
    usePd,
  });
  const affinityKey = getOrdemAffinityKey(ordem.affinity);

  const handleAdjustResource = (field: "pv" | "san" | "pe" | "pd" | "nex", delta: number) => {
    if (!canEdit) return;
    setCharacter((prev) => {
      if (!prev) return prev;
      const nextOrdem = applyOrdemResourceDelta(normalizeOrdemData(prev.systemData), field, delta);
      return {
        ...prev,
        systemData: nextOrdem as unknown as Record<string, unknown>,
      };
    });
    void adjustOrdemResource(campaign.id, character.id, field, delta).catch((err) => {
      if (prevRef.current) setCharacter(prevRef.current);
      pushToast({
        title: "Erro ao atualizar recurso",
        description: formatFirebaseError(err),
        variant: "error",
      });
    });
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
    if (!canEdit) return;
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
        characterId,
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

  const ritualDt = calcOrdemRitualDt(
    ordem.nex,
    ordem.attributes.pre,
    ordem.classe,
    ordem.survivorStage ?? 1
  );

  const handleCastRitual = (ritual: OrdemRitual, version: OrdemRitualVersionView) => {
    if (!canEdit) return;
    setCastingRitualId(ritual.id);
    setTimeout(() => setCastingRitualId((prev) => (prev === ritual.id ? null : prev)), 620);

    if (version.costPe > 0) {
      handleAdjustResource(usePd ? "pd" : "pe", -version.costPe);
    }

    const occultAttr = ordem.attributes.int;
    const occultBonus = ordem.skills["Ocultismo"] ?? 0;
    const occultRes = rollOrdemCheck(occultAttr, occultBonus, Math.random, 20, 0);
    const costInfo = calcParanormalCost(version.costPe);
    const passed = occultRes.total >= costInfo.dt;
    const severeFail = !passed && costInfo.dt - occultRes.total >= costInfo.permanentLossMargin;
    const dmgRes = version.damage ? rollOrdemDiceFormula(version.damage.formula) : null;

    setDirectRollToast({
      id: makeId(),
      label: `${ritual.name} · ${version.label}`,
      subtitle: `${version.costPe} PE`,
      attrVal: occultAttr,
      bonus: occultBonus,
      extraDice: 0,
      extraBonus: 0,
      secret: false,
      res: occultRes,
      ritualCast: {
        ritualName: ritual.name,
        versionLabel: version.label,
        element: ritual.element,
        peSpent: version.costPe,
        dt: costInfo.dt,
        sanLossOnFail: costInfo.sanLossOnFail,
        usePd,
        passed,
        severeFail,
        damageRoll:
          dmgRes && version.damage
            ? {
                formula: version.damage.formula,
                kind: version.damage.kind,
                label: version.damage.label,
                dice: dmgRes.dice,
                modifier: dmgRes.modifier,
                total: dmgRes.total,
              }
            : null,
      },
    });

    if (!user) return;
    const summaryParts = [
      `Ocultismo: ${occultRes.summary} (DT ${costInfo.dt} · ${passed ? "Passou" : severeFail ? "Falha ≥5" : "Falhou"})`,
    ];
    if (dmgRes && version.damage) {
      summaryParts.push(`${version.damage.kind === "cura" ? "Cura" : "Dano"} ${dmgRes.summary}`);
    }
    void logDiceRoll(campaign.id, {
      rollerUid: user.uid,
      rollerName: character.name,
      system: "ordem_paranormal",
      rollType: "ordem_ritual",
      label: `${ritual.name} · ${version.label} (${version.costPe} PE)`,
      summary: summaryParts.join(" | "),
      details: {
        characterId,
        dice: occultRes.dice,
        chosen: occultRes.chosen,
        bonus: occultRes.bonus,
        total: occultRes.total,
        dt: costInfo.dt,
        passed,
        ...(dmgRes ? { damageTotal: dmgRes.total, damageDice: dmgRes.dice } : {}),
      },
      outcome: occultRes.outcome,
    }).catch((err) =>
      pushToast({
        title: "Erro ao registrar conjuração",
        description: formatFirebaseError(err),
        variant: "error",
      })
    );
  };

  const handleRollRitualDamageOnly = (ritual: OrdemRitual, version: OrdemRitualVersionView) => {
    if (!canEdit || !version.damage) return;
    const dmgRes = rollOrdemDiceFormula(version.damage.formula);
    const dummyCheck = {
      dice: dmgRes.dice,
      chosen: dmgRes.total,
      bonus: dmgRes.modifier,
      total: dmgRes.total,
      disadvantage: false,
      outcome: "normal" as const,
      summary: dmgRes.summary,
    };

    setDirectRollToast({
      id: makeId(),
      label: `${ritual.name} · ${version.label}`,
      subtitle: version.damage.kind === "cura" ? "Cura" : "Dano",
      attrVal: 0,
      bonus: 0,
      extraDice: 0,
      extraBonus: 0,
      secret: false,
      res: dummyCheck,
      ritualCast: {
        ritualName: ritual.name,
        versionLabel: version.label,
        element: ritual.element,
        peSpent: 0,
        dt: 0,
        sanLossOnFail: 0,
        usePd,
        passed: true,
        severeFail: false,
        damageOnly: true,
        damageRoll: {
          formula: version.damage.formula,
          kind: version.damage.kind,
          label: version.damage.label,
          dice: dmgRes.dice,
          modifier: dmgRes.modifier,
          total: dmgRes.total,
        },
      },
    });

    if (!user) return;
    void logDiceRoll(campaign.id, {
      rollerUid: user.uid,
      rollerName: character.name,
      system: "ordem_paranormal",
      rollType: "ordem_damage",
      label: `${ritual.name} · ${version.label} (${version.damage.kind})`,
      summary: dmgRes.summary,
      details: {
        characterId,
        dice: dmgRes.dice,
        modifier: dmgRes.modifier,
        total: dmgRes.total,
      },
      outcome: "normal",
    }).catch((err) =>
      pushToast({
        title: "Erro ao registrar dano",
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
      data-dying={isDying ? "true" : undefined}
      className={cn(
        "ordem-dossier-surface ordem-dossier-panel ordem-vitals-panel space-y-3 border border-[var(--border)] bg-[var(--bg-surface)]/90 p-3.5 shadow-xl",
        flash === "damage" && "animate-damage-flash",
        flash === "xp" && "animate-xp-glow"
      )}
    >
      <div className="ordem-folder-tab -mx-3.5 -mt-3.5 mb-1">
        <span className="inline-flex items-center gap-1.5">
          <span>
            DOC. {ordem.dossierMeta?.protocolNumber || characterId.slice(0, 6).toUpperCase()}
          </span>
          {isDisturbed || isMaddening || mentalCritical ? (
            <span aria-hidden="true" className="ordem-redaction-flicker">
              ████
            </span>
          ) : null}
        </span>
        <div className="flex items-center gap-1.5">
          {canEdit ? (
            <button
              type="button"
              onClick={() => setInterludeOpen(true)}
              title="Abrir Ações de Interlúdio (Descanso, Relaxar, Alimentar-se...)"
              className="ordem-tactical-btn inline-flex min-h-8 items-center gap-1 border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-0.5 text-[9.5px] font-bold text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              <Coffee className="h-2.5 w-2.5 text-[var(--accent)]" />
              Interlúdio
            </button>
          ) : null}
          <span>{ordem.patente}</span>
        </div>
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
          <div className="ordem-photo-pin flex h-18 w-18 shrink-0 flex-col items-center justify-center bg-gradient-to-br from-[var(--ordem-surface-warm,#23201b)] to-[var(--ordem-surface-ink,#111114)]">
            <span className="ordem-brass-clip" aria-hidden="true" />
            <span className="font-display text-3xl font-bold text-[var(--accent)]">
              {character.name.slice(0, 1).toUpperCase()}
            </span>
          </div>
        )}

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-start justify-between gap-1.5">
            {profileEditorOpen && canEdit ? (
              <input
                type="text"
                value={character.name}
                onChange={(e) => queuePatch({ name: e.target.value })}
                className="font-display w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-base font-bold text-[var(--text-primary)]"
              />
            ) : (
              <h1 className="font-display ordem-mental-glitch wrap-anywhere text-lg font-bold text-[var(--text-primary)]">
                {character.name}
              </h1>
            )}
            {canEdit ? (
              <button
                type="button"
                onClick={() => setProfileEditorOpen((v) => !v)}
                aria-expanded={profileEditorOpen}
                title={profileEditorOpen ? "Fechar detalhes do agente" : "Editar perfil do agente"}
                className={cn(
                  "no-print flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-control)]",
                  profileEditorOpen ? "btn-accent" : "btn-ghost-glass"
                )}
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>

          <p className="truncate text-xs font-semibold text-[var(--ordem-gold,#d4af37)]">
            {ordem.classe}
            {ordem.trilha ? ` · ${ordem.trilha}` : ""}
          </p>
          <p className="ordem-typewriter truncate text-[10.5px] text-[var(--ordem-ink-muted,#b8b0a2)]">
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
          <span className="block text-[9px] font-semibold tracking-wider text-[var(--ordem-ink-muted,#b8b0a2)] uppercase">
            {ordem.classe === "Sobrevivente" ? "ESTÁGIO" : "NEX"}
          </span>
          <strong className="font-mono-num text-xs font-bold text-[var(--ordem-ink,#e6dfd3)]">
            {ordem.classe === "Sobrevivente" ? `${ordem.survivorStage ?? 1}` : `${ordem.nex}%`}
          </strong>
        </div>
        <div className="px-1">
          <span className="block text-[9px] font-semibold tracking-wider text-[var(--ordem-ink-muted,#b8b0a2)] uppercase">
            DEF
          </span>
          <strong className="font-mono-num text-xs font-bold text-[var(--ordem-ink,#e6dfd3)]">{ordem.defense}</strong>
        </div>
        <div className="px-1">
          <span className="block text-[9px] font-semibold tracking-wider text-[var(--ordem-ink-muted,#b8b0a2)] uppercase">
            DESL
          </span>
          <strong className="font-mono-num text-xs font-bold text-[var(--ordem-ink,#e6dfd3)]">
            {ordem.movement || "9m"}
          </strong>
        </div>
        <div className="px-1">
          <span className="block text-[9px] font-semibold tracking-wider text-[var(--ordem-ink-muted,#b8b0a2)] uppercase">
            {usePd ? "PD/T" : "PE/T"}
          </span>
          <strong className="font-mono-num text-xs font-bold text-[var(--ordem-gold,#d4af37)]">{pePerTurn}</strong>
        </div>
      </div>

      {profileEditorOpen && canEdit ? (
        <div className="space-y-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/65 p-2.5">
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
                className="font-mono-num w-full rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-xs font-bold text-[var(--ordem-gold,#d4af37)]"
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
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-[var(--radius-control)] border border-red-900/50 bg-red-950/30 py-1.5 text-xs font-medium text-red-300 hover:bg-red-950/60"
          >
            <Trash2 className="h-3.5 w-3.5" /> Excluir Ficha
          </button>
        </div>
      ) : null}

      {/* Carimbos automáticos de condição + Marcadores de 3 Rodadas */}
      {(isDying || isBloodied || isMaddening || isDisturbed || overloaded) ? (
        <div className="space-y-1.5 py-0.5">
          <div className="flex flex-wrap items-center gap-2">
            {isDying ? (
              <span className="ordem-status-stamp ordem-badge-slam" data-tone="danger">
                <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
                Morrendo
              </span>
            ) : isBloodied ? (
              <span className="ordem-status-stamp ordem-badge-slam" data-tone="warn">
                Machucado
              </span>
            ) : null}
            {isMaddening ? (
              <span className="ordem-status-stamp ordem-badge-slam" data-tone="mental">
                <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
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

          {isDying ? (
            <div className="flex items-center justify-between gap-2 rounded-[2px] border border-red-500/45 bg-red-950/35 px-2.5 py-1.5 text-[10.5px]">
              <span className="ordem-typewriter font-bold uppercase tracking-wider text-red-200">
                Rodadas Morrendo
              </span>
              <div className="flex items-center gap-1">
                {[1, 2, 3].map((round) => {
                  const marked = (ordem.dyingRounds ?? 0) >= round;
                  return (
                    <button
                      key={round}
                      type="button"
                      disabled={!canEdit}
                      aria-pressed={marked}
                      aria-label={`Rodada Morrendo ${round} de 3`}
                      onClick={() => {
                        const cur = ordem.dyingRounds ?? 0;
                        updateOrdem({ dyingRounds: cur === round ? round - 1 : round }, true);
                      }}
                      className={cn(
                        "font-mono-num flex h-6 w-6 items-center justify-center rounded-[2px] border text-[10px] font-bold transition",
                        marked
                          ? "border-red-400 bg-red-600 text-white"
                          : "border-red-500/40 bg-black/40 text-red-200/70 hover:border-red-400"
                      )}
                    >
                      {round}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {isMaddening || mentalCritical ? (
        <div role="status" className="ordem-mental-alert-banner flex-col items-stretch gap-1.5">
          <div className="flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>
              {isMaddening
                ? "PROTOCOLO DE EMERGÊNCIA // ENLOUQUECENDO"
                : "MEMBRANA INSTÁVEL // SANIDADE CRÍTICA"}
            </span>
          </div>
          {isMaddening ? (
            <div className="flex items-center justify-between gap-2 border-t border-indigo-400/25 pt-1 text-[10px]">
              <span className="opacity-85">Acalmar (Diplomacia/Religião DT 20)</span>
              <div className="flex items-center gap-1">
                {[1, 2, 3].map((round) => {
                  const marked = (ordem.maddeningRounds ?? 0) >= round;
                  return (
                    <button
                      key={round}
                      type="button"
                      disabled={!canEdit}
                      aria-pressed={marked}
                      aria-label={`Rodada Enlouquecendo ${round} de 3`}
                      onClick={() => {
                        const cur = ordem.maddeningRounds ?? 0;
                        updateOrdem({ maddeningRounds: cur === round ? round - 1 : round }, true);
                      }}
                      className={cn(
                        "font-mono-num flex h-5 w-5 items-center justify-center rounded-[2px] border text-[9.5px] font-bold transition",
                        marked
                          ? "border-indigo-300 bg-indigo-500 text-white"
                          : "border-indigo-400/40 bg-black/35 text-current opacity-75 hover:opacity-100"
                      )}
                    >
                      {round}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}
        </div>
      ) : null}

      {/* Modo Sobrevivendo ao Horror (PD) + Afinidade Elemental (50%+ NEX) */}
      {canEdit ? (
        <div className="space-y-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/55 p-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-semibold tracking-wider text-[var(--ordem-ink-muted,#b8b0a2)] uppercase">
              Sistema Vital
            </span>
            <div className="inline-flex shrink-0 items-center rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] p-0.5 text-[10px] font-bold">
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
                  "min-h-8 min-w-8 whitespace-nowrap rounded-md px-2 py-0.5 transition",
                  !usePd ? "bg-[var(--accent)]/25 text-[var(--ordem-ink,#e6dfd3)]" : "text-[var(--ordem-ink-subtle,#938b7f)]"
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
                  "min-h-8 min-w-8 whitespace-nowrap rounded-md px-2 py-0.5 transition",
                  usePd ? "bg-[var(--accent)]/25 text-[var(--ordem-ink,#e6dfd3)]" : "text-[var(--ordem-ink-subtle,#938b7f)]"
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
          isEditMode={canEdit}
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
            barClass="bg-[var(--ordem-gold,#d4af37)]"
            current={pdCurrent}
            max={pdMax}
            disabled={!canEdit}
            isEditMode={canEdit}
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
              isEditMode={canEdit}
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
              barClass="bg-[var(--ordem-gold,#d4af37)]"
              current={ordem.peCurrent}
              max={ordem.peMax}
              disabled={!canEdit}
              isEditMode={canEdit}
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
        <div className="flex items-center justify-between text-[10px] font-semibold tracking-wider text-[var(--ordem-ink-muted,#b8b0a2)] uppercase">
          <span>Atributos</span>
          {canEdit && <span>Clique para rolar</span>}
        </div>
        <OrdemAttributeSigil
          attributes={ordem.attributes}
          affinity={ordem.affinity}
          isEditMode={canEdit}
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

  // Keep the form in its original page while the item's category changes.
  const inCursedPage = (item: OrdemInventoryItem) =>
    !printing && editingItem?.id === item.id ? editingItem.cursed : !!item.curseElement;
  const common = ordemItems.filter(item => !inCursedPage(item));
  const cursed = ordemItems.filter(inCursedPage);
  const equipment = (items: OrdemInventoryItem[]) => (
    <div className="space-y-2">
      {items.length === 0 ? (
        <p className="text-xs text-[var(--text-muted)]">Nenhum item nesta categoria.</p>
      ) : (
        items.map((item) =>
          item.curseElement && editingItemId !== item.id ? (
            <div key={item.id} className="relative">
              <CollectibleArcanaCard
                theme={{ system: "ordem", element: item.curseElement }}
                title={item.name}
                inscription={`Item amaldiçoado · Cat. ${item.prestigeCategory}`}
                subtitle={item.curseElement === "Nenhum" ? undefined : item.curseElement}
                cost={`${item.quantity} × ${item.spaces} espaços`}
                art={
                  item.curseElement === "Nenhum" ? (
                    "◇"
                  ) : (
                    <OrdemElementSymbol element={item.curseElement} size="lg" />
                  )
                }
              >
                {item.notes || "Sem anotações."}
              </CollectibleArcanaCard>
              {canEdit ? (
                <button
                  type="button"
                  onClick={() => editItem({ id: item.id, cursed: true })}
                  title="Editar item"
                  className="btn-ghost-glass no-print absolute top-2 right-2 flex h-11 w-11 items-center justify-center rounded-[var(--radius-control)]"
                >
                  <Pencil className="h-3 w-3" />
                </button>
              ) : null}
            </div>
          ) : (
            <div
              key={item.id}
              className="space-y-1.5 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/75 p-2.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                {canEdit && (
                  <button
                    type="button"
                    className="no-print btn-ghost-glass min-h-11 px-2 text-xs"
                    onClick={() =>
                      editItem(editingItemId === item.id ? null : { id: item.id, cursed: !!item.curseElement })
                    }
                  >
                    {editingItemId === item.id ? "Concluir" : "Editar"}
                  </button>
                )}
                {canEdit && editingItemId === item.id ? (
                  <>
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) =>
                        updateOrdem({
                          ordemInventory: ordemItems.map((i) =>
                            i.id === item.id ? { ...i, name: e.target.value } : i,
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
                                  current.id === item.id ? { ...current, curseElement: el } : current,
                                ),
                              },
                              true,
                            )
                          }
                          className={cn(
                            "rounded border px-1.5 py-0.5 text-[10px]",
                            (item.curseElement ?? "") === el
                              ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                              : "border-[var(--border)] text-[var(--text-muted)]",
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
                                  i.id === item.id ? { ...i, prestigeCategory: cat } : i,
                                ),
                              },
                              true,
                            )
                          }
                          className={cn(
                            "rounded border px-1.5 py-0.5 text-[10px] font-semibold",
                            item.prestigeCategory === cat
                              ? "border-[var(--accent)] bg-[var(--accent)]/20 text-amber-300"
                              : "border-[var(--border)] text-[var(--text-muted)]",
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
                                : i,
                            ),
                          },
                          true,
                        )
                      }
                      className="font-mono-num w-11 rounded border border-[var(--border)] bg-[var(--bg-surface)] px-1.5 py-1 text-center text-xs text-[var(--ordem-gold,#d4af37)]"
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
                                : i,
                            ),
                          },
                          true,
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
                          true,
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
                      <span className="font-mono-num rounded border border-[var(--border)] px-1.5 py-0.5 text-[var(--ordem-gold,#d4af37)]">
                        {item.spaces * item.quantity} esp.
                      </span>
                    </div>
                  </>
                )}
              </div>
              {editingItemId === item.id && canEdit ? (
                <input
                  type="text"
                  value={item.notes}
                  onChange={(e) =>
                    updateOrdem({
                      ordemInventory: ordemItems.map((i) =>
                        i.id === item.id ? { ...i, notes: e.target.value } : i,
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
          ),
        )
      )}
    </div>
  );
  const centerColumn = (
    <div className="ordem-dossier-surface ordem-dossier-panel flex flex-col border border-[var(--border)] bg-[var(--bg-surface)]/90 shadow-xl">
      <div className="ordem-folder-tab">
        <span>ARQUIVO // OPERAÇÕES</span>
        <span>
          {ordem.classe === "Sobrevivente" ? `ESTÁGIO ${ordem.survivorStage ?? 1}` : `NEX ${ordem.nex}%`}
        </span>
      </div>
      <nav aria-label="Seções do dossiê" className="ordem-dossier-tabs no-print hidden lg:flex">
        {visibleTabs.map(({ id, label, icon: Icon }) => (
          <button key={id} type="button" aria-pressed={centerTab === id} onClick={() => setCenterTab(id)}>
            <Icon size={15} aria-hidden />
            {label}
          </button>
        ))}
      </nav>

      <div className="space-y-5 p-3 sm:p-4">
        <section aria-label="Combate" className={centerTab === "combat" ? "min-w-0 space-y-4" : "hidden"}>
          {centerTab === "combat" && <InventoryArsenal characterId={characterId} canEdit={canEdit} />}
          <div className="ordem-dossier-panel bg-[var(--bg-base)]/60 p-3">
            <h2 className="font-display text-sm font-semibold">Defesa e movimento</h2>
            <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-[var(--text-secondary)]">Defesa</dt><dd className="font-mono-num">{ordem.defense}</dd></div>
              <div><dt className="text-[var(--text-secondary)]">Deslocamento</dt><dd className="font-mono-num">{ordem.movement || "—"}</dd></div>
            </dl>
          </div>
        </section>
        <div className={centerTab === "grimoire" ? "min-w-0" : "hidden print:block"}>
          {" "}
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
                  className="inline-flex items-center gap-1 rounded-[var(--radius-control)] border border-[var(--accent)]/45 bg-[var(--accent)]/15 px-2.5 py-1.5 text-xs font-semibold text-[var(--ordem-ink,#e6dfd3)] hover:bg-[var(--accent)]/25"
                >
                  <BookOpen className="h-3.5 w-3.5 text-[var(--accent)]" /> Compêndio
                </button>
                {canEdit ? (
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
                        true,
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
                            : "border-[var(--border)] bg-[var(--bg-base)]/60 text-[var(--text-muted)] hover:text-[var(--text-primary)]",
                        )}
                      >
                        {el !== "Todos" ? (
                          <OrdemElementSymbol element={el} size="sm" className="h-3 w-3" />
                        ) : null}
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
                  className="min-h-8 w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-2.5 py-1 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none sm:w-44"
                />
              </div>
            ) : null}

            {ordem.rituals.length === 0 ? (
              <p className="rounded-[var(--radius-control)] border border-dashed border-[var(--border)] p-6 text-center text-xs text-[var(--text-muted)]">
                Nenhum ritual aprendido. Use o Compêndio para adicionar rituais.
              </p>
            ) : (
              <div className="space-y-2">
                {ordem.rituals
                  .filter(
                    (r) => printing || ritualElementFilter === "Todos" || r.element === ritualElementFilter,
                  )
                  .filter(
                    (r) =>
                      printing ||
                      !ritualSearch.trim() ||
                      r.name.toLowerCase().includes(ritualSearch.trim().toLowerCase()),
                  )
                  .map((ritual) => (
                    <OrdemRitualCard
                      key={ritual.id}
                      ritual={ritual}
                      printing={printing}
                      unit={usePd ? "PD" : "PE"}
                      dtRitual={ritualDt}
                      canEdit={canEdit}
                      isEditMode={canEdit}
                      isFlashing={castingRitualId === ritual.id}
                      onCast={handleCastRitual}
                      onRollDamageOnly={handleRollRitualDamageOnly}
                      onUpdate={(patch, immediate) =>
                        updateOrdem(
                          {
                            rituals: ordem.rituals.map((r) => (r.id === ritual.id ? { ...r, ...patch } : r)),
                          },
                          immediate,
                        )
                      }
                      onRemove={() =>
                        updateOrdem({ rituals: ordem.rituals.filter((r) => r.id !== ritual.id) }, true)
                      }
                    />
                  ))}
              </div>
            )}
          </div>
        </div>
        <div className={centerTab === "grimoire" ? "min-w-0" : "hidden print:block"}>
          {" "}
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
                  className="ordem-tactical-btn inline-flex min-h-11 items-center gap-1 border border-[var(--border)] bg-[var(--bg-base)] px-2.5 text-xs font-semibold text-[var(--text-primary)]"
                >
                  <BookOpen className="h-3.5 w-3.5" /> Compêndio
                </button>
                {canEdit ? (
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
                        true,
                      )
                    }
                    className="ordem-tactical-btn inline-flex min-h-11 items-center gap-1 bg-[var(--accent)] px-2.5 text-xs font-semibold text-[var(--accent-foreground)]"
                  >
                    <Plus className="h-3.5 w-3.5" /> Habilidade
                  </button>
                ) : null}
              </div>
            </div>

            {ordem.abilities.length === 0 ? (
              <p className="rounded-[var(--radius-control)] border border-dashed border-[var(--border)] p-6 text-center text-xs text-[var(--text-muted)]">
                Nenhuma habilidade ou poder adicionado.
              </p>
            ) : (
              <div className="space-y-2">
                {ordem.abilities.map((ab) => {
                  const tone = getOrdemElementTone(ab.element);
                  const peCost = parsePeCostNumber(ab.costPe);
                  const hasElement = Boolean(ab.element && ab.element !== "Nenhum");
                  return (
                    <PowerAccordionRow
                      key={ab.id}

                      inscription={hasElement ? ab.element : "Habilidade"}
                      name={ab.name}
                      cost={ab.costPe}
                      description={ab.description}
                      icon={hasElement ? <OrdemElementSymbol element={ab.element} size="sm" /> : undefined}
                      className={tone ? cn(tone.border, tone.bg) : undefined}
                      canRoll={canEdit && (hasElement || peCost > 0)}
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
                      isEditMode={canEdit}
                      onRemove={() =>
                        updateOrdem({ abilities: ordem.abilities.filter((a) => a.id !== ab.id) }, true)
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
                                    a.id === ab.id ? { ...a, name: e.target.value } : a,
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
                                              : a,
                                          ),
                                        },
                                        true,
                                      )
                                    }
                                    className={cn(
                                      "rounded border px-1.5 py-0.5 text-[10px] font-semibold",
                                      currentEl === el
                                        ? "border-[var(--accent)] bg-[var(--accent)]/20 text-[var(--text-primary)]"
                                        : "border-[var(--border)] text-[var(--text-muted)]",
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
                                    a.id === ab.id ? { ...a, costPe: e.target.value } : a,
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
                                  a.id === ab.id ? { ...a, description: e.target.value } : a,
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
        </div>
        <div className={centerTab === "inventory" ? "min-w-0" : "hidden print:block"}>
          <SheetTabs
            name="Inventário do agente"
            pages={[
              {
                id: "gear",
                label: "Equipamentos",
                count: common.length,
                content: (
                  <div className="space-y-2">
                    {" "}
                    <div className="ordem-dossier-panel space-y-2.5 border border-[var(--border)] bg-[var(--bg-base)]/60 p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                            Carga & Categorias de Prestígio
                          </h3>
                          <p className="text-[11px] text-[var(--text-muted)]">
                            Carga:{" "}
                            <strong className={overloaded ? "text-red-400" : "text-[var(--ordem-gold,#d4af37)]"}>
                              {usedLoad} / {maxLoad} espaços
                            </strong>
                            {overloaded ? (
                              <span className="ml-2 inline-flex items-center gap-1 text-red-400">
                                <AlertTriangle className="h-3 w-3" /> Sobrecarga!
                              </span>
                            ) : null}
                          </p>
                        </div>

                        {canEdit ? (
                          <button
                            type="button"
                            onClick={() => {
                              const id = makeId();
                              editItem({ id, cursed: false });
                              updateOrdem(
                                {
                                  ordemInventory: [
                                    ...ordemItems,
                                    {
                                      id,
                                      name: "Novo Item",
                                      prestigeCategory: "0",
                                      spaces: 1,
                                      quantity: 1,
                                      notes: "",
                                    },
                                  ],
                                },
                                true,
                              );
                            }}
                            className="ordem-tactical-btn inline-flex items-center gap-1 bg-[var(--accent)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-foreground)] hover:opacity-90"
                          >
                            <Plus className="h-3.5 w-3.5" /> Adicionar Item
                          </button>
                        ) : null}
                      </div>

                      <div
                        className="chronicle-progress h-2 overflow-hidden rounded-full bg-zinc-900"
                        role="progressbar"
                        aria-label="Espaços de carga utilizados"
                        aria-valuenow={usedLoad}
                        aria-valuemin={0}
                        aria-valuemax={Math.max(1, maxLoad)}
                      >
                        <div
                          className={cn(
                            "h-full transition-all",
                            overloaded ? "bg-red-500" : "bg-[var(--accent)]",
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
                                  : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)]",
                              )}
                            >
                              Cat. {cat}:{" "}
                              <strong>
                                {categoryCounts[cat]}/{limit}
                              </strong>
                            </span>
                          );
                        })}
                      </div>
                    </div>
                    {equipment(common)}
                  </div>
                ),
              },
              {
                id: "guns",
                label: "Armas",
                content: (
                  <div className="ordem-dossier-panel border border-[var(--border)] bg-[var(--bg-base)]/60 p-3.5">
                    {centerTab === "inventory" && (
                      <InventoryArsenal characterId={characterId} canEdit={canEdit} />
                    )}
                  </div>
                ),
              },
              { id: "cursed", label: "Amaldiçoados", count: cursed.length, content: equipment(cursed) },
            ]}
          />
        </div>
        <section aria-label="Caso" className={cn("ordem-case-notebook", centerTab !== "case" && "hidden print:block")}>
          <div className="space-y-2">
            <label htmlFor="ordem-case-notes" className="font-display block text-base font-semibold">Diário e pistas do agente</label>
            <textarea
              id="ordem-case-notes"
              maxLength={20000}
              rows={6}
              readOnly={!canEdit}
              value={character.personalNotes ?? ""}
              onChange={(event) => queuePatch({ personalNotes: event.target.value })}
              placeholder="Anotações da investigação..."
              className="ordem-case-field"
            />
          </div>
          {([
            ["backstory", "História"],
            ["appearance", "Aparência"],
            ["personality", "Personalidade"],
            ["goal", "Objetivo"],
          ] as const).map(([key, label]) => (
            <div key={key} className="space-y-2">
              <label htmlFor={`ordem-case-${key}`} className="font-display block text-sm font-semibold">{label}</label>
              <textarea
                id={`ordem-case-${key}`}
                maxLength={20000}
                rows={3}
                readOnly={!canEdit}
                value={ordem.dossierMeta?.[key] ?? ""}
                onChange={(event) => queuePatch({}, false, { [`dossierMeta.${key}`]: event.target.value })}
                className="ordem-case-field"
              />
            </div>
          ))}
          <Link href={`/c/${campaign.id}/relations`} className="no-print ordem-tactical-btn inline-flex min-h-11 items-center self-start px-3">
            Vínculos da campanha
          </Link>
        </section>
        {!printing && centerTab === "secrets" && isStoryteller ? (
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

  const visibleFavorites = printing ? [] : filteredSkills.filter((skill) => favoriteSkills.includes(skill));
  const indexedSkills = printing ? ORDEM_SKILLS : [
    ...visibleFavorites,
    ...filteredSkills.filter((skill) => !favoriteSkills.includes(skill)),
  ];
  const rightColumn = (
    <div className="ordem-dossier-surface ordem-dossier-panel flex flex-col gap-2.5 border border-[var(--border)] bg-[var(--bg-surface)]/90 p-3.5 shadow-xl lg:h-full lg:min-h-0">
      <div className="ordem-folder-tab -mx-3.5 -mt-3.5 mb-0.5">
        <span>ÍNDICE DE PERÍCIAS</span>
        <span>{ORDEM_SKILLS.length} REGISTROS</span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
          Perícias
        </h2>
        <div className="flex flex-wrap items-center gap-1">
          <button
            type="button"
            disabled={!canEdit}
            aria-pressed={directRollMode}
            onClick={() => setDirectRollMode((v) => !v)}
            title="O botão de dados rola imediatamente. Shift+Clique abre modificadores."
            className={cn(
              "inline-flex min-h-9 items-center gap-1 rounded-[var(--radius-control)] border px-2 py-0.5 text-[10px] font-bold transition",
              directRollMode
                ? "border-[var(--accent)]/60 bg-[var(--accent)]/18 text-[var(--ordem-ink,#e6dfd3)]"
                : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-muted)]"
            )}
          >
            <Zap className="h-2.5 w-2.5 text-[var(--accent)]" />
            Direto
          </button>
          <div className="flex items-center gap-0.5 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] p-0.5 text-[10px]">
            <button
              type="button"
              aria-pressed={effectiveSkillFilter === "trained"}
              onClick={() => setSkillFilter("trained")}
              className={cn(
                "ordem-tactical-btn min-h-8 rounded px-1.5 py-0.5 font-semibold transition",
                effectiveSkillFilter === "trained"
                  ? "bg-[var(--accent)]/25 text-[var(--ordem-ink,#e6dfd3)]"
                  : "text-[var(--text-muted)]"
              )}
            >
              Treinadas ({trainedCount})
            </button>
            <button
              type="button"
              aria-pressed={effectiveSkillFilter === "all"}
              onClick={() => setSkillFilter("all")}
              className={cn(
                "ordem-tactical-btn min-h-8 rounded px-1.5 py-0.5 font-semibold transition",
                effectiveSkillFilter === "all"
                  ? "bg-[var(--accent)]/25 text-[var(--ordem-ink,#e6dfd3)]"
                  : "text-[var(--text-muted)]"
              )}
            >
              Todas ({ORDEM_SKILLS.length})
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
          aria-label="Buscar perícia"
          placeholder="Buscar perícia..."
          className="min-h-10 w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] py-1.5 pr-2.5 pl-8 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
        />
      </div>

      <div className="grid grid-cols-6 gap-1">
        {(
          [
            { key: "all", label: "Todas" },
            { key: "agi", label: "AGI" },
            { key: "for", label: "FOR" },
            { key: "int", label: "INT" },
            { key: "pre", label: "PRE" },
            { key: "vig", label: "VIG" },
          ] as const
        ).map((item) => (
          <button
            key={item.key}
            type="button"
            data-active={skillAttrFilter === item.key}
            aria-pressed={skillAttrFilter === item.key}
            onClick={() => setSkillAttrFilter(item.key)}
            className="ordem-tactical-btn min-h-8 border border-[var(--border)] bg-[var(--bg-base)] px-1 py-1 text-[9.5px] font-bold uppercase text-[var(--text-secondary)]"
          >
            {item.label}
          </button>
        ))}
      </div>

      <div
        role="region"
        aria-label="Lista de perícias"
        tabIndex={0}
        className="ordem-skill-list chronicle-scroll min-h-0 flex-1 lg:overflow-y-auto lg:pr-1"
      >
        {!printing && filteredSkills.length === 0 ? (
          <div className="rounded-[2px] border border-dashed border-[var(--border)] bg-[var(--bg-base)]/60 p-4 text-center">
            <p className="ordem-typewriter text-[11px] text-[var(--text-muted)]">
              Nenhuma perícia encontrada para o filtro atual.
            </p>
            <button
              type="button"
              onClick={() => {
                setSkillFilter("all");
                setSkillAttrFilter("all");
                setSkillSearch("");
              }}
              className="ordem-tactical-btn mt-2 border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-1 text-[10.5px] font-bold text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              Mostrar todas as {ORDEM_SKILLS.length} perícias
            </button>
          </div>
        ) : null}
        {indexedSkills.map((skill, index) => {
          const bonus = ordem.skills[skill] ?? 0;
          const attrKey = ORDEM_SKILL_ATTRIBUTE[skill] ?? "int";
          const attrVal = ordem.attributes[attrKey] ?? 1;
          const roll = { label: skill, subtitle: attrKey.toUpperCase(), attrVal, bonus };
          const favorite = favoriteSkills.includes(skill);
          const expanded = expandedSkill === skill;
          const needsTraining = bonus === 0 && ORDEM_TRAINED_ONLY_SKILLS.has(skill);

          return (
            <Fragment key={skill}>
              {!printing && index === 0 && visibleFavorites.length > 0 && <h3 className="ordem-skill-group">Favoritas</h3>}
              {!printing && index === visibleFavorites.length && <h3 className="ordem-skill-group">Perícias</h3>}
              <div className="ordem-skill-entry">
                <div className="ordem-skill-line">
                  <button
                    type="button"
                    className="no-print ordem-skill-icon"
                    aria-label={`Favoritar ${skill}`}
                    aria-pressed={favorite}
                    onClick={() => toggleFavoriteSkill(skill)}
                  >
                    <Star size={15} fill={favorite ? "currentColor" : "none"} aria-hidden />
                  </button>
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setExpandedSkill(expanded ? undefined : skill)}
                    className="text-left font-semibold wrap-anywhere"
                  >
                    {skill}
                    {needsTraining && <small className="block font-normal text-[var(--text-secondary)]">Exige treino</small>}
                  </button>
                  <span className="ordem-skill-attribute">{attrKey.toUpperCase()}</span>
                  <span className="font-mono-num text-right">{bonus > 0 ? `+${bonus}` : bonus}</span>
                  <button
                    type="button"
                    className="no-print ordem-skill-icon"
                    aria-label={`Rolar ${skill}`}
                    disabled={!canEdit}
                    onClick={(event) => {
                      if (event.shiftKey || !directRollMode) setModifierTarget(roll);
                      else executeDirectOrdemRoll(roll);
                    }}
                    title={`Rolar ${skill} · Shift+Clique para modificadores`}
                  >
                    <Dices size={16} aria-hidden />
                  </button>
                </div>
                {expanded && !printing && (
                  <div className="ordem-skill-details">
                    <label className="flex items-center gap-2">
                      Treinamento
                      <select
                        className="min-h-11 border border-[var(--border)] bg-[var(--bg-base)] px-2"
                        aria-label={`Treinamento de ${skill}`}
                        disabled={!canEdit}
                        value={bonus}
                        onChange={(event) => updateOrdem({
                          skills: { ...ordem.skills, [skill]: Number(event.target.value) as OrdemTrainingBonus },
                        }, true)}
                      >
                        <option value={0}>Destreinado</option>
                        <option value={5}>Treinado +5</option>
                        <option value={10}>Veterano +10</option>
                        <option value={15}>Expert +15</option>
                      </select>
                    </label>
                    {canEdit && <button type="button" className="ordem-tactical-btn min-h-11 px-2" onClick={() => setModifierTarget(roll)}>
                      Modificadores
                    </button>}
                  </div>
                )}
              </div>
            </Fragment>
          );
        })}
      </div>
    </div>
  );

  return (
    <div
      data-edition="ordem_paranormal"
      data-system="ordem"
      data-paper={paperMode}
      data-affinity={affinityKey}
      data-dying={isDying ? "true" : undefined}
      data-san-low={isDisturbed || isMaddening || mentalCritical ? "true" : undefined}
      data-maddening={isMaddening || mentalCritical ? "true" : undefined}
      data-mental-critical={mentalCritical ? "true" : undefined}
      className="system-surface edition-sheet ordem-sheet-root arcana-dossier lg:flex lg:flex-col lg:overflow-hidden print:h-auto print:overflow-visible"
      style={{"--exposure": Math.max(ordem.nex / 99, 1 - (usePd ? pdCurrent / Math.max(1, pdMax) : ordem.sanCurrent / Math.max(1, ordem.sanMax)))} as React.CSSProperties}
    >
    <SheetCockpitLayout
      lockDesktopViewport
      arsenalAction={<Arsenal compact characterId={characterId} canEdit={canEdit}/>}
      backHref={`/c/${campaign.id}/characters`}
      backLabel="Fichas"
      onRetrySave={canEdit && saveState==="error" ? flushPending : undefined}
      saveStatusText={saveState==="error" ? "Falha ao salvar" : canEdit ? saveStatusText : "Somente leitura"}
      headerStatus={<>
        <button type="button" className="min-h-11 px-2 text-xs font-semibold" onClick={() => setClassic(false)}>Dossiê</button>
        <span className="font-mono-num text-xs font-bold">
          PV {ordem.pvCurrent}/{ordem.pvMax} · {usePd ? `PD ${pdCurrent}/${pdMax}` : `PE ${ordem.peCurrent}/${ordem.peMax} · SAN ${ordem.sanCurrent}/${ordem.sanMax}`}
        </span>
        <button
          type="button"
          onClick={togglePaperMode}
          aria-pressed={paperMode === "manila"}
          aria-label="Alternar papel do dossiê"
          title="Alternar papel do dossiê entre Ardósia Noturna e Papel Manila"
          className="ordem-typewriter inline-flex min-h-11 items-center gap-2 px-2 text-xs font-semibold"
        >
          <FileText size={17} aria-hidden />
          <span className="hidden sm:inline">{paperMode === "manila" ? "Manila" : "Ardósia"}</span>
        </button></>
      }
      onOpenTree={() => router.push(`/c/${campaign.id}/relations`)}
      onOpenCompendium={() => {
        setCompendiumTab("rituals");
        setCompendiumOpen(true);
      }}
      onOpenDice={canEdit ? () =>
        requestDiceRoll({
          label: "Teste da Ordem",
          characterId,
          characterName: character.name,
          ordemAttr: ordem.attributes.int,
          ordemBonus: 0,
        }) : undefined
      }
      onPrint={() => window.print()}
      mobileNavigation={(pane, selectPane) => (
        <nav aria-label="Seções da ficha" className="ordem-dossier-tabs ordem-dossier-tabs-mobile">
          <button type="button" aria-pressed={pane === "vitals"} onClick={() => selectPane("vitals")}>Agente</button>
          <button type="button" aria-pressed={pane === "skills"} onClick={() => selectPane("skills")}>Perícias</button>
          {visibleTabs.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              aria-pressed={pane === "center" && centerTab === id}
              onClick={() => {
                setCenterTab(id);
                selectPane("center");
              }}
            >
              {label}
            </button>
          ))}
        </nav>
      )}
      leftColumn={leftColumn}
      centerColumn={centerColumn}
      rightColumn={rightColumn}
      dialogs={
        compendiumOpen ? (
          <OrdemCompendiumDrawer
            open={compendiumOpen}
            onClose={() => setCompendiumOpen(false)}
            initialTab={compendiumTab}
            ritualDt={ritualDt}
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
        ) : null
      }
    />
    <OrdemInterludeModal
      open={interludeOpen}
      onClose={() => setInterludeOpen(false)}
      pePerTurn={pePerTurn}
      usePd={usePd}
      pvCurrent={ordem.pvCurrent}
      pvMax={ordem.pvMax}
      peCurrent={ordem.peCurrent}
      peMax={ordem.peMax}
      sanCurrent={ordem.sanCurrent}
      sanMax={ordem.sanMax}
      pdCurrent={pdCurrent}
      pdMax={pdMax}
      onApply={(res) => {
        const patch: Partial<OrdemSystemData> = {};
        if (res.pvGain > 0) {
          patch.pvCurrent = Math.min(ordem.pvMax, ordem.pvCurrent + res.pvGain);
          if (patch.pvCurrent > 0 && ordem.dyingRounds) patch.dyingRounds = 0;
        }
        if (res.peGain > 0) {
          patch.peCurrent = Math.min(ordem.peMax, ordem.peCurrent + res.peGain);
        }
        if (res.sanGain > 0) {
          patch.sanCurrent = Math.min(ordem.sanMax, ordem.sanCurrent + res.sanGain);
          if (patch.sanCurrent > 0 && ordem.maddeningRounds) patch.maddeningRounds = 0;
        }
        if (res.pdGain > 0) {
          patch.pdCurrent = Math.min(pdMax, pdCurrent + res.pdGain);
          if (patch.pdCurrent > 0 && ordem.maddeningRounds) patch.maddeningRounds = 0;
        }
        if (Object.keys(patch).length > 0) {
          updateOrdem(patch, true);
        }
        pushToast({
          title: `Interlúdio: ${res.label}`,
          description: res.note,
          variant: "success",
        });
      }}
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
      onApplyParanormalLoss={
        canEdit
          ? (loss, reduceMax) => {
              if (!reduceMax) {
                handleAdjustResource(usePd ? "pd" : "san", -loss);
                return;
              }
              if (usePd) {
                const nextMax = Math.max(1, pdMax - 1);
                updateOrdem(
                  { pdMax: nextMax, pdCurrent: Math.max(0, Math.min(nextMax, pdCurrent - loss)) },
                  true
                );
              } else {
                const nextMax = Math.max(1, ordem.sanMax - 1);
                updateOrdem(
                  { sanMax: nextMax, sanCurrent: Math.max(0, Math.min(nextMax, ordem.sanCurrent - loss)) },
                  true
                );
              }
            }
          : undefined
      }
      onReroll={(prev) => {
        if (!prev.ritualCast) {
          executeDirectOrdemRoll(prev);
          return;
        }
        const rc = prev.ritualCast;
        if (rc.damageOnly && rc.damageRoll) {
          const dmgRes = rollOrdemDiceFormula(rc.damageRoll.formula);
          setDirectRollToast({
            ...prev,
            id: makeId(),
            res: { ...prev.res, dice: dmgRes.dice, chosen: dmgRes.total, total: dmgRes.total, summary: dmgRes.summary },
            ritualCast: {
              ...rc,
              damageRoll: { ...rc.damageRoll, dice: dmgRes.dice, modifier: dmgRes.modifier, total: dmgRes.total },
            },
          });
          return;
        }
        const occultRes = rollOrdemCheck(prev.attrVal, prev.bonus, Math.random, 20, prev.extraDice);
        const passed = occultRes.total >= rc.dt;
        const severeFail = !passed && rc.dt - occultRes.total >= 5;
        const dmgRes = rc.damageRoll ? rollOrdemDiceFormula(rc.damageRoll.formula) : null;
        setDirectRollToast({
          ...prev,
          id: makeId(),
          res: occultRes,
          ritualCast: {
            ...rc,
            passed,
            severeFail,
            damageRoll:
              dmgRes && rc.damageRoll
                ? { ...rc.damageRoll, dice: dmgRes.dice, modifier: dmgRes.modifier, total: dmgRes.total }
                : null,
          },
        });
      }}
    />
    </div>
  );
}
