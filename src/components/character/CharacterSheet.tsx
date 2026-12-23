"use client";
import { BeastShadow, BloodDrop, PortraitFrame, RiteMark, RollMark } from "../v5/NightMarks";
import { SheetTabs, useSheetTab } from "./shared/SheetTabs";

import { havenBenefits, readResidents } from "@/lib/v5/havenLedger";
import { Arsenal, InventoryArsenal } from "@/components/compendium/Arsenal";
import { HavenDrawing } from "./wizard/HavenBlueprint";
import { havenPlans, resolveHavenPlan } from "@/lib/v5/havenPlans";
import "./v5-hunger-sheet.css";
import { BloodWebBoard } from "./wizard/BloodWebBoard";
import { characterWeb } from "@/lib/v5/bloodWeb";
import { ClanStainedBackdrop } from "./ClanStainedBackdrop";
import { epithets } from "@/lib/v5/clanGlass";
import { PredatorEmblem } from "@/components/rpg/PredatorEmblem";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import { rollV5RouseCheck } from "@/lib/dice/engine";
import { logDiceRoll } from "@/lib/firebase/dice";
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  ChevronDown,
  Dices,
  Droplet,
  Eye,
  Flame,
  Home,
  Pencil,
  Plus,
  ShieldAlert,
  Trash2,
  X,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import type { CompendiumMode } from "@/components/character/CompendiumDrawer";

const CompendiumDrawer = dynamic(
  () => import("@/components/character/CompendiumDrawer").then((m) => m.CompendiumDrawer),
  { ssr: false }
);
import { BloodTree } from "./BloodTree";
import { WodSymbol } from "@/components/rpg/WodSymbol";
import { getClanSymbolSrc, getDisciplineSymbolSrc } from "@/lib/v5/wodAssets";
import { PowerAccordionRow } from "@/components/character/shared/PowerAccordionRow";
import {VampModal} from "./wizard/V5Poster";
import {NightRituals} from "../v5/NightRituals";
import {NightBoard,SealedNotes} from "../v5/NightBoard";
import {TrackerArtwork} from "../ui/TrackerSymbol";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { useAuth } from "@/components/providers/AuthProvider";
import { DotRating } from "@/components/ui/DotRating";
import { HumanityTracker } from "@/components/ui/HumanityTracker";
import { HungerTracker } from "@/components/ui/HungerTracker";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { ThreeStateTracker } from "@/components/ui/ThreeStateTracker";
import { useToast } from "@/components/ui/ToastProvider";
import { clearActiveCharacter, setActiveCharacter } from "@/lib/dice/activeCharacter";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { useCharacterAutoSave } from "./useCharacterAutoSave";
import { subscribeCampaignMembers } from "@/lib/firebase/campaigns";
import {
  deleteCharacter,
  subscribeCharacter,
  updateCharacter,
} from "@/lib/firebase/characters";
import { getV5PowersByDiscipline, V5_CLAN_COMPENDIUM, V5_PREDATOR_COMPENDIUM } from "@/lib/compendium/vtm-v5";
import { cn } from "@/lib/utils";
import {
  ATTRIBUTE_CATEGORY_LABELS,
  ATTRIBUTES,
  BLOOD_POTENCY_TABLE,
  PREDATOR_TYPES,
  SKILLS,
  V5_CLANS,
  V5_DISCIPLINES,
} from "@/lib/v5/constants";
import {
  applyCharacterTrackerField,
  applyTrackerDelta,
  changeV5Attribute,
  getBloodPotencyInfo,
  getV5RemorsePool,
  getV5SkillPool,
} from "@/lib/v5/rules";
import type {
  AdvantageType,
  AttributeKey,
  CampaignMember,
  CharacterData,
  Discipline,
  DisciplinePower,
  SkillKey,
  TouchstoneStatus,
  V5ActiveResonance,
} from "@/lib/v5/types";


const DEFAULT_ATTR_FOR_V5_SKILL: Record<SkillKey, AttributeKey> = {
  athletics: "dexterity",
  brawl: "strength",
  craft: "intelligence",
  drive: "dexterity",
  firearms: "composure",
  larceny: "dexterity",
  melee: "strength",
  stealth: "dexterity",
  survival: "wits",
  animal_ken: "charisma",
  etiquette: "charisma",
  insight: "wits",
  intimidation: "charisma",
  leadership: "charisma",
  performance: "charisma",
  persuasion: "charisma",
  streetwise: "charisma",
  subterfuge: "manipulation",
  academics: "intelligence",
  awareness: "wits",
  finance: "intelligence",
  investigation: "intelligence",
  medicine: "intelligence",
  occult: "intelligence",
  politics: "intelligence",
  science: "intelligence",
  technology: "intelligence",
};

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function normalizeToken(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function estimateV5PoolFromFormula(
  formula: string,
  character: CharacterData,
  disciplineRating: number
): number {
  const parts = formula
    .split(/\s+(?:vs\.?|contra)\s+/i, 1)[0]
    .replace(/\([^)]*\)/g, "")
    .split("+")
    .map((p) => normalizeToken(p))
    .filter(Boolean);
  if (parts.length === 0) return Math.max(1, disciplineRating);

  let total = 0;
  for (const part of parts) {
    const attr = ATTRIBUTES.find((a) => [a.label, ...(a.aliases ?? [])].some((label) => normalizeToken(label) === part));
    if (attr) {
      total += character.attributes[attr.key] ?? 1;
      continue;
    }
    const skill = SKILLS.find((s) => [s.label, ...(s.aliases ?? [])].some((label) => normalizeToken(label) === part));
    if (skill) {
      total += character.skills[skill.key] ?? 0;
      continue;
    }
    const disc = character.disciplines.find((d) => normalizeToken(d.name) === part);
    if (disc) {
      total += disc.level ?? 0;
      continue;
    }
    const num = Number(part);
    if (Number.isFinite(num) && num > 0) {
      total += Math.trunc(num);
    }
  }
  return Math.max(1, total || disciplineRating);
}

export function CharacterSheet({ characterId }: { characterId: string }) {
  const { campaign, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const router = useRouter();
  const { pushToast } = useToast();

  const [character, setCharacter] = useState<CharacterData | null>(null);
  const [members, setMembers] = useState<CampaignMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [rightTab, setRightTab] = useSheetTab<"skills" | "specialties">("perícias", "skills", ["skills", "specialties"]);
  const [skillCatFilter, setSkillCatFilter] = useState<"all" | "physical" | "social" | "mental">("all");
  const [attributeGroup, setAttributeGroup] = useState<"physical" | "social" | "mental">("physical");
  const [selectedAttr, setSelectedAttr] = useState<AttributeKey | null>(null);
  const [specSkill, setSpecSkill] = useState<SkillKey>("stealth");
  const [specLabel, setSpecLabel] = useState("");
  const [profileEditorOpen, setProfileEditorOpen] = useState(false);
  const [pdf,openPdf] = useState(false);
  const [noir,printNoir] = useState(false);
  useEffect(()=>{
    const query = new URLSearchParams(location.search);
    setProfileEditorOpen(query.has("editar"));
    openPdf(query.has("pdf"));
  },[characterId]);
  function printSheet(dark:boolean){
    openPdf(false);
    printNoir(dark);
    requestAnimationFrame(()=>requestAnimationFrame(()=>window.print()));
  }
  const [disciplinesEditorOpen, setDisciplinesEditorOpen] = useState(false);
  const [portraitEditorOpen, setPortraitEditorOpen] = useState(false);
  const [clanPickerOpen, setClanPickerOpen] = useState(false);
  const [predatorPickerOpen, setPredatorPickerOpen] = useState(false);
  const [embraceOpen, setEmbraceOpen] = useState(false);
  const [specSkillSearch, setSpecSkillSearch] = useState("");
  const [quickRouseBusy, setQuickRouseBusy] = useState(false);
  const [beastEffects, setBeastEffects] = useState(() => {
    if (typeof window === "undefined") return true;
    try { return window.localStorage.getItem("v5-beast-effects") !== "off"; } catch { return true; }
  });
  const [compendium, setCompendium] = useState<{
    open: boolean;
    mode: CompendiumMode;
    initialDiscipline?: string;
    maxLevel?: number;
  }>({ open: false, mode: "powers" });
  const [bpModalOpen, setBpModalOpen] = useState(false);

  // Realtime visual feedback animations
  const [flashEffect, setFlashEffect] = useState<"none" | "damage" | "xp">("none");
  const prevSnapshotRef = useRef<CharacterData | null>(null);

  const canEdit = Boolean(
    character && (isStoryteller || (user && character.userId === user.uid))
  );

  const handleOptimisticPatch = useCallback((patch: Partial<CharacterData>) => {
    setCharacter((prev) => (prev ? { ...prev, ...patch } : prev));
  }, []);

  const { saveState, queuePatch, flushPending, overlay, discard } = useCharacterAutoSave({
    campaignId: campaign.id,
    characterId,
    canEdit: canEdit && character?.id === characterId,
    currentSystemData: character?.systemData,
    onOptimisticPatch: handleOptimisticPatch,
    pushToast,
  });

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

        const prev = prevSnapshotRef.current;
        if (prev) {
          const prevDmg = prev.healthSuperficial + prev.healthAggravated;
          const nextDmg = incoming.healthSuperficial + incoming.healthAggravated;
          const hungerUp = incoming.hunger > prev.hunger;
          const dmgUp = nextDmg > prevDmg;
          const xpUp = incoming.xpCurrent > prev.xpCurrent;

          if (dmgUp || hungerUp) {
            setFlashEffect("damage");
            setTimeout(() => setFlashEffect("none"), 1000);
            if (hungerUp && incoming.hunger >= 5) {
              pushToast({
                title: "A Besta Ruge! Fome 5",
                description: "Sua Fome atingiu o nível máximo.",
                variant: "blood",
              });
            }
          } else if (xpUp) {
            setFlashEffect("xp");
            setTimeout(() => setFlashEffect("none"), 1200);
            pushToast({
              title: `+${incoming.xpCurrent - prev.xpCurrent} XP recebido!`,
              description: `XP disponível agora: ${incoming.xpCurrent}`,
              variant: "xp",
            });
          }
        }

        prevSnapshotRef.current = incoming;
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

  const [arrivalFor, setArrivalFor] = useState<string>();
  const hasCharacter = character?.id === characterId;
  useLayoutEffect(() => {
    if (loading || !hasCharacter) return;
    const url = new URL(window.location.href);
    if (url.searchParams.get("despertar") !== "1") return;
    setArrivalFor(characterId);
    url.searchParams.delete("despertar");
    window.history.replaceState(window.history.state, "", url);
  }, [characterId, hasCharacter, loading]);

  useEffect(() => {
    if (!character) return;
    setActiveCharacter({
      id: character.id,
      campaignId: campaign.id,
      name: character.name,
      system: "vtm_v5",
      v5Hunger: character.hunger,
      v5BloodPotency: character.bloodPotency,
      v5WillpowerFree: Math.max(
        0,
        character.willpowerMax - character.willpowerSuperficial - character.willpowerAggravated
      ),
    });
  }, [character, campaign.id]);

  useEffect(() => {
    return () => {
      clearActiveCharacter(characterId);
    };
  }, [characterId]);

  const handleDeleteCharacter = async () => {
    if (!character || !canEdit) return;
    if (window.prompt(`Digite o nome da ficha para excluir “${character.name}”.`) !== character.name) {
      return;
    }
    try {
      await deleteCharacter(campaign.id, character.id);
      pushToast({ title: "Ficha excluída", variant: "info" });
      router.replace(`/c/${campaign.id}/characters`);
    } catch (err) {
      pushToast({
        title: "Erro ao excluir",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-6 sm:px-6">
        <div className="h-44 animate-pulse rounded-[var(--radius-card)] border border-[#2a2a2e] bg-[#161618]" />
        <div className="h-96 animate-pulse rounded-[var(--radius-card)] border border-[#2a2a2e] bg-[#161618]" />
      </div>
    );
  }

  if (!character) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <p className="font-display text-xl text-[var(--text-primary)]">Ficha não encontrada</p>
        <Link
          href={`/c/${campaign.id}/characters`}
          className="mt-4 inline-flex items-center gap-2 text-sm text-red-400 hover:text-red-300"
        >
          <ArrowLeft className="h-4 w-4" /> Voltar para Fichas
        </Link>
      </div>
    );
  }

  const bpInfo = getBloodPotencyInfo(character.bloodPotency);
  const havenDots = character.advantages.find(item => item.name === "Refúgio")?.dots ?? 0;
  const havenPlan = resolveHavenPlan(havenDots,
    typeof character.systemData?.havenSite === "string" ? character.systemData.havenSite : "");
  const havenName = typeof character.systemData?.havenName === "string" ? character.systemData.havenName : "";
  const embrace = typeof character.systemData?.embrace === "string" ? character.systemData.embrace : "";
  const sireClan = typeof character.systemData?.sireClan === "string" ? character.systemData.sireClan : "";
  const embraceMemory = typeof character.systemData?.embraceMemory === "string" ? character.systemData.embraceMemory : "";
  const deathMark = typeof character.systemData?.deathMark === "string" ? character.systemData.deathMark : "";
  const sect = typeof character.systemData?.sealedSect === "string" && character.systemData.sealedSect
    ? character.systemData.sealedSect
    : typeof character.systemData?.sect === "string" ? character.systemData.sect : "";
  const faction = typeof character.systemData?.faction === "string" ? character.systemData.faction : "";
  const bloodAge = typeof character.systemData?.age === "string" ? character.systemData.age : "";
  const statusRank = typeof character.systemData?.status === "number"
    ? character.systemData.status
    : (character.advantages.find((a) => a.name === "Status")?.dots ?? 0);
  const tenets = Array.isArray(character.systemData?.tenets)
    ? (character.systemData.tenets as string[]).filter(Boolean)
    : [];
  const blushOfLife = character.systemData?.blushOfLife === true;
  const activeResonance = (character.systemData?.activeResonance && typeof character.systemData.activeResonance === "object"
    ? character.systemData.activeResonance as V5ActiveResonance
    : null);
  const clanCompendium = V5_CLAN_COMPENDIUM.find((c) => c.name === character.clan);
  const effectiveCanEdit = canEdit;
  const willpowerAvailable = Math.max(
    0,
    character.willpowerMax - character.willpowerSuperficial - character.willpowerAggravated
  );

  // Use the latest optimistic values so rapid +/- clicks never overwrite each other.
  const currentCharacter = overlay(character);

  const patchSystemData = (fields: Record<string, unknown>, immediate = true) => {
    queuePatch(
      {
        systemData: {
          ...(currentCharacter.systemData ?? {}),
          ...fields,
        },
      },
      immediate
    );
  };

  const toggleBeastEffects = () => {
    setBeastEffects(!beastEffects);
    try { localStorage.setItem("v5-beast-effects", beastEffects ? "off" : "on"); } catch { /* preferência temporária */ }
    window.dispatchEvent(new CustomEvent("v5-street",{detail:!beastEffects}));
  };

  const runQuickRouse = async (
    kind: "blush" | "mend" | "rouse",
    customLabel?: string
  ) => {
    if (!canEdit || quickRouseBusy) return;
    setQuickRouseBusy(true);
    try {
      const res = rollV5RouseCheck();
      const label =
        customLabel ??
        (kind === "blush"
          ? "Rubor da Vida"
          : kind === "mend"
            ? "Curar Dano Superficial"
            : "Checagem de Sangue Rápida");

      if (user) {
        await logDiceRoll(campaign.id, {
          rollerUid: user.uid,
          rollerName: character.name,
          system: "vtm_v5",
          rollType: "v5_rouse",
          label,
          summary: res.summary,
          details: { characterId, die: res.die, passed: res.passed, quickAction: kind },
          outcome: res.passed ? "success" : "failure",
        });
      }

      const patch: Partial<CharacterData> = {};
      if (!res.passed) {
        patch.hunger = Math.min(5, currentCharacter.hunger + 1);
      }
      if (kind === "blush") {
        patch.systemData = {
          ...(currentCharacter.systemData ?? {}),
          blushOfLife: !blushOfLife,
        };
      } else if (kind === "mend") {
        const mendMatch = /\d+/.exec(bpInfo.mending);
        const mendAmount = mendMatch ? Number(mendMatch[0]) : 1;
        if (currentCharacter.healthSuperficial > 0) {
          patch.healthSuperficial = Math.max(0, currentCharacter.healthSuperficial - mendAmount);
        }
      }
      if (Object.keys(patch).length > 0) {
        queuePatch(patch, true);
      }

      pushToast({
        title: `${label}: ${res.passed ? "Sucesso" : "+1 Fome"} (${res.die})`,
        description: res.summary,
        variant: res.passed ? "success" : "blood",
      });
    } catch (err) {
      pushToast({
        title: "Erro na Checagem de Sangue",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setQuickRouseBusy(false);
    }
  };

  const handleTrackerQuickDelta = (
    target: "health" | "willpower",
    kind: "superficial" | "aggravated",
    delta: number
  ) => {
    if (!canEdit) return;
    const field =
      target === "health"
        ? kind === "superficial"
          ? "health_superficial"
          : "health_aggravated"
        : kind === "superficial"
          ? "willpower_superficial"
          : "willpower_aggravated";
    const patch = applyCharacterTrackerField(currentCharacter, field, delta);
    queuePatch(patch, true);
  };

  const handleTrackerBoxClick = (
    target: "health" | "willpower",
    currentState: "empty" | "superficial" | "aggravated"
  ) => {
    if (!canEdit) return;
    if (target === "health") {
      if (currentState === "empty") {
        const next = applyTrackerDelta(
          currentCharacter.healthSuperficial,
          currentCharacter.healthAggravated,
          currentCharacter.healthMax,
          1,
          "superficial"
        );
        queuePatch(
          { healthSuperficial: next.superficial, healthAggravated: next.aggravated },
          true
        );
      } else if (currentState === "superficial") {
        queuePatch(
          {
            healthSuperficial: Math.max(0, currentCharacter.healthSuperficial - 1),
            healthAggravated: Math.min(currentCharacter.healthMax, currentCharacter.healthAggravated + 1),
          },
          true
        );
      } else {
        queuePatch(
          { healthAggravated: Math.max(0, currentCharacter.healthAggravated - 1) },
          true
        );
      }
    } else {
      if (currentState === "empty") {
        const next = applyTrackerDelta(
          currentCharacter.willpowerSuperficial,
          currentCharacter.willpowerAggravated,
          currentCharacter.willpowerMax,
          1,
          "superficial"
        );
        queuePatch(
          {
            willpowerSuperficial: next.superficial,
            willpowerAggravated: next.aggravated,
          },
          true
        );
      } else if (currentState === "superficial") {
        queuePatch(
          {
            willpowerSuperficial: Math.max(0, currentCharacter.willpowerSuperficial - 1),
            willpowerAggravated: Math.min(
              currentCharacter.willpowerMax,
              currentCharacter.willpowerAggravated + 1
            ),
          },
          true
        );
      } else {
        queuePatch(
          { willpowerAggravated: Math.max(0, currentCharacter.willpowerAggravated - 1) },
          true
        );
      }
    }
  };

  const stripParens = (s: string) => s.replace(/\s*\([^)]*\)/g, "");
  const predatorCompendium = V5_PREDATOR_COMPENDIUM.find(
    (p) =>
      normalizeToken(p.name) === normalizeToken(character.predatorType || "") ||
      normalizeToken(stripParens(p.name)) === normalizeToken(stripParens(character.predatorType || ""))
  );
  const selectedAttrDef = selectedAttr
    ? ATTRIBUTES.find((a) => a.key === selectedAttr)
    : null;

  const openGlobalDice = () =>
    requestDiceRoll({
      label: `Parada de ${character.name}`,
      characterId: character.id,
      characterName: character.name,
      v5Pool: 4,
      v5Hunger: character.hunger,
      v5HumanityImpaired: character.humanityImpaired ?? false,
      v5BloodPotency: character.bloodPotency,
      v5WillpowerAvailable: willpowerAvailable,
    });

  const identity = (
    <div className="nv-identity">
      {/* Identidade Compacta com DNA do Vitral */}
      <section className="relative overflow-hidden rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)]/85 p-3">
        <ClanStainedBackdrop clan={character.clan} />
        <div className="relative z-10 flex items-start gap-3">
          <div className="v5-polaroid relative shrink-0">
            <PortraitFrame />
            {character.avatarUrl ? (
              <img
                src={character.avatarUrl}
                alt={character.name}
                className="rpg-portrait h-[68px] w-[68px] rounded-[var(--radius-control)] border border-[var(--border)] object-cover"
              />
            ) : (
              <div className="v5-eclipse-avatar h-[68px] w-[68px] rounded-[var(--radius-control)] border border-[var(--border)]">
                <span className="text-xl font-bold">
                  {character.name.slice(0, 2).toUpperCase()}
                </span>
              </div>
            )}
            <span
              title={`${character.generation}ª Geração`}
              className="font-mono-num absolute -bottom-1.5 -right-1.5 flex h-6 min-w-[24px] items-center justify-center rounded-[var(--radius-badge)] border border-[var(--border-strong)] bg-[var(--bg-base)] px-1 text-[11px] font-bold text-[var(--accent-muted)] shadow"
            >
              {character.generation}ª
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-1.5">
              <div className="flex min-w-0 items-center gap-1.5">
                <h1 className="nv-name font-display text-lg font-bold text-[var(--text-primary)]">
                  {character.name}
                </h1>
              </div>
              {canEdit ? (
                <button
                  type="button"
                  onClick={() => setProfileEditorOpen((v) => !v)}
                  aria-expanded={profileEditorOpen}
                  title={profileEditorOpen ? "Fechar detalhes da ficha" : "Editar perfil da ficha"}
                  className={cn(
                    "nv-edit no-print flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--radius-control)]",
                    profileEditorOpen ? "btn-accent" : "btn-ghost-glass"
                  )}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>
            <p className="text-xs text-[var(--text-secondary)]">
                <WodSymbol
                  src={getClanSymbolSrc(character.clan)}
                  alt={character.clan}
                  className="inline-block h-4 w-4 shrink-0 text-[var(--accent-muted)]"
                />
              {character.clan} · {character.predatorType || "Sem Predador"}
            </p>
            <div className="mt-1.5 flex flex-wrap gap-1">
              <button
                type="button"
                onClick={() => setBpModalOpen(true)}
                className="v5-meta-pill"
              >
                Pot. Sangue {character.bloodPotency}
              </button>
              <span className="v5-meta-pill nv-surge-badge text-[var(--text-muted)]">
                Surto {bpInfo.bloodSurge}
              </span>
              <span className="v5-meta-pill border-[#b8863b]/45 bg-[#2a1f10]/55 text-[#f0d8a8]">
                XP {character.xpCurrent}
              </span>
              {blushOfLife && (
                <span className="v5-meta-pill border-[#b81d30]/60 bg-[#3a0b14] text-[#ffd4d6]">
                  Rubor ativo
                </span>
              )}
            </div>
          </div>
        </div>

        {profileEditorOpen && canEdit ? (
          <div className="relative z-10 mt-2.5 space-y-2.5 border-t border-[var(--border)] pt-2.5">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setPortraitEditorOpen((v) => !v)}
                className="btn-ghost-glass inline-flex min-h-[32px] items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 text-[11px] font-medium"
              >
                <Pencil className="h-3 w-3" />
                {portraitEditorOpen ? "Fechar retrato" : "Alterar retrato"}
              </button>
            </div>
            {portraitEditorOpen ? (
              <ImageUpload
                label=""
                value={character.avatarUrl}
                onChange={(nextUrl) => queuePatch({ avatarUrl: nextUrl }, true)}
                placeholder="URL do retrato..."
                aspect={1}
              />
            ) : null}
            <div className="grid grid-cols-2 gap-2">
              <FieldInput
                label="Nome"
                value={character.name}
                disabled={!effectiveCanEdit}
                onChange={(v) => queuePatch({ name: v })}
                bold
              />
              <FieldInput
                label="Conceito"
                value={character.concept}
                disabled={!effectiveCanEdit}
                onChange={(v) => queuePatch({ concept: v })}
              />
              <FieldInput
                label="Senhor"
                value={character.sire}
                disabled={!effectiveCanEdit}
                onChange={(v) => queuePatch({ sire: v })}
              />
              <div className="grid grid-cols-2 gap-1.5">
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-[var(--text-muted)] uppercase">
                    Ger.
                  </label>
                  <input
                    type="number"
                    min={4}
                    max={16}
                    value={character.generation}
                    onChange={(e) =>
                      queuePatch({
                        generation: Math.max(4, Math.min(16, Number(e.target.value) || 13)),
                      })
                    }
                    className="input-dark font-mono-num min-h-[38px] w-full rounded-[var(--radius-control)] px-2 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-semibold text-[var(--text-muted)] uppercase">
                    Pot.
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={10}
                    value={character.bloodPotency}
                    onChange={(e) =>
                      queuePatch({
                        bloodPotency: Math.max(0, Math.min(10, Number(e.target.value) || 0)),
                      })
                    }
                    className="input-dark font-mono-num min-h-[38px] w-full rounded-[var(--radius-control)] px-2 text-xs"
                  />
                </div>
              </div>
              <FieldInput
                label="Ambição"
                value={character.ambition}
                disabled={!effectiveCanEdit}
                onChange={(v) => queuePatch({ ambition: v })}
              />
              <FieldInput
                label="Desejo"
                value={character.desire}
                disabled={!effectiveCanEdit}
                onChange={(v) => queuePatch({ desire: v })}
              />
            </div>

            {/* Seletor visual de Clã (zero <select>) */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                  Clã
                </span>
                <button
                  type="button"
                  onClick={() => setClanPickerOpen((v) => !v)}
                  className="btn-ghost-glass inline-flex min-h-8 items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 text-xs"
                >
                  <WodSymbol src={getClanSymbolSrc(character.clan)} className="h-4 w-4 text-[var(--accent-muted)]" />
                  <span>{character.clan}</span>
                  <ChevronDown className={cn("h-3 w-3 transition-transform", clanPickerOpen && "rotate-180")} />
                </button>
              </div>
              {clanPickerOpen && (
                <div className="grid grid-cols-2 gap-1 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/90 p-2">
                  {V5_CLANS.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      aria-pressed={character.clan === c.name}
                      onClick={() => {
                        queuePatch({ clan: c.name }, true);
                        setClanPickerOpen(false);
                      }}
                      className={cn(
                        "flex min-h-8 items-center gap-1.5 rounded-[var(--radius-control)] border px-2 text-left text-[11px] transition",
                        character.clan === c.name
                          ? "border-[var(--accent)] bg-[var(--accent)]/20 font-semibold text-[var(--text-primary)]"
                          : "border-transparent text-[var(--text-secondary)] hover:bg-white/5"
                      )}
                    >
                      <WodSymbol src={getClanSymbolSrc(c.name)} className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{c.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Seletor visual de Predador (zero <select>) */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                  Predador
                </span>
                <button
                  type="button"
                  onClick={() => setPredatorPickerOpen((v) => !v)}
                  className="btn-ghost-glass inline-flex min-h-8 items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 text-xs"
                >
                  <PredatorEmblem name={character.predatorType || "Outro"} />
                  <span className="max-w-[140px] truncate">{character.predatorType || "Definir"}</span>
                  <ChevronDown className={cn("h-3 w-3 transition-transform", predatorPickerOpen && "rotate-180")} />
                </button>
              </div>
              {predatorPickerOpen && (
                <div className="grid grid-cols-2 gap-1 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/90 p-2">
                  {PREDATOR_TYPES.map((p) => (
                    <button
                      key={p}
                      type="button"
                      aria-pressed={character.predatorType === p}
                      onClick={() => {
                        queuePatch({ predatorType: p }, true);
                        setPredatorPickerOpen(false);
                      }}
                      className={cn(
                        "flex min-h-8 items-center gap-1.5 rounded-[var(--radius-control)] border px-2 text-left text-[11px] transition",
                        character.predatorType === p
                          ? "border-[var(--accent)] bg-[var(--accent)]/20 font-semibold text-[var(--text-primary)]"
                          : "border-transparent text-[var(--text-secondary)] hover:bg-white/5"
                      )}
                    >
                      <span className="truncate">{stripParens(p)}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Seita rápida */}
            <div className="space-y-1">
              <span className="text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                Seita
              </span>
              <div className="flex flex-wrap gap-1">
                {["Camarilla", "Anarquistas", "Independente", "Autarca"].map((s) => (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={sect === s}
                    onClick={() => patchSystemData({ sect: s, sealedSect: s })}
                    className={cn(
                      "rounded-[var(--radius-control)] border px-2 py-1 text-[11px] transition",
                      sect === s
                        ? "border-[var(--accent)] bg-[var(--accent)]/20 font-semibold text-[var(--text-primary)]"
                        : "border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1 text-[11px]">
              <label className="flex items-center gap-1 text-[var(--text-muted)]">
                XP:
                <input
                  type="number"
                  min={0}
                  value={character.xpCurrent}
                  onChange={(e) =>
                    queuePatch({ xpCurrent: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className="input-dark font-mono-num w-16 rounded px-1.5 py-0.5 text-center text-amber-300"
                />
              </label>
            </div>
          </div>
        ) : null}
      </section>

      {/* Vitais */}
      <ThreeStateTracker
        label="Vitalidade"
        variant="health"
        compact
        max={character.healthMax}
        superficial={character.healthSuperficial}
        aggravated={character.healthAggravated}
        disabled={!canEdit}
        onBoxClick={(_idx, state) => handleTrackerBoxClick("health", state)}
        onQuickDelta={(kind, delta) => handleTrackerQuickDelta("health", kind, delta)}
      />

      <ThreeStateTracker
        label="Força de Vontade"
        variant="willpower"
        compact
        max={character.willpowerMax}
        superficial={character.willpowerSuperficial}
        aggravated={character.willpowerAggravated}
        disabled={!canEdit}
        onBoxClick={(_idx, state) => handleTrackerBoxClick("willpower", state)}
        onQuickDelta={(kind, delta) => handleTrackerQuickDelta("willpower", kind, delta)}
      />

      {/* Humanidade & Manchas */}
      <HumanityTracker
        humanity={currentCharacter.humanity}
        stains={currentCharacter.stains}
        disabled={!canEdit}
        compact
        humanityImpaired={currentCharacter.humanityImpaired}
        onAdjust={(field, delta) => {
          const patch = applyCharacterTrackerField(currentCharacter, field, delta);
          if (Object.keys(patch).length > 0) {
            queuePatch(patch, true);
          }
        }}
        onRollRemorse={() =>
          requestDiceRoll({
            label: "Teste de Remorso",
            characterId: character.id,
            characterName: character.name,
            v5Mode: "Remorso",
            v5Pool: getV5RemorsePool(currentCharacter.humanity, currentCharacter.stains),
            v5Hunger: 0,
            v5BloodPotency: currentCharacter.bloodPotency,
            v5WillpowerAvailable: willpowerAvailable,
            autoRoll: true,
          })
        }
      />


    </div>
  );
  const bane = <>
      <details className="v5-disclosure">
        <summary>Perdição · Severidade {bpInfo.baneSeverity}</summary>
        <div className="v5-disclosure-body">{clanCompendium?.bane}</div>
      </details>
  </>;
  const biography = <div className="space-y-3">
            {(character.concept || sect) && (
              <p className="mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
                {[character.concept, sect].filter(Boolean).join(" · ")}
              </p>
            )}
            {(character.sire || sireClan) && <p className="mt-1 text-xs text-[var(--text-secondary)]">
              Senhor · {character.sire || "Desconhecido"}{sireClan && " · " + sireClan}
            </p>}
            {embrace && (
              embraceMemory ? (
                <div className="mt-1 text-xs text-[var(--text-secondary)]">
                  <button
                    type="button"
                    aria-expanded={embraceOpen}
                    onClick={() => setEmbraceOpen((v) => !v)}
                    className="inline-flex items-center gap-1 text-left hover:text-[var(--text-primary)]"
                  >
                    <span>Abraço · {embrace}</span>
                    <ChevronDown className={cn("h-3 w-3 transition-transform", embraceOpen && "rotate-180")} />
                  </button>
                  {embraceOpen && (
                    <p className="mt-1 whitespace-pre-wrap break-words rounded border border-[var(--border)] bg-[var(--bg-base)]/75 p-2 text-[11px]">
                      {embraceMemory}
                    </p>
                  )}
                </div>
              ) : <p className="mt-1 text-xs text-[var(--text-secondary)]">Abraço · {embrace}</p>
            )}
            {deathMark && (
              <p className="mt-1 break-words text-xs text-[var(--text-secondary)]">Marca da Morte · {deathMark}</p>
            )}
          <SheetTabs
            name="Dossiê do clã"
            pages={[
              {
                id: "clan",
                label: "Linhagem",
                content: (
                  <div className="relative overflow-hidden rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/80 p-4">
                    <ClanStainedBackdrop clan={character.clan} />
                    <div className="relative z-10 space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <WodSymbol
                            src={getClanSymbolSrc(character.clan)}
                            alt={character.clan}
                            className="h-8 w-8 text-[var(--accent-muted)]"
                          />
                          <div>
                            <h3 className="font-display text-base font-bold text-[var(--text-primary)]">
                              Clã {character.clan}
                            </h3>
                            {epithets[character.clan] && (
                              <p className="text-[11px] italic text-[var(--accent-muted)]">
                                {epithets[character.clan]}
                              </p>
                            )}
                          </div>
                        </div>
                        {clanCompendium && (
                          <div className="flex flex-wrap gap-1">
                            {clanCompendium.disciplines.map((d) => (
                              <span
                                key={d}
                                className="rounded-full border border-[var(--border)] bg-[var(--bg-surface)]/80 px-2 py-0.5 text-[10px] text-[var(--text-secondary)]"
                              >
                                {d}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      {clanCompendium ? (
                        <div className="grid gap-2 pt-1 sm:grid-cols-2">
                          <div className="rounded-[var(--radius-control)] border border-red-900/40 bg-red-950/20 p-2.5">
                            <p className="font-semibold text-red-300">Perdição</p>
                            <p className="mt-1 leading-relaxed text-[var(--text-secondary)]">
                              {clanCompendium.bane}
                            </p>
                          </div>
                          <div className="rounded-[var(--radius-control)] border border-amber-900/40 bg-amber-950/20 p-2.5">
                            <p className="font-semibold text-amber-300">Compulsão</p>
                            <p className="mt-1 leading-relaxed text-[var(--text-secondary)]">
                              {clanCompendium.compulsion}
                            </p>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  </div>
                ),
              },
              {
                id: "hunt",
                label: "Predador",
                content: (
                  <div className="space-y-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/75 p-4">
                    <div className="flex items-center gap-2">
                      <PredatorEmblem name={character.predatorType || "Outro"} />
                      <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                        Predador: {predatorCompendium?.name || character.predatorType || "Não definido"}
                      </h3>
                    </div>
                    {predatorCompendium ? (
                      <>
                        <p className="leading-relaxed text-[var(--text-secondary)]">
                          {predatorCompendium.summary}
                        </p>
                        <p className="text-[11px] text-[var(--text-muted)]">
                          Disciplinas sugeridas: {predatorCompendium.disciplineOptions.join(" · ")}
                          {predatorCompendium.grantsAdvantages.length > 0
                            ? ` · Vantagens: ${predatorCompendium.grantsAdvantages.map((a) => a.name).join(", ")}`
                            : ""}
                        </p>
                      </>
                    ) : (
                      <p className="text-[var(--text-muted)]">
                        {character.predatorType
                          ? "Predador personalizado ou de suplemento."
                          : "Nenhum Tipo de Predador selecionado ainda."}
                      </p>
                    )}
                  </div>
                ),
              },
              {
                id: "court",
                label: "Política",
                content: (
                  <div className="space-y-2.5 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/75 p-4">
                    <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                      Corte, Seita & Culto
                    </h3>
                    {profileEditorOpen && canEdit ? (
                      <div className="space-y-2">
                        <div>
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                            Seita
                          </span>
                          <div className="mt-1 flex flex-wrap gap-1">
                            {["Camarilla", "Anarquistas", "Independente", "Autarca"].map((s) => (
                              <button
                                key={s}
                                type="button"
                                aria-pressed={sect === s}
                                onClick={() => patchSystemData({ sect: s, sealedSect: s })}
                                className={cn(
                                  "rounded-[var(--radius-control)] border px-2 py-1 text-[11px]",
                                  sect === s
                                    ? "border-[var(--accent)] bg-[var(--accent)]/20 font-semibold text-[var(--text-primary)]"
                                    : "border-[var(--border)] text-[var(--text-muted)]",
                                )}
                              >
                                {s}
                              </button>
                            ))}
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <FieldInput
                            label="Culto / Facção"
                            value={faction}
                            disabled={!effectiveCanEdit}
                            onChange={(v) => patchSystemData({ faction: v }, false)}
                          />
                          <div className="space-y-1">
                            <label className="text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                              Status na Cidade
                            </label>
                            <div className="flex gap-1 pt-1">
                              {[0, 1, 2, 3, 4, 5].map((n) => (
                                <button
                                  key={n}
                                  type="button"
                                  aria-pressed={statusRank === n}
                                  onClick={() => patchSystemData({ status: n })}
                                  className={cn(
                                    "font-mono-num h-8 w-8 rounded-[var(--radius-control)] border text-xs font-bold",
                                    statusRank === n
                                      ? "border-[var(--accent)] bg-[var(--accent)]/25 text-[var(--text-primary)]"
                                      : "border-[var(--border)] text-[var(--text-muted)]",
                                  )}
                                >
                                  {n}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <dl className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <dt className="text-[10px] uppercase text-[var(--text-muted)]">Seita</dt>
                          <dd className="font-semibold text-[var(--text-primary)]">
                            {sect || "Não declarada"}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[10px] uppercase text-[var(--text-muted)]">Status na Cidade</dt>
                          <dd className="font-mono-num font-semibold text-amber-200">
                            {"●".repeat(statusRank)}
                            {"○".repeat(Math.max(0, 5 - statusRank))} ({statusRank})
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[10px] uppercase text-[var(--text-muted)]">Culto / Facção</dt>
                          <dd className="text-[var(--text-secondary)]">{faction || "Nenhum / Ortodoxo"}</dd>
                        </div>
                        <div>
                          <dt className="text-[10px] uppercase text-[var(--text-muted)]">Idade no Sangue</dt>
                          <dd className="text-[var(--text-secondary)]">
                            {bloodAge || `${character.generation}ª Geração`}
                          </dd>
                        </div>
                      </dl>
                    )}
                  </div>
                ),
              },
              {
                id: "story",
                label: "História",
                content: (
                  <div className="space-y-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/75 p-4">
                    <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                      Ambição, Desejo & História do Abraço
                    </h3>
                    {profileEditorOpen && canEdit ? (
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        <FieldInput
                          label="Ambição"
                          value={character.ambition}
                          disabled={!effectiveCanEdit}
                          onChange={(v) => queuePatch({ ambition: v })}
                        />
                        <FieldInput
                          label="Desejo"
                          value={character.desire}
                          disabled={!effectiveCanEdit}
                          onChange={(v) => queuePatch({ desire: v })}
                        />
                        <FieldInput
                          label="Senhor (Sire)"
                          value={character.sire}
                          disabled={!effectiveCanEdit}
                          onChange={(v) => queuePatch({ sire: v })}
                        />
                        <FieldInput
                          label="Clã do Senhor"
                          value={sireClan}
                          disabled={!effectiveCanEdit}
                          onChange={(v) => patchSystemData({ sireClan: v }, false)}
                        />
                        <FieldInput
                          label="Circunstância do Abraço"
                          value={embrace}
                          disabled={!effectiveCanEdit}
                          onChange={(v) => patchSystemData({ embrace: v }, false)}
                        />
                        <FieldInput
                          label="Marca da Morte"
                          value={deathMark}
                          disabled={!effectiveCanEdit}
                          onChange={(v) => patchSystemData({ deathMark: v }, false)}
                        />
                        <div className="space-y-1 sm:col-span-2">
                          <label className="text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                            Lembrança do Abraço
                          </label>
                          <textarea
                            rows={3}
                            value={embraceMemory}
                            onChange={(e) => patchSystemData({ embraceMemory: e.target.value }, false)}
                            placeholder="O que aconteceu na noite em que você morreu e despertou..."
                            className="input-dark w-full rounded-[var(--radius-control)] p-2.5 text-xs"
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div className="rounded-[var(--radius-control)] border border-amber-500/25 bg-amber-950/15 p-2.5">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-amber-300">
                            Ambição
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--text-primary)]">
                            {character.ambition || "Não definida"}
                          </p>
                        </div>
                        <div className="rounded-[var(--radius-control)] border border-rose-500/25 bg-rose-950/15 p-2.5">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-rose-300">
                            Desejo
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--text-primary)]">
                            {character.desire || "Não definido"}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                            Senhor & Linhagem
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                            {character.sire || "Desconhecido"}
                            {sireClan ? ` (${sireClan})` : ""}
                          </p>
                        </div>
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                            Marca da Morte
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                            {deathMark || "Nenhuma marca registrada"}
                          </p>
                        </div>
                        <div className="sm:col-span-2">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                            Circunstância do Abraço {embrace ? `· ${embrace}` : ""}
                          </p>
                          <p className="mt-0.5 whitespace-pre-wrap text-xs leading-relaxed text-[var(--text-secondary)]">
                            {embraceMemory ||
                              (embrace
                                ? "Sem lembrança detalhada registrada."
                                : "História do Abraço não registrada.")}
                          </p>
                        </div>
                        {tenets.length > 0 && (
                          <div className="sm:col-span-2 border-t border-[var(--border)] pt-2">
                            <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                              Princípios Pessoais
                            </p>
                            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-xs text-[var(--text-secondary)]">
                              {tenets.map((t, idx) => (
                                <li key={idx}>{t}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ),
              },
            ]}
          />{" "}
  </div>;
  const vitae = <>
    {character.hunger>=4&&<aside className="nb-whisper"><b>Frenesi iminente</b>{character.hunger===5?"O coração deles tá alto demais.":"Só um gole."}</aside>}
      {/* Fome + Ações Rápidas de Vitae + Ressonância */}
      <div
        data-hunger-level={character.hunger}
        className={cn(
          "v5-hunger-card space-y-2 rounded-[var(--radius-control)] border bg-[var(--bg-surface)]/80 p-2.5",
          character.hunger >= 4 ? "border-red-600/75" : character.hunger === 3 ? "border-red-800/60" : "border-[var(--border)]"
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Droplet className="h-3.5 w-3.5 text-[#b81d30]" />
            <span className="font-mono-num text-[11px] font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
              Fome ({character.hunger}/5)
            </span>
          </div>
          <button
            type="button"
            disabled={!canEdit}
            onClick={() =>
              requestDiceRoll({
                label: "Teste de Sangue (Rouse Check)",
                characterId: character.id,
                characterName: character.name,
                v5Mode: "Despertar o Sangue",
                v5Hunger: character.hunger,
                v5BloodPotency: character.bloodPotency,
                v5WillpowerAvailable: willpowerAvailable,
              })
            }
            className="v5-btn-secondary min-h-8 max-sm:min-h-11 px-2.5 text-[11px]"
          >
            <Droplet className="h-3 w-3 text-[#b81d30]" /> Tecelão
          </button>
        </div>
        <HungerTracker
          artwork={<BloodDrop />}
          value={character.hunger}
          disabled={!canEdit}
          showMaxBadge={false}
          onChange={(next) => queuePatch({ hunger: next }, true)}
        />
        {canEdit && (
          <div className="nv-rites grid grid-cols-3 gap-1.5 pt-0.5">
            <button
              type="button"
              disabled={quickRouseBusy}
              aria-pressed={blushOfLife}
              onClick={() => void runQuickRouse("blush")}
              title="Rubor da Vida (1 Checagem de Sangue)"
              className="v5-btn-secondary min-h-9 max-sm:min-h-11 px-2 text-[11px]"
            >
              <RiteMark name="blush" />
              <span className="truncate">Rubor</span>
            </button>
            <button
              type="button"
              disabled={quickRouseBusy || currentCharacter.healthSuperficial <= 0}
              onClick={() => void runQuickRouse("mend")}
              title={`Curar Dano Superficial (${bpInfo.mending})`}
              className="v5-btn-secondary min-h-9 max-sm:min-h-11 px-2 text-[11px]"
            >
              <RiteMark name="mend" />
              <span className="truncate">Curar</span>
            </button>
            <button
              type="button"
              disabled={quickRouseBusy}
              onClick={() => void runQuickRouse("rouse")}
              title="Rouse Check rápido (1d10 direto)"
              className="v5-btn-risk min-h-9 max-sm:min-h-11 px-2 text-[11px]"
            >
              <RiteMark name="rouse" />
              <span className="truncate">Inflamar</span>
            </button>
          </div>
        )}

        {/* Slot de Ressonância de Sangue Ativa */}
        <div className="flex items-center justify-between gap-2 rounded-[var(--radius-control)] border border-white/10 bg-[var(--bg-base)]/75 px-2.5 py-1.5 text-[11px]">
          {activeResonance ? (
            <>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold text-rose-200">
                  {activeResonance.humor} · {activeResonance.intensity}
                </p>
                <p className="truncate text-[10px] text-[var(--text-muted)]">
                  {activeResonance.disciplines} {activeResonance.bonus ? `· ${activeResonance.bonus}` : ""}
                </p>
              </div>
              {canEdit && (
                <button
                  type="button"
                  aria-label="Limpar ressonância ativa"
                  onClick={() => patchSystemData({ activeResonance: null })}
                  className="shrink-0 rounded p-1 text-[var(--text-muted)] hover:text-red-300"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </>
          ) : (
            <>
              <span className="text-[10px] text-[var(--text-muted)]">Sem ressonância ativa</span>
              <button
                type="button"
                disabled={!canEdit}
                onClick={() =>
                  requestDiceRoll({
                    label: "Oráculo de Ressonância",
                    characterId: character.id,
                    characterName: character.name,
                    v5Hunger: character.hunger,
                    v5BloodPotency: character.bloodPotency,
                    v5WillpowerAvailable: willpowerAvailable,
                    v5OpenOracle: true,
                  })
                }
                className="shrink-0 text-[10px] font-semibold text-[var(--accent-muted)] hover:underline"
              >
                Sortear no Oráculo
              </button>
            </>
          )}
        </div>
      </div>

      {canEdit && (
        <button type="button" className="v5-btn-risk nv-surge w-full"
          onClick={() => requestDiceRoll({ label: "Impulso de Sangue", characterId, v5Surge: true })}>
          <span>Impulso de Sangue · {bpInfo.bloodSurge}</span>
        </button>
      )}
  </>;
  const powers = (
        <div className="space-y-3">
          {effectiveCanEdit ? (
            <div className="nv-power-edit flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDisciplinesEditorOpen((v) => !v)}
                className="btn-ghost-glass inline-flex min-h-8 items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 text-[11px] font-medium"
              >
                <Pencil className="h-3 w-3" />
                {disciplinesEditorOpen ? "Voltar à Árvore de Sangue" : "Editar disciplinas e poderes"}
              </button>
            </div>
          ) : null}

          {!effectiveCanEdit || !disciplinesEditorOpen ? (
            <BloodTree
              character={character}
              canEdit={canEdit}
              onRoll={(disc, name, pool) => rollDisciplinePower(character, disc, name, pool)}
              onRouse={(label) => void runQuickRouse("rouse", label)}
              onCompendium={() => setCompendium({ open: true, mode: "powers" })}
            />
          ) : (
            <DisciplinesTab
              character={character}
              disciplines={character.disciplines}
              canEdit={effectiveCanEdit}
              onChange={(disciplines) => queuePatch({ disciplines }, true)}
              onOpenCompendium={(disciplineName, level) =>
                setCompendium({
                  open: true,
                  mode: "powers",
                  initialDiscipline: disciplineName,
                  maxLevel: level,
                })
              }
            />
          )}
        </div>
  );
  const background = (pillars:boolean) => (
        <AdvantagesAndTouchstonesTab pillars={pillars}
          advantages={character.advantages}
          touchstones={character.touchstones}
          canEdit={canEdit}
          editMode={effectiveCanEdit}
          onAdvantagesChange={(advantages) => queuePatch({ advantages }, true)}
          onTouchstonesChange={(touchstones) => queuePatch({ touchstones }, true)}
          onApplyStains={(delta) => {
            const patch = applyCharacterTrackerField(currentCharacter, "stains", delta);
            if (Object.keys(patch).length > 0) {
              queuePatch(patch, true);
              pushToast({
                title: `+${delta} Mancha${delta > 1 ? "s" : ""} aplicada${delta > 1 ? "s" : ""}`,
                description: "Pilar danificado/destruído em campanha.",
                variant: "blood",
              });
            }
          }}
          onOpenCompendium={() => setCompendium({ open: true, mode: "advantages" })}
        />
);
  const compulsion = typeof character.systemData?.compulsion==="string"?character.systemData.compulsion:"";
  const vitals = <>
    {bane}
    <details className="v5-disclosure">
      <summary>Ambição e desejo</summary>
    <FieldInput label="Ambição" value={character.ambition} disabled={!canEdit} onChange={ambition=>queuePatch({ambition})}/>
    <FieldInput label="Desejo" value={character.desire} disabled={!canEdit} onChange={desire=>queuePatch({desire})}/>
    </details>
    <details className="v5-disclosure">
      <summary>Compulsão · {compulsion || "Nenhuma"}</summary>
    <label>Compulsão ativa<select value={compulsion} disabled={!canEdit} onChange={e=>patchSystemData({compulsion:e.target.value})}>
      <option value="">Nenhuma</option>{["Clã","Fome","Domínio","Dano","Paranoia"].map(v=><option key={v}>{v}</option>)}
    </select></label>
    {compulsion&&(
      <div className="rounded-[var(--radius-card)] border border-[#b81d30]/60 bg-[#2a0b13]/80 p-3 text-xs space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold uppercase tracking-wider text-[#ffd4d6]">Compulsão: {compulsion}</span>
          <span className="v5-meta-pill border-[#b81d30]/70 bg-[#4a0c16] text-[#ffd4d6]">−2 dados</span>
        </div>
        {compulsion==="Clã"&&clanCompendium?.compulsion&&<p className="text-[var(--text-secondary)] leading-relaxed">{clanCompendium.compulsion}</p>}
        <button type="button" className="v5-btn-secondary" disabled={!canEdit} onClick={()=>patchSystemData({compulsion:""})}>Resolver Compulsão</button>
      </div>
    )}
    </details>
  </>;
  const web = <>
    {background(true)}
        <BloodWebBoard
          name={character.name}
          clan={character.clan}
          avatar={character.avatarUrl}
          web={characterWeb(character)}
          expandable
          change={canEdit ? (bloodWeb) => patchSystemData({ bloodWeb }) : undefined}
        />
</>;
  const haven=<>
        <HavenTab
          character={character}
          havenDots={havenDots}
          havenPlan={havenPlan}
          havenName={havenName}
          canEdit={effectiveCanEdit}
          onUpdateSystemData={(fields) => patchSystemData(fields)}
          onAddHaven={(dots) =>
            queuePatch(
              {
                advantages: [
                  ...character.advantages.filter((a) => a.name !== "Refúgio"),
                  {
                    id: "haven:base",
                    type: "background",
                    name: "Refúgio",
                    dots,
                    description: "Base segura e santuário diurno.",
                  },
                ],
              },
              true,
            )
          }
        />
  </>;
  const advantages = <>
{background(false)}
    <dl className="nb-table">{Object.entries({"Impulso":bpInfo.bloodSurge,"Cura":bpInfo.mending,"Bônus de poder":bpInfo.powerBonus,"Rerrolar Rouse":bpInfo.rouseReroll,"Severidade":bpInfo.baneSeverity,"Penalidade":bpInfo.feedingPenalty}).map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
  </>;
  const equipment = (
        <Equipment
          inventory={character.inventory}
          arsenal={
            <InventoryArsenal characterId={characterId} canEdit={canEdit} />
          }
          canEdit={canEdit}
          onOpenCompendium={() => setCompendium({ open: true, mode: "items" })}
          onInventoryChange={(inventory) => queuePatch({ inventory }, true)}
        />
  );
  const diary=<>
    <div className="flex items-center justify-between gap-2 rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-base)]/75 px-3 py-2 text-xs">
      <span className="font-semibold uppercase tracking-wider text-[var(--v5-brass-soft)]">Diário compartilhado</span>
      <span className="text-[11px] text-[var(--text-muted)]">Visível para a mesa</span>
    </div>
    {user&&<SealedNotes key={user.uid+characterId} uid={user.uid} campaign={campaign.id} id={characterId}/>}
    <Journal personalNotes={character.personalNotes} canEdit={canEdit}
      onNotesChange={(personalNotes) => queuePatch({ personalNotes })} />
      {isStoryteller ? (
        <SecretNotesPanel
          campaignId={campaign.id}
          entityType="character"
          entityId={character.id}
          entityTitle={character.name}
        />
      ) : null}
</>;
  const attributes=<>
    <div className="nb-quick-rolls">
      {([
        ["Vontade", willpowerAvailable],
        ["Iniciativa", character.attributes.dexterity + character.attributes.wits],
        ["Percepção", character.attributes.wits + character.skills.awareness],
        ["Humanidade", character.humanity],
      ] as const).map(([label, n]) => (
        <button type="button" key={label} disabled={!canEdit || !n}
          onClick={() => requestDiceRoll({
            characterId, label, v5Pool: n,
            v5Hunger: label === "Vontade" || label === "Humanidade" ? 0 : character.hunger,
          })}>
          {label} <b>{n}</b>
        </button>
      ))}
    </div>
      {/* Atributos Compactos */}
      <section className="nv-attributes v5-panel-surface space-y-2.5 rounded-[var(--radius-control)] border border-[var(--border)] p-3">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold tracking-wider text-[#d4a962] uppercase">
            Atributos
          </span>
          {selectedAttrDef ? (
            <button
              type="button"
              onClick={() => setSelectedAttr(null)}
              className="text-[10px] text-[var(--accent-muted)] hover:underline"
            >
              {selectedAttrDef.label} ativo ×
            </button>
          ) : (
            <span className="text-[10px] text-[var(--text-muted)]">Selecione para testar</span>
          )}
        </div>
        <nav aria-label="Grupos de atributos" className="nv-attribute-tabs">
          {(["physical", "social", "mental"] as const).map(group => (
            <button type="button" key={group} aria-pressed={group === attributeGroup}
              onClick={() => setAttributeGroup(group)}>
              {ATTRIBUTE_CATEGORY_LABELS[group]}
            </button>
          ))}
        </nav>
        {(["physical", "social", "mental"] as const).map((cat) => {
          const catTitleClass =
            cat === "physical"
              ? "text-[#e88a96]"
              : cat === "social"
                ? "text-[#d67da3]"
                : "text-[#6eb2c9]";
          const catTone = cat === "physical" ? "blood" : cat === "social" ? "wine" : "slate";
          return (
          <div key={cat} data-group={cat} data-current={cat === attributeGroup} className="space-y-1">
            <p className={cn("text-[10px] font-semibold tracking-wider uppercase", catTitleClass)}>
              {ATTRIBUTE_CATEGORY_LABELS[cat]}
            </p>
            {ATTRIBUTES.filter((a) => a.category === cat).map((attr) => {
              const isSelected = selectedAttr === attr.key;
              const value = character.attributes[attr.key] ?? 1;
              return (
                <div key={attr.key} className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      setSelectedAttr((prev) => (prev === attr.key ? null : attr.key))
                    }
                    className={cn(
                      "min-w-0 flex-1 truncate rounded-[var(--radius-control)] px-1.5 py-0.5 text-left text-xs transition",
                      isSelected
                        ? "bg-[var(--accent)]/25 font-semibold text-[var(--text-primary)] ring-1 ring-[#d4a962]"
                        : "text-[var(--text-secondary)] hover:bg-white/5 hover:text-[var(--text-primary)]"
                    )}
                  >
                    {attr.label}
                  </button>
                  <span className="nv-score font-mono-num w-3 text-right text-xs font-semibold text-[var(--text-primary)]">
                    {value}
                  </span>
                  <DotRating
                    value={value}
                    min={1}
                    max={5}
                    tone={catTone}
                    disabled={!effectiveCanEdit}
                    label={attr.label}
                    onChange={(v) => queuePatch(changeV5Attribute(currentCharacter, attr.key, v))}
                  />
                </div>
              );
            })}
          </div>
          );
        })}
      </section>
</>;
  const rightColumn = (
    <section className="nv-skills v5-panel-surface flex flex-col gap-2.5 rounded-[var(--radius-control)] border border-[var(--border)] p-3.5 lg:h-full">
      <div className="flex items-center justify-between border-b border-[var(--border)] pb-2">
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setRightTab("skills")}
            className={cn(
              "border-b-2 pb-1 text-xs font-semibold transition",
              rightTab === "skills"
                ? "border-[var(--accent)] text-[var(--text-primary)]"
                : "border-transparent text-[var(--text-muted)]"
            )}
          >
            Perícias
          </button>
          <button
            type="button"
            onClick={() => setRightTab("specialties")}
            className={cn(
              "border-b-2 pb-1 text-xs font-semibold transition",
              rightTab === "specialties"
                ? "border-[var(--accent)] text-[var(--text-primary)]"
                : "border-transparent text-[var(--text-muted)]"
            )}
          >
            Especialidades ({character.specialties.length})
          </button>
        </div>

        <button
          type="button"
          onClick={() => setCompendium({ open: true, mode: "specialties" })}
          className="text-[11px] font-medium text-[var(--accent-muted)] hover:underline"
        >
          + Compêndio
        </button>
      </div>

      {rightTab === "skills" ? (
        <>
          <div className="nv-duplicate-attributes space-y-1.5 lg:hidden">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Atributo da parada
            </span>
            <div className="grid grid-cols-3 gap-1">
              {ATTRIBUTES.map((attr) => {
                const active = selectedAttr === attr.key;
                return (
                  <button
                    key={attr.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedAttr(active ? null : attr.key)}
                    className={cn(
                      "flex min-h-11 items-center justify-between gap-1 rounded-[var(--radius-control)] border px-2 text-[11px] transition",
                      active
                        ? "border-[var(--accent)] bg-[var(--accent)]/20 font-semibold text-[var(--text-primary)]"
                        : "border-[var(--border)] bg-[var(--bg-base)] text-[var(--text-secondary)]"
                    )}
                  >
                    <span className="truncate">{attr.label}</span>
                    <b className="font-mono-num shrink-0">{character.attributes[attr.key]}</b>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="flex flex-wrap gap-1">
            {(
              [
                { id: "all", label: "Todas" },
                { id: "physical", label: "Físicas" },
                { id: "social", label: "Sociais" },
                { id: "mental", label: "Mentais" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={skillCatFilter === f.id}
                onClick={() => setSkillCatFilter(f.id)}
                className="v5-chip max-sm:min-h-11"
              >
                {f.label}
              </button>
            ))}
          </div>

          <p className="text-xs text-[var(--text-secondary)]" aria-live="polite">
            {selectedAttrDef
              ? `Atributo escolhido: ${selectedAttrDef.label}. Toque no nome para preparar a parada ou em Rolar para lançar os dados.`
              : "Toque no nome para preparar ou no dado para rolar."}
          </p>
          <div className="chronicle-scroll space-y-0.5 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:pr-1">
            {SKILLS.filter(
              (s) => skillCatFilter === "all" || s.category === skillCatFilter
            ).map((skill) => {
              const skillVal = character.skills[skill.key] ?? 0;
              const activeAttrKey = selectedAttrDef?.key ?? DEFAULT_ATTR_FOR_V5_SKILL[skill.key];
              const activeAttrLabel = ATTRIBUTES.find((attr) => attr.key === activeAttrKey)!.label;
              const totalPool = Math.max(1, (character.attributes[activeAttrKey] ?? 1) + skillVal);
              const rollLabel = `${activeAttrLabel} + ${skill.label}`;
              const roll = (autoRoll: boolean) => requestDiceRoll({
                label: `${activeAttrLabel} ${character.attributes[activeAttrKey]} + ${skill.label} ${skillVal} = ${totalPool}d10`,
                characterId: character.id,
                characterName: character.name,
                attributeKey: activeAttrKey,
                skillKey: skill.key,
                v5Pool: totalPool,
                v5Hunger: character.hunger,
                v5HumanityImpaired: character.humanityImpaired ?? false,
                v5BloodPotency: character.bloodPotency,
                v5WillpowerAvailable: willpowerAvailable,
                autoRoll,
              });

              const normalDice = Math.max(0, totalPool - character.hunger);
              const hungerDice = Math.min(totalPool, character.hunger);
              const catBarClass =
                skill.category === "physical"
                  ? "border-l-[#b81d30]"
                  : skill.category === "social"
                    ? "border-l-[#96365e]"
                    : "border-l-[#4d8da3]";

              return (
                <div
                  key={skill.key}
                  className={cn(
                    "group v5-skill-row flex items-center justify-between gap-1.5 rounded-r-lg border border-l-2 px-2 py-0.5 transition hover:bg-white/[0.06]",
                    catBarClass,
                    skillVal > 0
                      ? "border-y-amber-500/15 border-r-amber-500/15 bg-white/[0.035]"
                      : "border-y-transparent border-r-transparent opacity-50 hover:opacity-90"
                  )}
                >
                  <button
                    type="button"
                    disabled={!canEdit}
                    onClick={() => roll(false)}
                    aria-label={`Preparar ${rollLabel}`}
                    className="min-h-11 flex min-w-0 flex-1 items-center gap-1.5 text-left"
                    title={`Preparar ${rollLabel} (${totalPool}d10)`}
                  >
                    <span
                      className={cn(
                        "truncate text-xs",
                        skillVal > 0 ? "font-semibold text-zinc-100" : "text-[var(--text-secondary)]"
                      )}
                    >
                      {skill.label}
                    </span>
                    {selectedAttrDef && (
                      <span className="v5-pool-preview font-mono-num hidden shrink-0 items-center gap-1 rounded-full border border-red-900/60 bg-black/75 px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)] group-hover:inline-flex group-focus-within:inline-flex">
                        <span>{normalDice}◼</span>
                        <span className="text-red-400">+{hungerDice} Fome</span>
                        <span className="text-amber-200">· {totalPool}d10</span>
                      </span>
                    )}
                  </button>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {profileEditorOpen && canEdit ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label={`Diminuir ${skill.label}`}
                          onClick={() =>
                            queuePatch({
                              skills: {
                                ...character.skills,
                                [skill.key]: Math.max(0, skillVal - 1),
                              },
                            })
                          }
                          className="h-11 w-11 rounded border border-[var(--border)] text-[10px] text-[var(--text-muted)] hover:text-white"
                        >
                          -
                        </button>
                        <span className="font-mono-num w-4 text-center text-xs font-bold text-[var(--text-primary)]">
                          {skillVal}
                        </span>
                        <button
                          type="button"
                          aria-label={`Aumentar ${skill.label}`}
                          onClick={() =>
                            queuePatch({
                              skills: {
                                ...character.skills,
                                [skill.key]: Math.min(5, skillVal + 1),
                              },
                            })
                          }
                          className="h-11 w-11 rounded border border-[var(--border)] text-[10px] text-[var(--text-muted)] hover:text-white"
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <>
                        {canEdit && <RollMark roll={() => roll(true)} label={`${rollLabel} (${totalPool}d10)`} />}
                        <span
                          className={cn(
                            "font-mono-num w-4 text-right text-xs font-bold",
                            skillVal > 0 ? "text-amber-300" : "text-[var(--text-muted)]"
                          )}
                        >
                          {skillVal}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div className="chronicle-scroll space-y-3 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:pr-1">
          {profileEditorOpen && canEdit ? (
            <div className="space-y-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/60 p-2.5">
              <input
                type="text"
                value={specSkillSearch}
                onChange={(e) => setSpecSkillSearch(e.target.value)}
                placeholder="Filtrar perícia..."
                className="input-dark min-h-8 w-full rounded-[var(--radius-control)] px-2.5 text-xs"
              />
              <div className="chronicle-scroll flex max-h-28 flex-wrap gap-1 overflow-y-auto pr-1">
                {SKILLS.filter((s) =>
                  !specSkillSearch.trim() ||
                  s.label.toLowerCase().includes(specSkillSearch.trim().toLowerCase())
                ).map((s) => (
                  <button
                    key={s.key}
                    type="button"
                    aria-pressed={specSkill === s.key}
                    onClick={() => setSpecSkill(s.key)}
                    className={cn(
                      "rounded-md border px-2 py-1 text-[11px] transition",
                      specSkill === s.key
                        ? "border-[var(--accent)] bg-[var(--accent)]/20 font-semibold text-[var(--text-primary)]"
                        : "border-[var(--border)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    )}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <div className="flex gap-1.5">
                <input
                  value={specLabel}
                  onChange={(e) => setSpecLabel(e.target.value)}
                  placeholder="Ex.: Furtividade Urbana"
                  className="input-dark min-h-[36px] flex-1 rounded-[var(--radius-control)] px-2.5 text-xs"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!specLabel.trim()) return;
                    queuePatch(
                      {
                        specialties: [
                          ...character.specialties,
                          { id: makeId(), skill: specSkill, label: specLabel.trim() },
                        ],
                      },
                      true
                    );
                    setSpecLabel("");
                  }}
                  className="btn-accent rounded-[var(--radius-control)] px-3 text-xs font-semibold"
                >
                  Add
                </button>
              </div>
            </div>
          ) : null}

          <div className="space-y-1.5">
            {character.specialties.map((sp) => {
              const sk = SKILLS.find((s) => s.key === sp.skill);
              return (
                <div
                  key={sp.id}
                  className="flex items-center justify-between rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/70 px-2.5 py-1.5 text-xs"
                >
                  <span>
                    <strong className="text-[var(--text-primary)]">{sk?.label}:</strong>{" "}
                    <span className="text-[var(--text-secondary)]">{sp.label}</span>
                  </span>
                  {profileEditorOpen && canEdit ? (
                    <button
                      type="button"
                      onClick={() =>
                        queuePatch(
                          {
                            specialties: character.specialties.filter((x) => x.id !== sp.id),
                          },
                          true
                        )
                      }
                      className="text-red-400 hover:text-red-300"
                    >
                      ×
                    </button>
                  ) : null}
                </div>
              );
            })}
            {character.specialties.length === 0 ? (
              <p className="py-4 text-center text-xs text-[var(--text-muted)]">
                Nenhuma especialidade registrada.
              </p>
            ) : null}
          </div>
        </div>
      )}
    </section>
  );

  return (
    <div data-edition="vtm_v5" data-system="vtm" data-hunger={character.hunger}
      data-beast-effects={beastEffects ? "on" : "off"}
      data-ritual-arrival={arrivalFor === characterId || undefined}
      className="system-surface edition-sheet v5-hunger-sheet relative  print:h-auto print:max-w-none print:overflow-visible print:p-0">
      {beastEffects && (
        <div className="v5-hunger-vignette print:hidden" aria-hidden="true">
          {character.hunger === 5 && <><BeastShadow /><BeastShadow /></>}
        </div>
      )}
      <div className="v5-film-grain print:hidden" aria-hidden="true" />
      <div className="print:hidden">

        <TrackerArtwork.Provider value="svg"><NightBoard
          key={campaign.id+characterId}
          id={campaign.id+"."+characterId}
          blocks={[<>{identity}{vitals}{biography}</>, <>{vitae}{powers}</>, <>{attributes}{rightColumn}</>, web, <>{haven}{advantages}</>, <>{equipment}{diary}</>]}
          editing={profileEditorOpen}
          columns={[
            { title: "O Vampiro", fixed: identity, pages: [
              ["Vitais & Perdição", vitals], ["A Teia", web], ["Biografia", biography],
            ] },
            { title: "O Sangue", fixed: vitae, pages: [
              ["Disciplinas", powers], ["Refúgio", haven], ["Vantagens", advantages],
            ] },
            { title: "Habilidades & Pertences", pages: [
              ["Perícias", <>{attributes}{rightColumn}</>], ["Arsenal & Carga", equipment], ["Diário & Mestre", diary],
            ] },
          ]}
          leftToolbar={
            <button type="button" className="v5-btn-ghost" onClick={()=>router.push('/c/'+campaign.id+'/characters')}>
              ← Fichas
            </button>
          }
          statusBadge={
            <>
              <span className="v5-hunger-status" title="Nível atual de Fome">
                <Droplet className="h-3.5 w-3.5 text-[#b81d30]" aria-hidden="true" />
                Fome <b>{character.hunger}/5</b>
              </span>
              {canEdit && (
                <button
                  type="button"
                  className="nb-save-pill"
                  data-state={saveState}
                  disabled={saveState !== "error"}
                  onClick={() => void flushPending()}
                >
                  {saveState === "error" ? "Falha · repetir" : saveState === "saving" ? "Salvando…" : "✓ Salvo"}
                </button>
              )}
            </>
          }
          toolbar={<>
            {canEdit && user && (
              <div className="nb-group">
                <NightRituals pc={currentCharacter} uid={user.uid} />
              </div>
            )}
            <div className="nb-group">
              <button type="button" className="v5-btn-secondary" onClick={()=>setCompendium({open:true,mode:"powers"})}>Compêndio</button>
              <Arsenal characterId={characterId} canEdit={canEdit} className="v5-btn-secondary" />
              <button type="button" className="v5-btn-secondary" onClick={()=>router.push('/c/'+campaign.id+'/relations')}>Relações</button>
            </div>
            <div className="nb-group">
              <button type="button" className="v5-btn-primary" onClick={canEdit?openGlobalDice:()=>requestDiceRoll({label:"Teste"})}>
                <Dices className="h-3.5 w-3.5" aria-hidden="true" /> Dados
              </button>
            </div>
            <div className="nb-group">
              {canEdit && (
                <button type="button" className="v5-btn-secondary" aria-pressed={profileEditorOpen} onClick={()=>setProfileEditorOpen(!profileEditorOpen)}>
                  {profileEditorOpen ? "Concluir" : "Editar"}
                </button>
              )}
              <button type="button" className="v5-btn-secondary" onClick={()=>openPdf(true)}>PDF</button>
              <button type="button" className="v5-street-toggle" aria-pressed={beastEffects} onClick={toggleBeastEffects}>Rua Viva</button>
            </div>
            {pdf && (
              <VampModal
                title="Exportar dossiê"
                subtitle="Escolha o acabamento para impressão ou salvamento em PDF"
                variant="dossie"
                size="sm"
                close={()=>openPdf(false)}
              >
                <div className="nb-ritual">
                  <button type="button" className="v5-btn-primary w-full" onClick={()=>printSheet(true)}>Dossiê Noir (35mm)</button>
                  <button type="button" className="v5-btn-secondary w-full" onClick={()=>printSheet(false)}>Xerox P&B · Econômico</button>
                  <p className="text-xs text-[var(--v5-paper-muted)]">Escolha &ldquo;Salvar como PDF&rdquo; na janela de impressão. Notas privadas ficam fora do arquivo.</p>
                </div>
              </VampModal>
            )}
          </>}
        /></TrackerArtwork.Provider>
      </div>

      {/* Clean 2-Page A4 Print View (Never includes Master Secrets) */}
      <div data-print-night={noir?"noir":"xerox"} className="hidden print:block print:text-black">
        {/* Page 1: Identity, Trackers, Attributes & Skills */}
        <section className="space-y-4">
          <div className="flex items-start justify-between border-b-2 border-zinc-800 pb-3">
            <div>
              <h1 className="font-display text-2xl font-bold text-black">{character.name}</h1>
              <p className="text-xs text-zinc-700">
                {character.clan} · {character.generation}ª Geração · Predador:{" "}
                {character.predatorType || "—"} · Potência de Sangue: {character.bloodPotency}
              </p>
              <p className="mt-1 text-[11px] text-zinc-600">
                Jogador: {character.playerName || "—"} · Conceito: {character.concept || "—"} ·
                Senhor: {character.sire || "—"}{sireClan && " · " + sireClan}
              </p>
              <p className="text-[11px] text-zinc-600">
                Ambição: {character.ambition || "—"} · Desejo: {character.desire || "—"} · Seita: {sect || "—"} (Status {statusRank}) {faction ? `· Culto: ${faction}` : ""}
              </p>
              {(embrace || deathMark) && (
                <p className="text-[11px] text-zinc-600">
                  {embrace ? `Abraço: ${embrace}` : ""}{embrace && deathMark ? " · " : ""}{deathMark ? `Marca da Morte: ${deathMark}` : ""}
                </p>
              )}
            </div>
            <div className="text-right text-[11px] text-zinc-700">
              <p>
                <strong>Vitalidade:</strong> {character.healthMax} (Sup:{" "}
                {character.healthSuperficial} / Agr: {character.healthAggravated})
              </p>
              <p>
                <strong>Força de Vontade:</strong> {character.willpowerMax} (Sup:{" "}
                {character.willpowerSuperficial} / Agr: {character.willpowerAggravated})
              </p>
              <p>
                <strong>Fome:</strong> {character.hunger}/5 · <strong>Humanidade:</strong>{" "}
                {character.humanity}/10 (Manchas: {character.stains})
              </p>
              <p>
                <strong>XP:</strong> {character.xpCurrent} disp. / {character.xpTotal} total
              </p>
            </div>
          </div>

          <div className="break-inside-avoid">
            <h2 className="font-display mb-2 border-b border-zinc-400 pb-0.5 text-sm font-bold uppercase">
              Atributos
            </h2>
            <div className="grid grid-cols-3 gap-4 text-xs">
              {(["physical", "social", "mental"] as const).map((cat) => (
                <div key={cat} className="space-y-1">
                  <p className="font-bold text-zinc-700 uppercase">
                    {ATTRIBUTE_CATEGORY_LABELS[cat]}
                  </p>
                  {ATTRIBUTES.filter((a) => a.category === cat).map((attr) => (
                    <div key={attr.key} className="flex justify-between">
                      <span>{attr.label}</span>
                      <span className="font-mono-num">
                        {"●".repeat(character.attributes[attr.key] ?? 1)}
                        {"○".repeat(Math.max(0, 5 - (character.attributes[attr.key] ?? 1)))}
                      </span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <div className="break-inside-avoid">
            <h2 className="font-display mb-2 border-b border-zinc-400 pb-0.5 text-sm font-bold uppercase">
              Perícias & Especializações
            </h2>
            <div className="grid grid-cols-3 gap-4 text-xs">
              {(["physical", "social", "mental"] as const).map((cat) => (
                <div key={cat} className="space-y-1">
                  <p className="font-bold text-zinc-700 uppercase">
                    {ATTRIBUTE_CATEGORY_LABELS[cat]}
                  </p>
                  {SKILLS.filter((s) => s.category === cat).map((skill) => {
                    const val = character.skills[skill.key] ?? 0;
                    const specs = character.specialties.filter((sp) => sp.skill === skill.key);
                    return (
                      <div key={skill.key}>
                        <div className="flex justify-between">
                          <span>{skill.label}</span>
                          <span className="font-mono-num">
                            {"●".repeat(val)}
                            {"○".repeat(Math.max(0, 5 - val))}
                          </span>
                        </div>
                        {specs.length > 0 ? (
                          <p className="text-[10px] text-zinc-600 italic">
                            Esp.: {specs.map((s) => s.label).join(", ")}
                          </p>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Page 2: Disciplines, Advantages, Touchstones & Inventory */}
        <section className="mt-6 space-y-4 break-before-page">
          {character.disciplines.length > 0 ? (
            <div className="break-inside-avoid space-y-2">
              <h2 className="font-display border-b border-zinc-400 pb-0.5 text-sm font-bold uppercase">
                Disciplinas & Poderes
              </h2>
              <div className="grid grid-cols-2 gap-3 text-xs">
                {character.disciplines.map((disc) => (
                  <div key={disc.id} className="rounded border border-zinc-300 p-2.5">
                    <p className="font-bold">
                      {disc.name} ({"●".repeat(disc.level)})
                    </p>
                    <ul className="mt-1 space-y-1">
                      {disc.powers.map((p) => (
                        <li key={p.id}>
                          <strong>
                            Nv.{p.level} {p.name}
                          </strong>
                          {p.cost ? ` · ${p.cost}` : ""}
                          {p.dicePool ? ` · ${p.dicePool}` : ""}
                          {p.description ? ` — ${p.description}` : ""}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-4 text-xs">
            <div className="break-inside-avoid space-y-1.5">
              <h2 className="font-display border-b border-zinc-400 pb-0.5 text-sm font-bold uppercase">
                Vantagens, Qualidades & Defeitos
              </h2>
              {character.advantages.length === 0 ? (
                <p className="text-[var(--text-muted)]">Nenhum item.</p>
              ) : (
                character.advantages.map((adv) => (
                  <p key={adv.id}>
                    <strong>{adv.name}</strong> ({"●".repeat(adv.dots)})
                    {adv.description ? ` — ${adv.description}` : ""}
                  </p>
                ))
              )}
            </div>

            <div className="break-inside-avoid space-y-1.5">
              <h2 className="font-display border-b border-zinc-400 pb-0.5 text-sm font-bold uppercase">
                Pilares & Convicções
              </h2>
              {character.touchstones.length === 0 ? (
                <p className="text-[var(--text-muted)]">Nenhum Pilar.</p>
              ) : (
                character.touchstones.map((ts) => (
                  <p key={ts.id}>
                    <strong>{ts.name}</strong>
                    {ts.status && ts.status !== "intact" ? ` [${ts.status}]` : ""}
                    {ts.conviction ? ` — "${ts.conviction}"` : ""}
                  </p>
                ))
              )}
            </div>
          </div>

          {havenPlan && (
            <div className="break-inside-avoid space-y-1 text-xs">
              <h2 className="font-display border-b border-zinc-400 pb-0.5 text-sm font-bold uppercase">
                Refúgio: {havenName || havenPlan.name} ({havenDots}•)
              </h2>
              <p className="text-zinc-700">
                {havenBenefits(havenDots, character.advantages).map(([l, v]) => `${l}: ${v}`).join(" · ")}
              </p>
            </div>
          )}

          <div className="break-inside-avoid space-y-1.5 text-xs">
            <h2 className="font-display border-b border-zinc-400 pb-0.5 text-sm font-bold uppercase">
              Inventário & Anotações Pessoais
            </h2>
            {character.inventory.length > 0 ? (
              <ul className="list-disc pl-4">
                {character.inventory.map((item) => (
                  <li key={item.id}>
                    {item.quantity}x <strong>{item.name}</strong> ({item.category})
                    {item.notes ? ` — ${item.notes}` : ""}
                  </li>
                ))}
              </ul>
            ) : null}
            {character.personalNotes ? (
              <p className="whitespace-pre-wrap text-zinc-700">{character.personalNotes}</p>
            ) : null}
          </div>
        </section>
      </div>

      {/* Navigable Compendium Drawer */}
      <CompendiumDrawer
        open={compendium.open}
        onClose={() => setCompendium((s) => ({ ...s, open: false }))}
        system="vtm_v5"
        mode={compendium.mode}
        initialDiscipline={compendium.initialDiscipline}
        maxDisciplineLevel={compendium.maxLevel}
        ownedDisciplines={character.disciplines}
        ownedAdvantageNames={character.advantages.map((a) => a.name)}
        activeClan={character.clan}
        activePredator={character.predatorType}
        characterSkills={character.skills}
        ownedSpecialties={character.specialties}
        canEdit={canEdit}
        onAddSpecialty={(skill, label) => {
          queuePatch(
            {
              specialties: [...character.specialties, { id: makeId(), skill, label }],
            },
            true
          );
          pushToast({
            title: `Especialidade adicionada`,
            description: `${SKILLS.find((s) => s.key === skill)?.label ?? skill}: ${label}`,
            variant: "success",
          });
        }}
        onAddItem={(item) => {
          queuePatch(
            {
              inventory: [
                ...character.inventory,
                {
                  id: makeId(),
                  name: item.name,
                  category: item.category,
                  quantity: 1,
                  notes: item.notes,
                },
              ],
            },
            true
          );
          pushToast({
            title: "Item adicionado",
            description: `${item.name} (${item.category})`,
            variant: "success",
          });
        }}
        onAddPower={(power) => {
          const existingDisc = character.disciplines.find(
            (d) => d.name.toLowerCase() === power.discipline.toLowerCase()
          );
          const newPower = {
            id: makeId(),
            level: power.level,
            name: power.name,
            cost: power.cost,
            ...(power.amalgam && { amalgam: power.amalgam }),
            dicePool: power.dicePool,
            description: power.description,
          };
          if (existingDisc) {
            queuePatch(
              {
                disciplines: character.disciplines.map((d) =>
                  d.id === existingDisc.id
                    ? { ...d, powers: [...d.powers, newPower] }
                    : d
                ),
              },
              true
            );
          } else {
            queuePatch(
              {
                disciplines: [
                  ...character.disciplines,
                  {
                    id: makeId(),
                    name: power.discipline,
                    level: Math.max(1, power.level),
                    powers: [newPower],
                  },
                ],
              },
              true
            );
          }
          pushToast({
            title: `${power.name} adicionado`,
            description: `${power.discipline} Nv.${power.level}`,
            variant: "success",
          });
        }}
        onAddAdvantage={(adv) => {
          queuePatch(
            {
              advantages: [
                ...character.advantages,
                {
                  id: makeId(),
                  type: adv.type,
                  name: adv.name,
                  dots: adv.dots,
                  description: adv.description,
                },
              ],
            },
            true
          );
          pushToast({
            title: `${adv.name} adicionado à ficha`,
            variant: "success",
          });
        }}
      />

      {/* Blood Potency Table Modal */}
      <Modal
        open={bpModalOpen}
        onClose={() => setBpModalOpen(false)}
        title="Tabela de Potência do Sangue (V5)"
        eyebrow="Referência V5 · p. 216"
        subtitle="Efeitos de Surto, Cura, Bônus de Poder e Penalidade de Alimentação"
        maxWidthClass="max-w-3xl"
        frameClassName="v5-modal-frame"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-strong)] text-[var(--v5-brass-soft)] uppercase tracking-wider text-[11px]">
                <th className="px-2.5 py-2">Nível</th>
                <th className="px-2.5 py-2">Surto</th>
                <th className="px-2.5 py-2">Cura / Teste</th>
                <th className="px-2.5 py-2">Bônus Poder</th>
                <th className="px-2.5 py-2">Re-rolar Teste</th>
                <th className="px-2.5 py-2">Perdição</th>
                <th className="px-2.5 py-2">Penalidade de Alimentação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]">
              {BLOOD_POTENCY_TABLE.map((row) => (
                <tr
                  key={row.level}
                  className={cn(
                    row.level === character.bloodPotency
                      ? "bg-[#7a1220]/40 text-[#fff6ea] outline outline-1 -outline-offset-1 outline-[#d4a962]/55"
                      : "text-[var(--text-secondary)] hover:bg-white/[0.03]"
                  )}
                >
                  <td className="font-mono-num px-2.5 py-2 font-bold text-[var(--v5-brass-soft)]">{row.level}</td>
                  <td className="px-2.5 py-2">{row.bloodSurge}</td>
                  <td className="px-2.5 py-2">{row.mending}</td>
                  <td className="px-2.5 py-2">{row.powerBonus}</td>
                  <td className="px-2.5 py-2">{row.rouseReroll}</td>
                  <td className="font-mono-num px-2.5 py-2">{row.baneSeverity}</td>
                  <td className="px-2.5 py-2 text-[var(--text-secondary)]">{row.feedingPenalty}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Modal>
    </div>
  );
}

function FieldInput({
  label,
  value,
  disabled,
  onChange,
  bold,
}: {
  label: string;
  value: string;
  disabled: boolean;
  onChange: (next: string) => void;
  bold?: boolean;
}) {
  return (
    <div className="space-y-1">
      <label className="text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
        {label}
      </label>
      <input
        type="text"
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "min-h-[40px] w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none disabled:opacity-75",
          bold && "font-display font-semibold"
        )}
      />
    </div>
  );
}

function rollDisciplinePower(character: CharacterData, discipline: Discipline, name: string, pool: string) {
  requestDiceRoll({
    label: `${discipline.name}: ${name || "Poder"} (${pool})`,
    characterId: character.id,
    characterName: character.name,
    v5Pool: estimateV5PoolFromFormula(pool, character, discipline.level),
    v5Hunger: character.hunger,
    v5HumanityImpaired: character.humanityImpaired ?? false,
    v5BloodPotency: character.bloodPotency,
    v5WillpowerAvailable: Math.max(0, character.willpowerMax - character.willpowerSuperficial - character.willpowerAggravated),
  });
}

function DisciplinesTab({
  character,
  disciplines,
  canEdit,
  onChange,
  onOpenCompendium,
}: {
  character: CharacterData;
  disciplines: Discipline[];
  canEdit: boolean;
  onChange: (next: Discipline[]) => void;
  onOpenCompendium: (disciplineName?: string, level?: number) => void;
}) {
  const [showDiscPicker, setShowDiscPicker] = useState(false);

  const addDiscipline = (discName: string) => {
    if (disciplines.some((d) => d.name.toLowerCase() === discName.toLowerCase())) {
      return;
    }
    onChange([
      ...disciplines,
      { id: makeId(), name: discName, level: 1, powers: [] },
    ]);
    setShowDiscPicker(false);
  };

  const addPower = (discId: string) => {
    onChange(
      disciplines.map((d) =>
        d.id === discId
          ? {
              ...d,
              powers: [
                ...d.powers,
                {
                  id: makeId(),
                  name: "Novo Poder",
                  level: 1,
                  cost: "1 Teste de Sangue",
                  dicePool: "",
                  description: "",
                },
              ],
            }
          : d
      )
    );
  };

  const updatePower = (
    discId: string,
    powerId: string,
    patch: Partial<DisciplinePower>
  ) => {
    onChange(
      disciplines.map((d) =>
        d.id === discId
          ? {
              ...d,
              powers: d.powers.map((p) => (p.id === powerId ? { ...p, ...patch } : p)),
            }
          : d
      )
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onOpenCompendium()}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-3.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--accent)]"
        >
          <BookOpen className="h-4 w-4 text-[var(--accent)]" />
          Compêndio de Poderes
        </button>

        {canEdit ? (
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setShowDiscPicker((v) => !v)}
              className="btn-accent inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--radius-control)] px-4 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" />
              Adicionar Disciplina
            </button>
          </div>
        ) : null}
      </div>

      {canEdit && showDiscPicker ? (
        <div className="grid grid-cols-2 gap-1.5 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/90 p-3 sm:grid-cols-3">
          {V5_DISCIPLINES.map((discName) => {
            const owned = disciplines.some((d) => d.name.toLowerCase() === discName.toLowerCase());
            return (
              <button
                key={discName}
                type="button"
                disabled={owned}
                onClick={() => addDiscipline(discName)}
                className="flex min-h-9 items-center gap-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 text-left text-xs text-[var(--text-primary)] transition hover:border-[var(--accent)] disabled:opacity-40"
              >
                <WodSymbol src={getDisciplineSymbolSrc(discName)} className="h-4 w-4 shrink-0 text-[var(--accent-muted)]" />
                <span className="truncate">{discName}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      {disciplines.length === 0 ? (
        <p className="rounded-[var(--radius-control)] border border-dashed border-[var(--border)] p-6 text-center text-sm text-[var(--text-muted)]">
          Nenhuma Disciplina adicionada ainda.
        </p>
      ) : (
        <div className="chronicle-scroll space-y-3 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:pr-1">
          {disciplines.map((disc) => (
            <div
              key={disc.id}
              className="space-y-2.5 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/60 p-3.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] pb-2">
                <div className="flex items-center gap-2">
                  <WodSymbol
                    src={getDisciplineSymbolSrc(disc.name)}
                    alt={disc.name}
                    className="h-5 w-5 text-[var(--accent-muted)]"
                  />
                  <h4 className="font-display text-sm font-semibold text-[var(--text-primary)] uppercase tracking-wide">
                    {disc.name}
                  </h4>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    · {disc.powers.length} {disc.powers.length === 1 ? "poder" : "poderes"}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <DotRating
                    value={disc.level}
                    min={0}
                    max={5}
                    disabled={!canEdit}
                    label={disc.name}
                    onChange={(level) =>
                      onChange(
                        disciplines.map((d) => (d.id === disc.id ? { ...d, level } : d))
                      )
                    }
                  />
                  <button
                    type="button"
                    onClick={() => onOpenCompendium(disc.name, disc.level)}
                    className="rounded-md border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-0.5 text-[11px] font-medium text-[var(--accent-muted)] hover:border-[var(--accent)]"
                  >
                    + Poder
                  </button>
                  {canEdit ? (
                    <button
                      type="button"
                      onClick={() =>
                        onChange(disciplines.filter((d) => d.id !== disc.id))
                      }
                      className="text-[var(--text-muted)] hover:text-red-400"
                      aria-label={`Remover ${disc.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>
              </div>

              <div className="space-y-2">
                {disc.powers.map((power) => {
                  const entry = getV5PowersByDiscipline(disc.name).find(p=>p.id===power.id || p.name===power.name || p.aliases?.includes(power.name));
                  const pool = power.dicePool.trim() || entry?.dicePool || "";
                  return (
                  <PowerAccordionRow
                    key={power.id}
                    editorial
                    icon={<WodSymbol src={getDisciplineSymbolSrc(disc.name)} className="h-5 w-5 shrink-0" />}
                    inscription={disc.name}
                    level={power.level}
                    name={power.name}
                    cost={power.cost.trim() || entry?.cost}
                    amalgam={power.amalgam}
                    dicePool={pool}
                    description={power.description.trim() || entry?.summary}
                    canRoll={canEdit && Boolean(pool)}
                    onRoll={() => rollDisciplinePower(character, disc, power.name, pool)}
                    isEditMode={canEdit}
                    onRemove={() =>
                      onChange(
                        disciplines.map((d) =>
                          d.id === disc.id
                            ? { ...d, powers: d.powers.filter((p) => p.id !== power.id) }
                            : d
                        )
                      )
                    }
                    editForm={
                      <div className="space-y-2.5">
                        <div className="grid gap-2 sm:grid-cols-[1fr_5.5rem]">
                          <label className="space-y-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                            <span>Nome do Poder</span>
                            <input
                              type="text"
                              value={power.name}
                              onChange={(e) =>
                                updatePower(disc.id, power.id, { name: e.target.value })
                              }
                              className="input-dark min-h-9 w-full rounded-[var(--radius-control)] px-2.5 py-1 text-xs font-semibold"
                            />
                          </label>
                          <label className="space-y-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                            <span>Nível (1–5)</span>
                            <input
                              type="number"
                              min={1}
                              max={5}
                              value={power.level}
                              onChange={(e) =>
                                updatePower(disc.id, power.id, {
                                  level: Math.max(1, Math.min(5, Number(e.target.value) || 1)),
                                })
                              }
                              className="input-dark font-mono-num min-h-9 w-full rounded-[var(--radius-control)] px-2 py-1 text-center text-xs"
                            />
                          </label>
                        </div>
                        <div className="grid gap-2 sm:grid-cols-2">
                          <label className="space-y-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                            <span>Custo</span>
                            <input
                              type="text"
                              value={power.cost}
                              onChange={(e) =>
                                updatePower(disc.id, power.id, { cost: e.target.value })
                              }
                              placeholder="Ex.: 1 Checagem de Sangue ou Grátis"
                              className="input-dark min-h-9 w-full rounded-[var(--radius-control)] px-2.5 py-1 text-xs"
                            />
                          </label>
                          <label className="space-y-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                            <span>Parada de Dados</span>
                            <input
                              type="text"
                              value={power.dicePool}
                              onChange={(e) =>
                                updatePower(disc.id, power.id, { dicePool: e.target.value })
                              }
                              placeholder="Ex.: Raciocínio + Prontidão"
                              className="input-dark min-h-9 w-full rounded-[var(--radius-control)] px-2.5 py-1 text-xs"
                            />
                          </label>
                        </div>
                        <label className="block space-y-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                          <span>Descrição & Efeito</span>
                          <textarea
                            rows={2}
                            value={power.description}
                            onChange={(e) =>
                              updatePower(disc.id, power.id, { description: e.target.value })
                            }
                            placeholder="Descreva o efeito mecânico do poder..."
                            className="input-dark w-full rounded-[var(--radius-control)] p-2 text-xs"
                          />
                        </label>
                      </div>
                    }
                  />
                );})}

                {canEdit ? (
                  <button
                    type="button"
                    onClick={() => addPower(disc.id)}
                    className="inline-flex items-center gap-1 pt-1 text-[11px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  >
                    <Plus className="h-3 w-3" />
                    Poder manual
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const TOUCHSTONE_STATES: {
  value: TouchstoneStatus;
  label: string;
  tone: string;
  stainsHint?: string;
  stainsDelta?: number;
}[] = [
  { value: "intact", label: "Intacto", tone: "border-[#4d8da3]/60 bg-[#1a3c4a]/45 text-[#d6cbb8]" },
  { value: "threatened", label: "Abalado", tone: "border-[#b8863b]/65 bg-[#33230f]/55 text-[#f0d8a8]" },
  { value: "injured", label: "Ferido", tone: "border-[#96365e]/75 bg-[#3a1226]/65 text-[#f5dce6]", stainsHint: "Pilar ferido gera +1 Mancha", stainsDelta: 1 },
  { value: "destroyed", label: "Destruído", tone: "border-[#b81d30]/85 bg-[#4a0c16]/80 text-[#ffd4d6]", stainsHint: "Pilar destruído gera +2 Manchas e quebra a Convicção", stainsDelta: 2 },
];

const BOND_IMAGE_INDEX: Record<string, number> = {
  "Família": 0,
  "Amizade": 1,
  "Mentoria": 2,
  "Amor": 3,
};

function AdvantagesAndTouchstonesTab({
  pillars,
  advantages,
  touchstones,
  canEdit,
  editMode,
  onAdvantagesChange,
  onTouchstonesChange,
  onApplyStains,
  onOpenCompendium,
}: {
  pillars:boolean;
  advantages: CharacterData["advantages"];
  touchstones: CharacterData["touchstones"];
  canEdit: boolean;
  editMode: boolean;
  onAdvantagesChange: (next: CharacterData["advantages"]) => void;
  onTouchstonesChange: (next: CharacterData["touchstones"]) => void;
  onApplyStains: (delta: number) => void;
  onOpenCompendium: () => void;
}) {
  const [showAddAdv, setShowAddAdv] = useState(false);
  const [type, setType] = useState<AdvantageType>("merit");
  const [name, setName] = useState("");
  const [dots, setDots] = useState(1);
  const [description, setDescription] = useState("");

  const [showAddTs, setShowAddTs] = useState(false);
  const [tsName, setTsName] = useState("");
  const [tsConviction, setTsConviction] = useState("");
  const [tsBond, setTsBond] = useState("Família");

  const typeLabel: Record<AdvantageType, string> = {
    merit: "Qualidade",
    background: "Antecedente",
    flaw: "Defeito",
    loresheet: "Loresheet",
  };

  const merits = advantages.filter((a) => a.type !== "flaw");
  const flaws = advantages.filter((a) => a.type === "flaw");
  const list = (items: typeof advantages) => (
    <div className="space-y-2">
      {items.length === 0 ? (
        <p className="text-xs text-[var(--text-muted)]">Nenhum item cadastrado.</p>
      ) : (
        items.map((adv) => (
          <div
            key={adv.id}
            className="flex items-start justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] p-3"
          >
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={cn(
                    "rounded px-1.5 py-0.5 text-[10px] font-semibold",
                    adv.type === "flaw"
                      ? "bg-red-950 text-red-300"
                      : "bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)]",
                  )}
                >
                  {typeLabel[adv.type]}
                </span>
                <span className="text-sm font-medium text-[var(--text-primary)]">{adv.name}</span>
                <span className="font-mono-num text-xs text-red-400">{"●".repeat(adv.dots)}</span>
              </div>
              {adv.description ? <MarkdownContent content={adv.description} className="mt-1" /> : null}
            </div>
            {editMode ? (
              <button
                type="button"
                onClick={() => onAdvantagesChange(advantages.filter((a) => a.id !== adv.id))}
                className="text-[var(--text-muted)] hover:text-red-400"
                aria-label={`Remover ${adv.name}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>
        ))
      )}
    </div>
  );
  if (pillars) return (
              <div className="min-w-0 space-y-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/75 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="min-w-0 font-display text-base font-semibold text-[var(--text-primary)]">
                    Pilares & Convicções (Touchstones)
                  </h4>
                  {editMode ? (
                    <button
                      type="button"
                      onClick={() => setShowAddTs((v) => !v)}
                      className="btn-accent inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-[var(--radius-control)] px-2.5 text-xs font-semibold"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Adicionar
                    </button>
                  ) : null}
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {touchstones.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)] sm:col-span-2">Nenhum Pilar cadastrado.</p>
                  ) : (
                    touchstones.map((ts, idx) => {
                      const status: TouchstoneStatus = ts.status ?? "intact";
                      const stateInfo =
                        TOUCHSTONE_STATES.find((s) => s.value === status) ?? TOUCHSTONE_STATES[0];
                      const bondIdx = BOND_IMAGE_INDEX[ts.bond ?? "Família"] ?? 0;
                      const imgSrc = `/images/v5/mortals/pilar-${bondIdx * 3 + (idx % 3) + 1}.webp`;

                      return (
                        <article
                          key={ts.id}
                          data-status={status}
                          className={cn(
                            "relative flex flex-col justify-between gap-2.5 rounded-[var(--radius-control)] border bg-[#161116] p-2.5 shadow-md transition",
                            status === "destroyed"
                              ? "border-red-700/75 opacity-80"
                              : status === "injured"
                                ? "border-orange-600/70"
                                : status === "threatened"
                                  ? "border-amber-600/60"
                                  : "border-[#4b3b34]",
                          )}
                        >
                          <div className="flex items-start gap-2.5">
                            <div className="shrink-0 rounded-sm border border-[#d6c2aa]/40 bg-[#ede0d2] p-1 pb-2 shadow">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={imgSrc}
                                alt={ts.name}
                                className={cn(
                                  "h-14 w-14 object-cover",
                                  status === "destroyed" && "grayscale",
                                )}
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-1">
                                <div>
                                  {ts.bond && (
                                    <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-300/80">
                                      {ts.bond}
                                    </span>
                                  )}
                                  <p
                                    className={cn(
                                      "font-display text-sm font-bold text-[var(--text-primary)]",
                                      status === "destroyed" && "line-through",
                                    )}
                                  >
                                    {ts.name}
                                  </p>
                                </div>
                                {editMode ? (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onTouchstonesChange(touchstones.filter((t) => t.id !== ts.id))
                                    }
                                    className="text-[var(--text-muted)] hover:text-red-400"
                                    aria-label={`Remover ${ts.name}`}
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                ) : null}
                              </div>
                              {ts.conviction ? (
                                <p className="mt-1 text-xs leading-snug text-[var(--text-secondary)] italic">
                                  &ldquo;{ts.conviction}&rdquo;
                                </p>
                              ) : null}
                            </div>
                          </div>

                          {/* Estado em campanha */}
                          <div className="space-y-1.5 border-t border-white/10 pt-2">
                            <div
                              className="flex flex-wrap gap-1"
                              role="group"
                              aria-label={`Estado de ${ts.name}`}
                            >
                              {TOUCHSTONE_STATES.map((st) => (
                                <button
                                  key={st.value}
                                  type="button"
                                  disabled={!canEdit}
                                  aria-pressed={status === st.value}
                                  onClick={() =>
                                    onTouchstonesChange(
                                      touchstones.map((t) =>
                                        t.id === ts.id ? { ...t, status: st.value } : t,
                                      ),
                                    )
                                  }
                                  className={cn(
                                    "rounded border px-1.5 py-0.5 text-[10px] font-semibold transition disabled:opacity-60",
                                    status === st.value
                                      ? st.tone
                                      : "border-white/10 text-[var(--text-muted)] hover:text-[var(--text-primary)]",
                                  )}
                                >
                                  {st.label}
                                </button>
                              ))}
                            </div>
                            {stateInfo.stainsDelta && canEdit ? (
                              <div className="flex flex-wrap items-center justify-between gap-1.5 rounded bg-red-950/40 px-2 py-1 text-[10px] text-red-200">
                                <span>{stateInfo.stainsHint}</span>
                                <button
                                  type="button"
                                  onClick={() => onApplyStains(stateInfo.stainsDelta!)}
                                  className="rounded border border-red-500/60 bg-red-900/70 px-1.5 py-0.5 font-bold text-white hover:bg-red-800"
                                >
                                  +{stateInfo.stainsDelta} Mancha{stateInfo.stainsDelta > 1 ? "s" : ""}
                                </button>
                              </div>
                            ) : null}
                          </div>
                        </article>
                      );
                    })
                  )}
                </div>

                {editMode && showAddTs ? (
                  <div className="space-y-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] p-3">
                    <ChoiceChips
                      label="Vínculo"
                      value={tsBond}
                      onChange={setTsBond}
                      choices={[
                        { value: "Família", label: "Família" },
                        { value: "Amizade", label: "Amizade" },
                        { value: "Mentoria", label: "Mentoria" },
                        { value: "Amor", label: "Amor" },
                      ]}
                    />
                    <input
                      type="text"
                      value={tsName}
                      onChange={(e) => setTsName(e.target.value)}
                      placeholder="Nome do Pilar mortal..."
                      className="input-dark min-h-[36px] w-full rounded-[var(--radius-control)] px-2.5 text-xs"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={tsConviction}
                        onChange={(e) => setTsConviction(e.target.value)}
                        placeholder="Convicção ligada a ele..."
                        className="input-dark min-h-[36px] flex-1 rounded-[var(--radius-control)] px-2.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => setShowAddTs(false)}
                        className="btn-ghost-glass min-h-[36px] rounded-[var(--radius-control)] px-3 text-xs font-medium"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (!tsName.trim()) return;
                          onTouchstonesChange([
                            ...touchstones,
                            {
                              id: makeId(),
                              name: tsName.trim(),
                              conviction: tsConviction.trim(),
                              bond: tsBond,
                              status: "intact",
                            },
                          ]);
                          setTsName("");
                          setTsConviction("");
                          setShowAddTs(false);
                        }}
                        className="btn-accent min-h-[36px] rounded-[var(--radius-control)] px-3 text-xs font-semibold"
                      >
                        Salvar
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
  );
  return (
    <div className="space-y-3">
      <div className="min-w-0 space-y-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/75 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="min-w-0 font-display text-base font-semibold text-[var(--text-primary)]">
            Vantagens
          </h4>
          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenCompendium}
              className="btn-ghost-glass inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 text-xs font-medium"
            >
              <BookOpen className="h-3.5 w-3.5 text-[var(--accent)]" />
              Compêndio
            </button>
            {editMode ? (
              <button
                type="button"
                onClick={() => setShowAddAdv((v) => !v)}
                className="btn-accent inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-[var(--radius-control)] px-2.5 text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" />
                Adicionar
              </button>
            ) : null}
          </div>
        </div>
        {editMode && showAddAdv ? (
          <div className="space-y-2.5 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] p-3">
            <ChoiceChips
              label="Tipo"
              value={type}
              onChange={setType}
              choices={[
                { value: "merit" as AdvantageType, label: "Qualidade" },
                { value: "background" as AdvantageType, label: "Antecedente" },
                { value: "flaw" as AdvantageType, label: "Defeito" },
                { value: "loresheet" as AdvantageType, label: "Loresheet" },
              ]}
            />
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nome (ex.: Recursos, Refúgio...)"
                className="input-dark min-h-[36px] min-w-[150px] flex-1 rounded-[var(--radius-control)] px-2.5 text-xs"
              />
              <DotRating value={dots} min={1} max={5} onChange={setDots} />
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Notas / efeito..."
                className="input-dark min-h-[36px] min-w-[160px] flex-1 rounded-[var(--radius-control)] px-2.5 text-xs"
              />
              <button
                type="button"
                onClick={() => setShowAddAdv(false)}
                className="btn-ghost-glass min-h-[36px] rounded-[var(--radius-control)] px-3 text-xs font-medium"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!name.trim()) return;
                  onAdvantagesChange([
                    ...advantages,
                    { id: makeId(), type, name: name.trim(), dots, description },
                  ]);
                  setName("");
                  setDescription("");
                  setDots(1);
                  setShowAddAdv(false);
                }}
                className="btn-accent min-h-[36px] rounded-[var(--radius-control)] px-3 text-xs font-semibold"
              >
                Salvar
              </button>
            </div>
          </div>
        ) : null}
      </div>
      <SheetTabs
        name="Vantagens e humanidade"
        pages={[
          { id: "merit", label: "Méritos", count: merits.length, content: list(merits) },
          { id: "flaws", label: "Defeitos", count: flaws.length, content: list(flaws) },
        ]}
      />{" "}
    </div>
  );
}

const NIGHT_CARRY_CATEGORIES = [
  {
    key: "Sob o Casaco",
    label: "Sob o Casaco",
    hint: "Acesso, iluminação ou defesa discreta",
    suggestions: ["Chave mestra", "Lanterna", "Canivete"],
  },
  {
    key: "Comunicação & Máscara",
    label: "Comunicação & Máscara",
    hint: "Contato, fachada e disfarce",
    suggestions: ["Celular descartável", "Documentos falsos", "Rádio de bolso"],
  },
  {
    key: "Relíquia da Vida Mortal",
    label: "Relíquia da Vida Mortal",
    hint: "Lembrança que ancora sua Humanidade",
    suggestions: ["Fotografia antiga", "Aliança", "Carta dobrada"],
  },
] as const;

function Equipment({
  arsenal,
  inventory,
  canEdit,
  onOpenCompendium,
  onInventoryChange,
}: {
  arsenal: React.ReactNode;
  inventory: CharacterData["inventory"];
  canEdit: boolean;
  onOpenCompendium?: () => void;
  onInventoryChange: (next: CharacterData["inventory"]) => void;
}) {
  const [showAddItem, setShowAddItem] = useState(false);
  const [itemName, setItemName] = useState("");
  const [itemCategory, setItemCategory] = useState("Equipamento");
  const [itemQty, setItemQty] = useState(1);
  const [itemNotes, setItemNotes] = useState("");

  const nightKeys = new Set<string>(NIGHT_CARRY_CATEGORIES.map((c) => c.key));
  const nightItems = inventory.filter((item) => nightKeys.has(item.category));
  const otherItems = inventory.filter((item) => !nightKeys.has(item.category));

  return (
            <div className="space-y-3">
              {arsenal}{" "}
              <section className="space-y-2.5 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/75 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-display text-base font-semibold text-[var(--text-primary)]">
                    O Que Você Carrega na Noite
                  </h4>
                  <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                    {nightItems.length}/3 espaços pessoais
                  </span>
                </div>
                <div className="grid gap-2.5">
                  {NIGHT_CARRY_CATEGORIES.map((slot) => {
                    const matched = inventory.find((item) => item.category === slot.key);
                    return (
                      <div
                        key={slot.key}
                        className="flex flex-col justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] p-3"
                      >
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-muted)]">
                            {slot.label}
                          </p>
                          {matched ? (
                            <>
                              <p className="mt-1 text-sm font-semibold text-[var(--text-primary)]">
                                {matched.name}
                              </p>
                              {matched.notes && (
                                <p className="mt-0.5 text-[11px] text-[var(--text-secondary)]">
                                  {matched.notes}
                                </p>
                              )}
                            </>
                          ) : (
                            <p className="mt-1 text-xs italic text-[var(--text-muted)]">{slot.hint}</p>
                          )}
                        </div>

                        {canEdit && (
                          <div className="flex flex-wrap gap-1 border-t border-white/10 pt-2">
                            {matched ? (
                              <button
                                type="button"
                                onClick={() =>
                                  onInventoryChange(inventory.filter((i) => i.id !== matched.id))
                                }
                                className="text-[11px] text-red-300 hover:underline"
                              >
                                Remover
                              </button>
                            ) : (
                              slot.suggestions.map((sugg) => (
                                <button
                                  key={sugg}
                                  type="button"
                                  onClick={() =>
                                    onInventoryChange([
                                      ...inventory,
                                      {
                                        id: makeId(),
                                        name: sugg,
                                        category: slot.key,
                                        quantity: 1,
                                        notes: slot.hint,
                                      },
                                    ])
                                  }
                                  className="rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-0.5 text-[10px] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
                                >
                                  + {sugg}
                                </button>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>{" "}
              <div className="min-w-0 space-y-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/75 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="min-w-0 font-display text-base font-semibold text-[var(--text-primary)]">
                    Inventário & Pertences
                  </h4>
                  {canEdit ? (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {onOpenCompendium ? (
                        <button
                          type="button"
                          onClick={onOpenCompendium}
                          className="btn-ghost-glass inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-[var(--radius-control)] px-2.5 text-xs font-semibold"
                        >
                          <BookOpen className="h-3.5 w-3.5" />
                          Compêndio
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={() => setShowAddItem((v) => !v)}
                        className="btn-accent inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-[var(--radius-control)] px-2.5 text-xs font-semibold"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        Adicionar
                      </button>
                    </div>
                  ) : null}
                </div>

                <div className="space-y-2">
                  {otherItems.length === 0 ? (
                    <p className="text-xs text-[var(--text-muted)]">
                      Nenhum equipamento adicional registrado.
                    </p>
                  ) : (
                    otherItems.map((item) => (
                      <div
                        key={item.id}
                        className="nv-item flex items-start justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] p-3"
                      >
                        <div>
                          <p className="text-sm font-medium text-[var(--text-primary)]">
                            <span className="font-mono-num mr-1.5 text-xs text-red-400">
                              {item.quantity}x
                            </span>
                            {item.name}
                            <span className="ml-2 rounded bg-[var(--bg-surface-elevated)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
                              {item.category}
                            </span>
                          </p>
                          {item.notes ? (
                            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">{item.notes}</p>
                          ) : null}
                        </div>
                        {canEdit ? (
                          <button
                            type="button"
                            onClick={() => onInventoryChange(inventory.filter((i) => i.id !== item.id))}
                            className="text-[var(--text-muted)] hover:text-red-400"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        ) : null}
                      </div>
                    ))
                  )}
                </div>

                {canEdit && showAddItem ? (
                  <div className="space-y-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] p-3">
                    <div className="flex flex-wrap gap-2">
                      <input
                        type="text"
                        value={itemName}
                        onChange={(e) => setItemName(e.target.value)}
                        placeholder="Item (ex.: Pistola 9mm, Celular descartável)"
                        className="input-dark min-h-[36px] min-w-[160px] flex-1 rounded-[var(--radius-control)] px-2.5 text-xs"
                      />
                      <input
                        type="text"
                        value={itemCategory}
                        onChange={(e) => setItemCategory(e.target.value)}
                        placeholder="Categoria"
                        className="input-dark min-h-[36px] w-28 rounded-[var(--radius-control)] px-2.5 text-xs"
                      />
                      <input
                        type="number"
                        min={1}
                        max={999}
                        value={itemQty}
                        onChange={(e) => setItemQty(Math.max(1, Number(e.target.value) || 1))}
                        className="input-dark font-mono-num min-h-[36px] w-16 rounded-[var(--radius-control)] px-2 text-center text-xs"
                      />
                    </div>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={itemNotes}
                        onChange={(e) => setItemNotes(e.target.value)}
                        placeholder="Observações..."
                        className="input-dark min-h-[36px] flex-1 rounded-[var(--radius-control)] px-2.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!itemName.trim()) return;
                          onInventoryChange([
                            ...inventory,
                            {
                              id: makeId(),
                              name: itemName.trim(),
                              category: itemCategory.trim() || "Geral",
                              quantity: itemQty,
                              notes: itemNotes.trim(),
                            },
                          ]);
                          setItemName("");
                          setItemNotes("");
                          setItemQty(1);
                          setShowAddItem(false);
                        }}
                        className="btn-accent min-h-[36px] rounded-[var(--radius-control)] px-3 text-xs font-semibold"
                      >
                        Salvar
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
  );
}

function Journal({ personalNotes, canEdit, onNotesChange }: {
  personalNotes: string;
  canEdit: boolean;
  onNotesChange: (notes: string) => void;
}) {
  return (
            <div className="min-w-0 space-y-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/75 p-4">
              <div className="flex items-center gap-2">
                <BookMarked className="h-4 w-4 text-[var(--text-muted)]" />
                <h4 className="font-display text-base font-semibold text-[var(--text-primary)]">
                  Anotações Pessoais do Jogador
                </h4>
              </div>
              {canEdit ? (
                <textarea
                  rows={11}
                  value={personalNotes}
                  onChange={(e) => onNotesChange(e.target.value)}
                  maxLength={20000}
                  placeholder="Diário pessoal, contatos, dívidas de favores (Boons), pistas..."
                  className="w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] p-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
                />
              ) : personalNotes.trim() ? (
                <div className="rounded-[var(--radius-control)] bg-[var(--bg-surface)]/50 p-3">
                  <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-secondary)]">
                    {personalNotes}
                  </p>
                </div>
              ) : (
                <p className="text-xs italic text-[var(--text-muted)]">
                  Nenhuma anotação pessoal registrada. Alterne para o Modo Edição para escrever.
                </p>
              )}
            </div>
  );
}

function HavenTab({
  character,
  havenDots,
  havenPlan,
  havenName,
  canEdit,
  onUpdateSystemData,
  onAddHaven,
}: {
  character: CharacterData;
  havenDots: number;
  havenPlan: ReturnType<typeof resolveHavenPlan>;
  havenName: string;
  canEdit: boolean;
  onUpdateSystemData: (fields: Record<string, unknown>) => void;
  onAddHaven: (dots: number) => void;
}) {
  const benefits = havenBenefits(havenDots, character.advantages).filter(
    ([, val]) => !val.startsWith("+0 ")
  );
  const availablePlans = havenPlans.filter((p) => p.base === havenDots);

  if (!havenPlan || havenDots <= 0) {
    return (
      <div className="space-y-3 rounded-[var(--radius-control)] border border-dashed border-[var(--border)] bg-[var(--bg-base)]/60 p-6 text-center">
        <Home className="mx-auto h-8 w-8 text-[var(--accent-muted)]" />
        <div className="space-y-1">
          <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
            Sem Refúgio Consagrado
          </h3>
          <p className="text-xs text-[var(--text-muted)]">
            Este vampiro ainda não possui um Refúgio registrado em Antecedentes (ou tem o defeito Sem Refúgio).
          </p>
        </div>
        {canEdit && (
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            {[1, 2, 3].map((dots) => (
              <button
                key={dots}
                type="button"
                onClick={() => onAddHaven(dots)}
                className="btn-ghost-glass min-h-9 rounded-[var(--radius-control)] px-3 text-xs font-semibold"
              >
                + Refúgio ({dots}•)
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {canEdit && (
        <div className="grid gap-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/75 p-3.5 sm:grid-cols-2">
          <FieldInput
            label="Nome do Refúgio"
            value={havenName}
            disabled={!canEdit}
            onChange={(next) => onUpdateSystemData({ havenName: next })}
          />
          {availablePlans.length > 0 && (
            <div className="space-y-1">
              <span className="text-[11px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                Planta do Imóvel
              </span>
              <div className="flex flex-wrap gap-1.5">
                {availablePlans.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={havenPlan.id === p.id}
                    onClick={() => onUpdateSystemData({ havenSite: p.id })}
                    className={cn(
                      "rounded-[var(--radius-control)] border px-2.5 py-1.5 text-xs transition",
                      havenPlan.id === p.id
                        ? "border-[var(--accent)] bg-[var(--accent)]/20 font-semibold text-[var(--text-primary)]"
                        : "border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--accent)]"
                    )}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <HavenDrawing
        residents={readResidents(character.systemData?.havenResidents)}
        plan={havenPlan}
        purchases={character.advantages}
        name={havenName}
      />

      <section className="space-y-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/75 p-4">
        <div className="flex items-center justify-between">
          <h4 className="font-display text-sm font-semibold text-[var(--text-primary)]">
            Resumo Tático do Refúgio ({havenDots}•)
          </h4>
          <span className="text-[10px] text-[var(--text-muted)]">V5 · pp. 188–189</span>
        </div>
        {benefits.length > 0 ? (
          <dl className="grid gap-2 sm:grid-cols-2">
            {benefits.map(([label, value]) => (
              <div key={label} className="rounded-[var(--radius-control)] border border-white/10 bg-[var(--bg-surface)] px-3 py-2 text-xs">
                <dt className="font-semibold text-amber-200">{label}</dt>
                <dd className="mt-0.5 text-[var(--text-secondary)]">{value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-xs text-[var(--text-muted)]">
            Santuário básico para descanso diurno. Adicione melhorias ou anexos em Vantagens para bônus táticos.
          </p>
        )}
      </section>
    </div>
  );
}
