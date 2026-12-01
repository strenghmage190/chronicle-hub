"use client";

import {
  AlertTriangle,
  ArrowLeft,
  Backpack,
  BookMarked,
  Check,
  Dices,
  Droplet,
  Flame,
  Info,
  Loader2,
  Lock,
  Plus,
  Printer,
  RefreshCw,
  Shield,
  Sparkles,
  Swords,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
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
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { subscribeCampaignMembers } from "@/lib/firebase/campaigns";
import {
  deleteCharacter,
  subscribeCharacter,
  updateCharacter,
} from "@/lib/firebase/characters";
import {
  getV5PowersByDiscipline,
  V5_ADVANTAGES_CATALOG,
} from "@/lib/compendium/vtm-v5";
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
  calcDerivedHealthMax,
  calcDerivedWillpowerMax,
  getBloodPotencyInfo,
} from "@/lib/v5/rules";
import type {
  AdvantageType,
  AttributeKey,
  CampaignMember,
  CharacterData,
  Discipline,
  DisciplinePower,
  SkillKey,
} from "@/lib/v5/types";

type SheetTab = "attributes" | "disciplines" | "advantages" | "inventory" | "secrets";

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
    .split("+")
    .map((p) => normalizeToken(p))
    .filter(Boolean);
  if (parts.length === 0) return Math.max(1, disciplineRating);

  let total = 0;
  for (const part of parts) {
    const attr = ATTRIBUTES.find((a) => normalizeToken(a.label) === part);
    if (attr) {
      total += character.attributes[attr.key] ?? 1;
      continue;
    }
    const skill = SKILLS.find((s) => normalizeToken(s.label) === part);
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
  const [activeTab, setActiveTab] = useState<SheetTab>("attributes");
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
  const [bpModalOpen, setBpModalOpen] = useState(false);

  // Realtime visual feedback animations
  const [flashEffect, setFlashEffect] = useState<"none" | "damage" | "xp">("none");
  const prevSnapshotRef = useRef<CharacterData | null>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingPatchRef = useRef<Partial<CharacterData>>({});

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
        setCharacter(incoming);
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
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [campaign.id, characterId, isStoryteller, pushToast]);

  const canEdit = Boolean(
    character && (isStoryteller || (user && character.userId === user.uid))
  );

  const queuePatch = useCallback(
    (patch: Partial<CharacterData>, immediate = false) => {
      if (!character || !canEdit) return;
      setCharacter((prev) => (prev ? { ...prev, ...patch } : prev));
      pendingPatchRef.current = { ...pendingPatchRef.current, ...patch };
      setSaveState("saving");

      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);

      const flush = async () => {
        const toSave = { ...pendingPatchRef.current };
        pendingPatchRef.current = {};
        try {
          await updateCharacter(campaign.id, character.id, toSave);
          setSaveState("saved");
          setTimeout(() => setSaveState("idle"), 1600);
        } catch (err) {
          setSaveState("idle");
          pushToast({
            title: "Falha ao salvar alteração",
            description: formatFirebaseError(err),
            variant: "error",
          });
        }
      };

      if (immediate) {
        void flush();
      } else {
        saveTimerRef.current = setTimeout(() => void flush(), 550);
      }
    },
    [campaign.id, canEdit, character, pushToast]
  );

  const handleDeleteCharacter = async () => {
    if (!character || !canEdit) return;
    if (!window.confirm(`Excluir permanentemente a ficha de "${character.name}"?`)) {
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
        <div className="h-44 animate-pulse rounded-2xl border border-[#2a2a2e] bg-[#161618]" />
        <div className="h-96 animate-pulse rounded-2xl border border-[#2a2a2e] bg-[#161618]" />
      </div>
    );
  }

  if (!character) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <p className="font-display text-xl text-zinc-200">Ficha não encontrada</p>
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
  const clanDef = V5_CLANS.find((c) => c.name === character.clan);

  // Use the latest optimistic values so rapid +/- clicks never overwrite each other.
  const currentCharacter = {
    ...character,
    ...pendingPatchRef.current,
  } as CharacterData;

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

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-5 sm:px-6">
      {/* Top Action Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/c/${campaign.id}/characters`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-100"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para Fichas
        </Link>

        <div className="flex flex-wrap items-center gap-2.5">
          {isStoryteller && members.length > 0 ? (
            <label className="inline-flex items-center gap-1.5 rounded-lg border border-[#2a2a2e] bg-[#141416] px-2.5 py-1 text-[11px] text-zinc-300">
              <span className="text-zinc-500">Dono:</span>
              <select
                value={character.userId}
                onChange={(e) => {
                  const nextUid = e.target.value;
                  const targetMember = members.find((m) => m.uid === nextUid);
                  queuePatch(
                    {
                      userId: nextUid,
                      playerName: targetMember?.displayName ?? character.playerName,
                    },
                    true
                  );
                }}
                className="bg-transparent font-medium text-zinc-100 focus:outline-none"
              >
                {members.map((m) => (
                  <option key={m.uid} value={m.uid} className="bg-zinc-900">
                    {m.displayName} {m.role === "storyteller" ? "(Mestre)" : ""}
                  </option>
                ))}
              </select>
            </label>
          ) : null}

          {!canEdit ? (
            <span className="rounded-full border border-[#2a2a2e] bg-zinc-900 px-3 py-1 text-xs text-zinc-400">
              Somente Leitura
            </span>
          ) : saveState === "saving" ? (
            <span className="inline-flex items-center gap-1.5 text-xs text-zinc-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-red-400" />
              Salvando...
            </span>
          ) : saveState === "saved" ? (
            <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
              <Check className="h-3.5 w-3.5" />
              Salvo em tempo real
            </span>
          ) : null}

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2a2a2e] px-2.5 py-1.5 text-xs text-zinc-300 hover:border-zinc-500 hover:text-zinc-100"
            title="Imprimir ou salvar ficha como PDF"
          >
            <Printer className="h-3.5 w-3.5" />
            Imprimir / PDF
          </button>

          {canEdit ? (
            <button
              type="button"
              onClick={handleDeleteCharacter}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2a2a2e] px-2.5 py-1.5 text-xs text-zinc-400 hover:border-red-800 hover:text-red-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Excluir
            </button>
          ) : null}
        </div>
      </div>

      {/* Main Sheet Container with Hunger 5 Pulsing Border + Realtime Flash */}
      <div
        className={cn(
          "space-y-6 rounded-2xl border bg-[#161618]/95 p-4 shadow-2xl transition-all sm:p-6",
          character.hunger >= 5 ? "animate-hunger-pulse border-red-600" : "border-[#2a2a2e]",
          flashEffect === "damage" && "animate-damage-flash",
          flashEffect === "xp" && "animate-xp-glow"
        )}
      >
        {character.hunger >= 5 ? (
          <div className="flex items-center gap-2 rounded-xl border border-red-600/70 bg-red-950/70 px-3.5 py-2 text-xs font-semibold text-red-100">
            <Flame className="h-4 w-4 shrink-0 text-red-400" />
            <span>
              A Besta Ruge (Fome 5): você precisa se alimentar antes de sucumbir ao frenesi de fome.
            </span>
          </div>
        ) : null}

        {/* 1. Character Header */}
        <section className="grid gap-5 lg:grid-cols-[200px_1fr]">
          <div className="space-y-2.5">
            {character.avatarUrl ? (
              <img
                src={character.avatarUrl}
                alt={character.name}
                className="aspect-square w-full max-w-[200px] rounded-2xl border border-[#2a2a2e] object-cover shadow-lg"
              />
            ) : (
              <div className="flex aspect-square w-full max-w-[200px] flex-col items-center justify-center rounded-2xl border border-red-900/50 bg-gradient-to-br from-[#8a0303]/30 to-[#0d0d0d] p-4 text-center">
                <span className="font-display text-5xl font-bold text-red-300">
                  {character.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="mt-1 text-xs text-zinc-400">{character.clan}</span>
              </div>
            )}
            {canEdit ? (
              <ImageUpload
                label=""
                value={character.avatarUrl}
                onChange={(nextUrl) => queuePatch({ avatarUrl: nextUrl }, true)}
                placeholder="URL do retrato..."
                aspect={1}
              />
            ) : null}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <FieldInput
              label="Nome do Personagem"
              value={character.name}
              disabled={!canEdit}
              onChange={(v) => queuePatch({ name: v })}
              bold
            />
            <FieldInput
              label="Jogador"
              value={character.playerName}
              disabled={!canEdit}
              onChange={(v) => queuePatch({ playerName: v })}
            />
            <div className="space-y-1">
              <label className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                Clã
              </label>
              <select
                disabled={!canEdit}
                value={character.clan}
                onChange={(e) => queuePatch({ clan: e.target.value }, true)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100 focus:border-red-700 focus:outline-none disabled:opacity-75"
              >
                {V5_CLANS.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
              {clanDef ? (
                <p className="text-[10px] text-zinc-500">
                  Afinidades: {clanDef.disciplines.join(", ")}
                </p>
              ) : null}
            </div>

            <FieldInput
              label="Conceito"
              value={character.concept}
              disabled={!canEdit}
              onChange={(v) => queuePatch({ concept: v })}
            />
            <div className="space-y-1">
              <label className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                Predador
              </label>
              <select
                disabled={!canEdit}
                value={character.predatorType}
                onChange={(e) => queuePatch({ predatorType: e.target.value }, true)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100 focus:border-red-700 focus:outline-none disabled:opacity-75"
              >
                {PREDATOR_TYPES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <FieldInput
              label="Senhor (Sire)"
              value={character.sire}
              disabled={!canEdit}
              onChange={(v) => queuePatch({ sire: v })}
            />

            <FieldInput
              label="Ambição"
              value={character.ambition}
              disabled={!canEdit}
              onChange={(v) => queuePatch({ ambition: v })}
            />
            <FieldInput
              label="Desejo"
              value={character.desire}
              disabled={!canEdit}
              onChange={(v) => queuePatch({ desire: v })}
            />

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                  Geração
                </label>
                <input
                  type="number"
                  min={4}
                  max={16}
                  disabled={!canEdit}
                  value={character.generation}
                  onChange={(e) =>
                    queuePatch({
                      generation: Math.max(4, Math.min(16, Number(e.target.value) || 13)),
                    })
                  }
                  className="font-mono-num w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100 focus:border-red-700 focus:outline-none disabled:opacity-75"
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
                    Pot. Sangue
                  </label>
                  <button
                    type="button"
                    onClick={() => setBpModalOpen(true)}
                    className="text-zinc-400 hover:text-red-300"
                    title="Ver tabela de Potência do Sangue V5"
                  >
                    <Info className="h-3.5 w-3.5" />
                  </button>
                </div>
                <input
                  type="number"
                  min={0}
                  max={10}
                  disabled={!canEdit}
                  value={character.bloodPotency}
                  onChange={(e) =>
                    queuePatch({
                      bloodPotency: Math.max(0, Math.min(10, Number(e.target.value) || 0)),
                    })
                  }
                  className="font-mono-num w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100 focus:border-red-700 focus:outline-none disabled:opacity-75"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 2. Dynamic V5 Trackers Bar */}
        <section className="grid gap-3 lg:grid-cols-2">
          <ThreeStateTracker
            label="Vitalidade"
            max={character.healthMax}
            superficial={character.healthSuperficial}
            aggravated={character.healthAggravated}
            disabled={!canEdit}
            onBoxClick={(_idx, state) => handleTrackerBoxClick("health", state)}
            onQuickDelta={(kind, delta) => handleTrackerQuickDelta("health", kind, delta)}
          />

          <ThreeStateTracker
            label="Força de Vontade"
            max={character.willpowerMax}
            superficial={character.willpowerSuperficial}
            aggravated={character.willpowerAggravated}
            disabled={!canEdit}
            onBoxClick={(_idx, state) => handleTrackerBoxClick("willpower", state)}
            onQuickDelta={(kind, delta) => handleTrackerQuickDelta("willpower", kind, delta)}
          />

          <div className="flex flex-col justify-between gap-3 rounded-xl border border-[#2a2a2e] bg-[#141416] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Droplet className="h-4 w-4 text-red-500" />
                <span className="text-xs font-semibold tracking-wider text-zinc-300 uppercase">
                  Fome ({character.hunger}/5)
                </span>
              </div>
              <span className="text-[11px] text-zinc-500">
                Surto de Sangue: <strong className="text-zinc-300">{bpInfo.bloodSurge}</strong> ·
                Severidade da Perdição:{" "}
                <strong className="text-red-300">{bpInfo.baneSeverity}</strong>
              </span>
            </div>
            <HungerTracker
              value={character.hunger}
              disabled={!canEdit}
              onChange={(next) => queuePatch({ hunger: next }, true)}
            />
          </div>

          <HumanityTracker
            humanity={character.humanity}
            stains={character.stains}
            disabled={!canEdit}
            onChange={(next) =>
              queuePatch({ humanity: next.humanity, stains: next.stains }, true)
            }
          />
        </section>

        {/* XP Summary Strip */}
        <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-700/30 bg-[#141310] px-4 py-3">
          <div className="flex flex-wrap items-center gap-5">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-400" />
              <span className="text-xs font-semibold tracking-wider text-zinc-300 uppercase">
                Experiência (XP)
              </span>
            </div>
            <div className="flex items-center gap-3">
              <label className="text-xs text-zinc-400">
                Disponível:
                <input
                  type="number"
                  min={0}
                  disabled={!canEdit}
                  value={character.xpCurrent}
                  onChange={(e) =>
                    queuePatch({ xpCurrent: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className="font-mono-num ml-2 w-20 rounded-lg border border-[#2a2a2e] bg-[#0d0d0d] px-2.5 py-1 text-sm font-bold text-amber-300 focus:border-amber-500 focus:outline-none disabled:opacity-75"
                />
              </label>
              <label className="text-xs text-zinc-400">
                Total Acumulado:
                <input
                  type="number"
                  min={0}
                  disabled={!canEdit}
                  value={character.xpTotal}
                  onChange={(e) =>
                    queuePatch({ xpTotal: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className="font-mono-num ml-2 w-20 rounded-lg border border-[#2a2a2e] bg-[#0d0d0d] px-2.5 py-1 text-sm text-zinc-200 focus:border-amber-500 focus:outline-none disabled:opacity-75"
                />
              </label>
            </div>
          </div>

          {canEdit ? (
            <div className="flex items-center gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  const nextMax = calcDerivedHealthMax(character.attributes.stamina);
                  const nextAgg = Math.min(character.healthAggravated, nextMax);
                  const nextSup = Math.min(character.healthSuperficial, nextMax - nextAgg);
                  queuePatch(
                    {
                      healthMax: nextMax,
                      healthAggravated: nextAgg,
                      healthSuperficial: nextSup,
                    },
                    true
                  );
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#2a2a2e] bg-zinc-900 px-2.5 py-1.5 text-zinc-300 hover:border-zinc-500"
                title="Recalcular Vitalidade Máxima = Vigor + 3"
              >
                <RefreshCw className="h-3 w-3" />
                Vital. ({calcDerivedHealthMax(character.attributes.stamina)})
              </button>
              <button
                type="button"
                onClick={() => {
                  const nextMax = calcDerivedWillpowerMax(
                    character.attributes.composure,
                    character.attributes.resolve
                  );
                  const nextAgg = Math.min(character.willpowerAggravated, nextMax);
                  const nextSup = Math.min(character.willpowerSuperficial, nextMax - nextAgg);
                  queuePatch(
                    {
                      willpowerMax: nextMax,
                      willpowerAggravated: nextAgg,
                      willpowerSuperficial: nextSup,
                    },
                    true
                  );
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#2a2a2e] bg-zinc-900 px-2.5 py-1.5 text-zinc-300 hover:border-zinc-500"
                title="Recalcular Força de Vontade Máxima = Autocontrole + Perseverança"
              >
                <RefreshCw className="h-3 w-3" />
                FdV (
                {calcDerivedWillpowerMax(
                  character.attributes.composure,
                  character.attributes.resolve
                )}
                )
              </button>
            </div>
          ) : null}
        </section>

        {/* 3. Sheet Navigation Tabs */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-[#2a2a2e] pb-2">
          <TabButton
            active={activeTab === "attributes"}
            onClick={() => setActiveTab("attributes")}
            icon={Swords}
            label="Atributos & Perícias"
          />
          <TabButton
            active={activeTab === "disciplines"}
            onClick={() => setActiveTab("disciplines")}
            icon={Flame}
            label={`Disciplinas (${character.disciplines.length})`}
          />
          <TabButton
            active={activeTab === "advantages"}
            onClick={() => setActiveTab("advantages")}
            icon={Shield}
            label="Vantagens & Pilares"
          />
          <TabButton
            active={activeTab === "inventory"}
            onClick={() => setActiveTab("inventory")}
            icon={Backpack}
            label="Inventário & Notas"
          />
          {isStoryteller ? (
            <TabButton
              active={activeTab === "secrets"}
              onClick={() => setActiveTab("secrets")}
              icon={Lock}
              label="Segredos do Mestre"
              purple
            />
          ) : null}
        </div>

        {/* 4. Tab Content */}
        {activeTab === "attributes" ? (
          <AttributesAndSkillsTab
            character={character}
            canEdit={canEdit}
            onAttributeChange={(key, val) =>
              queuePatch({
                attributes: { ...character.attributes, [key]: val },
              })
            }
            onSkillChange={(key, val) =>
              queuePatch({
                skills: { ...character.skills, [key]: val },
              })
            }
            onSpecialtiesChange={(specialties) => queuePatch({ specialties }, true)}
          />
        ) : null}

        {activeTab === "disciplines" ? (
          <DisciplinesTab
            character={character}
            disciplines={character.disciplines}
            canEdit={canEdit}
            onChange={(disciplines) => queuePatch({ disciplines }, true)}
          />
        ) : null}

        {activeTab === "advantages" ? (
          <AdvantagesAndTouchstonesTab
            advantages={character.advantages}
            touchstones={character.touchstones}
            canEdit={canEdit}
            onAdvantagesChange={(advantages) => queuePatch({ advantages }, true)}
            onTouchstonesChange={(touchstones) => queuePatch({ touchstones }, true)}
          />
        ) : null}

        {activeTab === "inventory" ? (
          <InventoryAndNotesTab
            inventory={character.inventory}
            personalNotes={character.personalNotes}
            canEdit={canEdit}
            onInventoryChange={(inventory) => queuePatch({ inventory }, true)}
            onNotesChange={(personalNotes) => queuePatch({ personalNotes })}
          />
        ) : null}

        {activeTab === "secrets" && isStoryteller ? (
          <SecretNotesPanel
            campaignId={campaign.id}
            entityType="character"
            entityId={character.id}
            entityTitle={character.name}
          />
        ) : null}
      </div>

      {/* Blood Potency Table Modal */}
      <Modal
        open={bpModalOpen}
        onClose={() => setBpModalOpen(false)}
        title="Tabela de Potência do Sangue (V5)"
        subtitle="Referência oficial do livro básico (p. 216)"
        maxWidthClass="max-w-3xl"
      >
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#2a2a2e] text-zinc-400">
                <th className="px-2 py-2">Nível</th>
                <th className="px-2 py-2">Surto</th>
                <th className="px-2 py-2">Cura / Teste</th>
                <th className="px-2 py-2">Bônus Poder</th>
                <th className="px-2 py-2">Re-rolar Teste</th>
                <th className="px-2 py-2">Perdição</th>
                <th className="px-2 py-2">Penalidade de Alimentação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2a2a2e]/60">
              {BLOOD_POTENCY_TABLE.map((row) => (
                <tr
                  key={row.level}
                  className={cn(
                    row.level === character.bloodPotency
                      ? "bg-[#8a0303]/25 text-white"
                      : "text-zinc-300"
                  )}
                >
                  <td className="font-mono-num px-2 py-2 font-bold">{row.level}</td>
                  <td className="px-2 py-2">{row.bloodSurge}</td>
                  <td className="px-2 py-2">{row.mending}</td>
                  <td className="px-2 py-2">{row.powerBonus}</td>
                  <td className="px-2 py-2">{row.rouseReroll}</td>
                  <td className="font-mono-num px-2 py-2">{row.baneSeverity}</td>
                  <td className="px-2 py-2 text-zinc-400">{row.feedingPenalty}</td>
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
      <label className="text-[11px] font-semibold tracking-wider text-zinc-400 uppercase">
        {label}
      </label>
      <input
        type="text"
        disabled={disabled}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={cn(
          "w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100 focus:border-red-700 focus:outline-none disabled:opacity-75",
          bold && "font-display font-semibold"
        )}
      />
    </div>
  );
}

function TabButton({
  active,
  onClick,
  icon: Icon,
  label,
  purple = false,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof Swords;
  label: string;
  purple?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition",
        active
          ? purple
            ? "border-violet-600 bg-violet-950/70 text-violet-100"
            : "border-red-700 bg-[#8a0303]/30 text-white"
          : "border-transparent bg-zinc-900/60 text-zinc-400 hover:text-zinc-100"
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}

function AttributesAndSkillsTab({
  character,
  canEdit,
  onAttributeChange,
  onSkillChange,
  onSpecialtiesChange,
}: {
  character: CharacterData;
  canEdit: boolean;
  onAttributeChange: (key: AttributeKey, val: number) => void;
  onSkillChange: (key: SkillKey, val: number) => void;
  onSpecialtiesChange: (next: CharacterData["specialties"]) => void;
}) {
  const categories = ["physical", "social", "mental"] as const;
  const [specSkill, setSpecSkill] = useState<SkillKey>("stealth");
  const [specLabel, setSpecLabel] = useState("");

  const addSpecialty = () => {
    if (!specLabel.trim()) return;
    onSpecialtiesChange([
      ...character.specialties,
      { id: makeId(), skill: specSkill, label: specLabel.trim() },
    ]);
    setSpecLabel("");
  };

  return (
    <div className="space-y-6">
      {/* Attributes 3 columns */}
      <div>
        <h3 className="font-display mb-3 text-base font-semibold text-zinc-200">
          Atributos
        </h3>
        <div className="grid gap-4 md:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat}
              className="space-y-2.5 rounded-xl border border-[#2a2a2e] bg-[#141416] p-3.5"
            >
              <p className="border-b border-[#2a2a2e] pb-1.5 text-xs font-semibold tracking-wider text-red-400 uppercase">
                {ATTRIBUTE_CATEGORY_LABELS[cat]}
              </p>
              {ATTRIBUTES.filter((a) => a.category === cat).map((attr) => (
                <div key={attr.key} className="flex items-center justify-between gap-2">
                  <span className="text-sm text-zinc-200">{attr.label}</span>
                  <DotRating
                    value={character.attributes[attr.key] ?? 1}
                    min={1}
                    max={5}
                    disabled={!canEdit}
                    label={attr.label}
                    onChange={(v) => onAttributeChange(attr.key, v)}
                  />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Skills 3 columns */}
      <div>
        <h3 className="font-display mb-3 text-base font-semibold text-zinc-200">
          Perícias
        </h3>
        <div className="grid gap-4 md:grid-cols-3">
          {categories.map((cat) => (
            <div
              key={cat}
              className="space-y-2.5 rounded-xl border border-[#2a2a2e] bg-[#141416] p-3.5"
            >
              <p className="border-b border-[#2a2a2e] pb-1.5 text-xs font-semibold tracking-wider text-zinc-400 uppercase">
                {ATTRIBUTE_CATEGORY_LABELS[cat]}
              </p>
              {SKILLS.filter((s) => s.category === cat).map((skill) => {
                const specs = character.specialties.filter((sp) => sp.skill === skill.key);
                return (
                  <div key={skill.key} className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          requestDiceRoll({
                            label: skill.label,
                            characterId: character.id,
                            characterName: character.name,
                            v5Pool: Math.max(1, character.skills[skill.key] ?? 0),
                            v5Hunger: character.hunger,
                            v5BloodPotency: character.bloodPotency,
                            v5WillpowerAvailable: Math.max(
                              0,
                              character.willpowerMax -
                                character.willpowerSuperficial -
                                character.willpowerAggravated
                            ),
                          })
                        }
                        title={`Rolar ${skill.label} no rolador`}
                        className="inline-flex items-center gap-1.5 text-left text-sm text-zinc-200 transition hover:text-red-300"
                      >
                        <Dices className="no-print h-3.5 w-3.5 text-zinc-500" />
                        <span>{skill.label}</span>
                      </button>
                      <DotRating
                        value={character.skills[skill.key] ?? 0}
                        min={0}
                        max={5}
                        disabled={!canEdit}
                        label={skill.label}
                        onChange={(v) => onSkillChange(skill.key, v)}
                      />
                    </div>
                    {specs.length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {specs.map((sp) => (
                          <span
                            key={sp.id}
                            className="inline-flex items-center gap-1 rounded bg-zinc-900 px-1.5 py-0.5 text-[10px] text-zinc-400"
                          >
                            {sp.label}
                            {canEdit ? (
                              <button
                                type="button"
                                onClick={() =>
                                  onSpecialtiesChange(
                                    character.specialties.filter((x) => x.id !== sp.id)
                                  )
                                }
                                className="text-zinc-500 hover:text-red-400"
                                aria-label={`Remover especialização ${sp.label}`}
                              >
                                ×
                              </button>
                            ) : null}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Add Specialty */}
      {canEdit ? (
        <div className="flex flex-wrap items-end gap-2 rounded-xl border border-[#2a2a2e] bg-[#141416] p-3.5">
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-zinc-400">Perícia</label>
            <select
              value={specSkill}
              onChange={(e) => setSpecSkill(e.target.value as SkillKey)}
              className="rounded-lg border border-[#2a2a2e] bg-[#0d0d0d] px-2.5 py-1.5 text-xs text-zinc-100"
            >
              {SKILLS.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
          <div className="min-w-[180px] flex-1 space-y-1">
            <label className="text-[11px] font-medium text-zinc-400">
              Nova Especialização
            </label>
            <input
              type="text"
              value={specLabel}
              onChange={(e) => setSpecLabel(e.target.value)}
              placeholder="Ex.: Espingardas, Sedução, Sombras..."
              className="w-full rounded-lg border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-1.5 text-xs text-zinc-100 focus:border-red-700 focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={addSpecialty}
            className="inline-flex items-center gap-1 rounded-lg bg-[#8a0303] px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Adicionar
          </button>
        </div>
      ) : null}
    </div>
  );
}

function DisciplinesTab({
  character,
  disciplines,
  canEdit,
  onChange,
}: {
  character: CharacterData;
  disciplines: Discipline[];
  canEdit: boolean;
  onChange: (next: Discipline[]) => void;
}) {
  const [newDiscipline, setNewDiscipline] = useState<string>(V5_DISCIPLINES[0]);

  const addDiscipline = () => {
    if (disciplines.some((d) => d.name.toLowerCase() === newDiscipline.toLowerCase())) {
      return;
    }
    onChange([
      ...disciplines,
      { id: makeId(), name: newDiscipline, level: 1, powers: [] },
    ]);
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
      {canEdit ? (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#2a2a2e] bg-[#141416] p-3.5">
          <select
            value={newDiscipline}
            onChange={(e) => setNewDiscipline(e.target.value)}
            className="rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
          >
            {V5_DISCIPLINES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={addDiscipline}
            className="inline-flex items-center gap-1.5 rounded-xl bg-violet-800 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-700"
          >
            <Plus className="h-3.5 w-3.5" />
            Adicionar Disciplina
          </button>
        </div>
      ) : null}

      {disciplines.length === 0 ? (
        <p className="rounded-xl border border-dashed border-[#2a2a2e] p-6 text-center text-sm text-zinc-500">
          Nenhuma Disciplina adicionada ainda.
        </p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {disciplines.map((disc) => (
            <div
              key={disc.id}
              className="space-y-3 rounded-xl border border-[#2a2a2e] bg-[#141416] p-4"
            >
              <div className="flex items-center justify-between gap-2 border-b border-[#2a2a2e] pb-2.5">
                <h4 className="font-display text-base font-semibold text-violet-200">
                  {disc.name}
                </h4>
                <div className="flex items-center gap-3">
                  <DotRating
                    value={disc.level}
                    min={0}
                    max={5}
                    accent="purple"
                    disabled={!canEdit}
                    label={disc.name}
                    onChange={(level) =>
                      onChange(
                        disciplines.map((d) => (d.id === disc.id ? { ...d, level } : d))
                      )
                    }
                  />
                  {canEdit ? (
                    <button
                      type="button"
                      onClick={() =>
                        onChange(disciplines.filter((d) => d.id !== disc.id))
                      }
                      className="text-zinc-500 hover:text-red-400"
                      aria-label={`Remover ${disc.name}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  ) : null}
                </div>
              </div>

              <div className="space-y-2.5">
                {disc.powers.map((power) => (
                  <div
                    key={power.id}
                    className="space-y-2 rounded-lg border border-[#2a2a2e] bg-[#0d0d0d] p-3"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={power.name}
                        onChange={(e) =>
                          updatePower(disc.id, power.id, { name: e.target.value })
                        }
                        className="min-w-[140px] flex-1 rounded border border-[#2a2a2e] bg-[#161618] px-2 py-1 text-xs font-semibold text-zinc-100"
                      />
                      <input
                        type="number"
                        min={1}
                        max={5}
                        disabled={!canEdit}
                        value={power.level}
                        onChange={(e) =>
                          updatePower(disc.id, power.id, {
                            level: Math.max(1, Math.min(5, Number(e.target.value) || 1)),
                          })
                        }
                        className="font-mono-num w-14 rounded border border-[#2a2a2e] bg-[#161618] px-2 py-1 text-center text-xs text-violet-300"
                        title="Nível do poder"
                      />
                      {canEdit ? (
                        <button
                          type="button"
                          onClick={() =>
                            onChange(
                              disciplines.map((d) =>
                                d.id === disc.id
                                  ? {
                                      ...d,
                                      powers: d.powers.filter((p) => p.id !== power.id),
                                    }
                                  : d
                              )
                            )
                          }
                          className="text-zinc-500 hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      ) : null}
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2">
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={power.cost}
                        onChange={(e) =>
                          updatePower(disc.id, power.id, { cost: e.target.value })
                        }
                        placeholder="Custo (ex.: 1 Teste de Sangue)"
                        className="rounded border border-[#2a2a2e] bg-[#161618] px-2 py-1 text-[11px] text-red-300 placeholder:text-zinc-600"
                      />
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          disabled={!canEdit}
                          value={power.dicePool}
                          onChange={(e) =>
                            updatePower(disc.id, power.id, { dicePool: e.target.value })
                          }
                          placeholder="Parada (ex.: Carisma + Dominação)"
                          className="min-w-0 flex-1 rounded border border-[#2a2a2e] bg-[#161618] px-2 py-1 text-[11px] text-zinc-300 placeholder:text-zinc-600"
                        />
                        {power.dicePool.trim() ? (
                          <button
                            type="button"
                            onClick={() =>
                              requestDiceRoll({
                                label: `${disc.name}: ${power.name || "Poder"} (${power.dicePool})`,
                                characterId: character.id,
                                characterName: character.name,
                                v5Pool: estimateV5PoolFromFormula(
                                  power.dicePool,
                                  character,
                                  disc.level
                                ),
                                v5Hunger: character.hunger,
                                v5BloodPotency: character.bloodPotency,
                                v5WillpowerAvailable: Math.max(
                                  0,
                                  character.willpowerMax -
                                    character.willpowerSuperficial -
                                    character.willpowerAggravated
                                ),
                              })
                            }
                            title={`Abrir rolador para ${power.name || disc.name}`}
                            className="no-print inline-flex shrink-0 items-center gap-1 rounded border border-red-900/40 bg-red-950/30 px-2 py-1 text-[10px] font-medium text-red-200 hover:bg-red-900/40"
                          >
                            <Dices className="h-3 w-3" />
                            Rolar
                          </button>
                        ) : null}
                      </div>
                    </div>
                    <textarea
                      rows={2}
                      disabled={!canEdit}
                      value={power.description}
                      onChange={(e) =>
                        updatePower(disc.id, power.id, { description: e.target.value })
                      }
                      placeholder="Descrição do efeito..."
                      className="w-full rounded border border-[#2a2a2e] bg-[#161618] p-2 text-xs text-zinc-300 placeholder:text-zinc-600"
                    />
                  </div>
                ))}

                {canEdit ? (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => addPower(disc.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-violet-300 hover:text-violet-200"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Poder manual
                    </button>
                    {(() => {
                      const catalog = getV5PowersByDiscipline(disc.name);
                      if (catalog.length === 0) return null;
                      return (
                        <select
                          aria-label={`Adicionar poder de ${disc.name} do compêndio`}
                          value=""
                          onChange={(e) => {
                            const pow = catalog.find((p) => p.id === e.target.value);
                            if (!pow) return;
                            onChange(
                              disciplines.map((d) =>
                                d.id === disc.id
                                  ? {
                                      ...d,
                                      powers: [
                                        ...d.powers,
                                        {
                                          id: makeId(),
                                          name: pow.name,
                                          level: pow.level,
                                          cost: pow.cost,
                                          dicePool: pow.dicePool,
                                          description: pow.amalgam
                                            ? `[Amálgama: ${pow.amalgam}] ${pow.summary}`
                                            : pow.summary,
                                        },
                                      ],
                                    }
                                  : d
                              )
                            );
                          }}
                          className="rounded-lg border border-[#2a2a2e] bg-[#0d0d0d] px-2.5 py-1 text-xs text-zinc-200"
                        >
                          <option value="">+ Adicionar do Compêndio...</option>
                          {catalog.map((p) => (
                            <option key={p.id} value={p.id}>
                              Nv.{p.level} · {p.name}
                              {p.level > disc.level ? " (acima do nível atual)" : ""}
                            </option>
                          ))}
                        </select>
                      );
                    })()}
                  </div>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function AdvantagesAndTouchstonesTab({
  advantages,
  touchstones,
  canEdit,
  onAdvantagesChange,
  onTouchstonesChange,
}: {
  advantages: CharacterData["advantages"];
  touchstones: CharacterData["touchstones"];
  canEdit: boolean;
  onAdvantagesChange: (next: CharacterData["advantages"]) => void;
  onTouchstonesChange: (next: CharacterData["touchstones"]) => void;
}) {
  const [type, setType] = useState<AdvantageType>("merit");
  const [name, setName] = useState("");
  const [dots, setDots] = useState(1);
  const [description, setDescription] = useState("");

  const [tsName, setTsName] = useState("");
  const [tsConviction, setTsConviction] = useState("");

  const typeLabel: Record<AdvantageType, string> = {
    merit: "Qualidade",
    background: "Antecedente",
    flaw: "Defeito",
    loresheet: "Loresheet",
  };

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Vantagens, Antecedentes e Defeitos */}
      <div className="space-y-3 rounded-xl border border-[#2a2a2e] bg-[#141416] p-4">
        <h4 className="font-display text-base font-semibold text-zinc-200">
          Vantagens, Qualidades & Defeitos
        </h4>

        {canEdit ? (
          <div className="space-y-2 rounded-lg border border-[#2a2a2e] bg-[#0d0d0d] p-3">
            <select
              aria-label="Escolher vantagem ou defeito do compêndio"
              value=""
              onChange={(e) => {
                const entry = V5_ADVANTAGES_CATALOG.find((a) => a.id === e.target.value);
                if (!entry) return;
                setType(entry.type);
                setName(entry.name);
                setDots(entry.minDots);
                setDescription(entry.summary);
              }}
              className="w-full rounded-lg border border-[#2a2a2e] bg-[#161618] px-2.5 py-1.5 text-xs text-zinc-200"
            >
              <option value="">Escolher do Compêndio (preenche os campos abaixo)...</option>
              {V5_ADVANTAGES_CATALOG.map((entry) => (
                <option key={entry.id} value={entry.id}>
                  [{typeLabel[entry.type]}] {entry.name} (
                  {entry.minDots === entry.maxDots
                    ? `${entry.minDots}●`
                    : `${entry.minDots}–${entry.maxDots}●`}
                  )
                </option>
              ))}
            </select>
            <div className="flex flex-wrap gap-2">
              <select
                value={type}
                onChange={(e) => setType(e.target.value as AdvantageType)}
                className="rounded-lg border border-[#2a2a2e] bg-[#161618] px-2.5 py-1.5 text-xs text-zinc-100"
              >
                <option value="merit">Qualidade</option>
                <option value="background">Antecedente</option>
                <option value="flaw">Defeito</option>
                <option value="loresheet">Loresheet</option>
              </select>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Recursos, Refúgio, Segredo Sombrio..."
                className="min-w-[150px] flex-1 rounded-lg border border-[#2a2a2e] bg-[#161618] px-2.5 py-1.5 text-xs text-zinc-100"
              />
              <DotRating value={dots} min={1} max={5} onChange={setDots} />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Notas / efeito..."
                className="flex-1 rounded-lg border border-[#2a2a2e] bg-[#161618] px-2.5 py-1.5 text-xs text-zinc-200"
              />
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
                }}
                className="rounded-lg bg-[#8a0303] px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-800"
              >
                Adicionar
              </button>
            </div>
          </div>
        ) : null}

        <div className="space-y-2">
          {advantages.length === 0 ? (
            <p className="text-xs text-zinc-500">Nenhum item cadastrado.</p>
          ) : (
            advantages.map((adv) => (
              <div
                key={adv.id}
                className="flex items-start justify-between gap-2 rounded-lg border border-[#2a2a2e] bg-[#0d0d0d] p-2.5"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "rounded px-1.5 py-0.5 text-[10px] font-semibold",
                        adv.type === "flaw"
                          ? "bg-red-950 text-red-300"
                          : "bg-zinc-800 text-zinc-300"
                      )}
                    >
                      {typeLabel[adv.type]}
                    </span>
                    <span className="text-sm font-medium text-zinc-100">{adv.name}</span>
                    <span className="font-mono-num text-xs text-red-400">
                      {"●".repeat(adv.dots)}
                    </span>
                  </div>
                  {adv.description ? (
                    <p className="mt-1 text-xs text-zinc-400">{adv.description}</p>
                  ) : null}
                </div>
                {canEdit ? (
                  <button
                    type="button"
                    onClick={() =>
                      onAdvantagesChange(advantages.filter((a) => a.id !== adv.id))
                    }
                    className="text-zinc-500 hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
            ))
          )}
        </div>
      </div>

      {/* Pilares e Convicções */}
      <div className="space-y-3 rounded-xl border border-[#2a2a2e] bg-[#141416] p-4">
        <h4 className="font-display text-base font-semibold text-zinc-200">
          Pilares & Convicções (Touchstones)
        </h4>

        {canEdit ? (
          <div className="space-y-2 rounded-lg border border-[#2a2a2e] bg-[#0d0d0d] p-3">
            <input
              type="text"
              value={tsName}
              onChange={(e) => setTsName(e.target.value)}
              placeholder="Nome do Pilar mortal..."
              className="w-full rounded-lg border border-[#2a2a2e] bg-[#161618] px-2.5 py-1.5 text-xs text-zinc-100"
            />
            <div className="flex gap-2">
              <input
                type="text"
                value={tsConviction}
                onChange={(e) => setTsConviction(e.target.value)}
                placeholder="Convicção ligada a ele..."
                className="flex-1 rounded-lg border border-[#2a2a2e] bg-[#161618] px-2.5 py-1.5 text-xs text-zinc-200"
              />
              <button
                type="button"
                onClick={() => {
                  if (!tsName.trim()) return;
                  onTouchstonesChange([
                    ...touchstones,
                    { id: makeId(), name: tsName.trim(), conviction: tsConviction.trim() },
                  ]);
                  setTsName("");
                  setTsConviction("");
                }}
                className="rounded-lg bg-violet-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-700"
              >
                Adicionar
              </button>
            </div>
          </div>
        ) : null}

        <div className="space-y-2">
          {touchstones.length === 0 ? (
            <p className="text-xs text-zinc-500">Nenhum Pilar cadastrado.</p>
          ) : (
            touchstones.map((ts) => (
              <div
                key={ts.id}
                className="flex items-start justify-between gap-2 rounded-lg border border-[#2a2a2e] bg-[#0d0d0d] p-2.5"
              >
                <div>
                  <p className="text-sm font-medium text-zinc-100">{ts.name}</p>
                  {ts.conviction ? (
                    <p className="text-xs text-zinc-400 italic">
                      &ldquo;{ts.conviction}&rdquo;
                    </p>
                  ) : null}
                </div>
                {canEdit ? (
                  <button
                    type="button"
                    onClick={() =>
                      onTouchstonesChange(touchstones.filter((t) => t.id !== ts.id))
                    }
                    className="text-zinc-500 hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function InventoryAndNotesTab({
  inventory,
  personalNotes,
  canEdit,
  onInventoryChange,
  onNotesChange,
}: {
  inventory: CharacterData["inventory"];
  personalNotes: string;
  canEdit: boolean;
  onInventoryChange: (next: CharacterData["inventory"]) => void;
  onNotesChange: (next: string) => void;
}) {
  const [itemName, setItemName] = useState("");
  const [itemCategory, setItemCategory] = useState("Equipamento");
  const [itemQty, setItemQty] = useState(1);
  const [itemNotes, setItemNotes] = useState("");

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-3 rounded-xl border border-[#2a2a2e] bg-[#141416] p-4">
        <h4 className="font-display text-base font-semibold text-zinc-200">
          Inventário & Pertences
        </h4>

        {canEdit ? (
          <div className="space-y-2 rounded-lg border border-[#2a2a2e] bg-[#0d0d0d] p-3">
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={itemName}
                onChange={(e) => setItemName(e.target.value)}
                placeholder="Item (ex.: Pistola 9mm, Celular descartável)"
                className="min-w-[160px] flex-1 rounded-lg border border-[#2a2a2e] bg-[#161618] px-2.5 py-1.5 text-xs text-zinc-100"
              />
              <input
                type="text"
                value={itemCategory}
                onChange={(e) => setItemCategory(e.target.value)}
                placeholder="Categoria"
                className="w-28 rounded-lg border border-[#2a2a2e] bg-[#161618] px-2.5 py-1.5 text-xs text-zinc-200"
              />
              <input
                type="number"
                min={1}
                max={999}
                value={itemQty}
                onChange={(e) => setItemQty(Math.max(1, Number(e.target.value) || 1))}
                className="font-mono-num w-16 rounded-lg border border-[#2a2a2e] bg-[#161618] px-2 py-1.5 text-center text-xs text-zinc-100"
              />
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={itemNotes}
                onChange={(e) => setItemNotes(e.target.value)}
                placeholder="Observações..."
                className="flex-1 rounded-lg border border-[#2a2a2e] bg-[#161618] px-2.5 py-1.5 text-xs text-zinc-200"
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
                }}
                className="rounded-lg bg-[#8a0303] px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-800"
              >
                Adicionar
              </button>
            </div>
          </div>
        ) : null}

        <div className="space-y-2">
          {inventory.length === 0 ? (
            <p className="text-xs text-zinc-500">Inventário vazio.</p>
          ) : (
            inventory.map((item) => (
              <div
                key={item.id}
                className="flex items-start justify-between gap-2 rounded-lg border border-[#2a2a2e] bg-[#0d0d0d] p-2.5"
              >
                <div>
                  <p className="text-sm font-medium text-zinc-100">
                    <span className="font-mono-num mr-1.5 text-xs text-red-400">
                      {item.quantity}x
                    </span>
                    {item.name}
                    <span className="ml-2 rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400">
                      {item.category}
                    </span>
                  </p>
                  {item.notes ? (
                    <p className="mt-0.5 text-xs text-zinc-400">{item.notes}</p>
                  ) : null}
                </div>
                {canEdit ? (
                  <button
                    type="button"
                    onClick={() =>
                      onInventoryChange(inventory.filter((i) => i.id !== item.id))
                    }
                    className="text-zinc-500 hover:text-red-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                ) : null}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-[#2a2a2e] bg-[#141416] p-4">
        <div className="flex items-center gap-2">
          <BookMarked className="h-4 w-4 text-zinc-400" />
          <h4 className="font-display text-base font-semibold text-zinc-200">
            Anotações Pessoais do Jogador
          </h4>
        </div>
        <textarea
          rows={11}
          disabled={!canEdit}
          value={personalNotes}
          onChange={(e) => onNotesChange(e.target.value)}
          maxLength={20000}
          placeholder="Diário pessoal, contatos, dívidas de favores (Boons), pistas..."
          className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-3 text-sm text-zinc-200 placeholder:text-zinc-600 focus:border-red-700 focus:outline-none disabled:opacity-75"
        />
        {!canEdit ? (
          <p className="flex items-center gap-1.5 text-[11px] text-zinc-500">
            <AlertTriangle className="h-3.5 w-3.5" />
            Apenas o dono da ficha ou o Mestre pode editar estas notas.
          </p>
        ) : null}
      </div>
    </div>
  );
}
