"use client";
import { SheetTabs, useSheetTab } from "./shared/SheetTabs";

import { SheetCockpitLayout } from "./shared/SheetCockpitLayout";
import { Arsenal, InventoryArsenal } from "@/components/compendium/Arsenal";
import "./v20-codex-sheet.css";

import { useCharacterWrites } from "./useCharacterAutoSave";
import { applySheetFields, changedSheetFields } from "@/lib/systems/sheetPatch";

import {
  ArrowLeft,
  Backpack,
  BookMarked,
  BookOpen,
  Dices,
  Droplet,
  Flame,
  Heart,
  Lock,
  Minus,
  Plus,
  Shield,
  Sparkles,
  Trash2,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import type { CompendiumMode } from "@/components/character/CompendiumDrawer";

const CompendiumDrawer = dynamic(
  () => import("@/components/character/CompendiumDrawer").then((m) => m.CompendiumDrawer),
  { ssr: false },
);
import { WodSymbol } from "@/components/rpg/WodSymbol";
import { getClanSymbolSrc, getDisciplineSymbolSrc } from "@/lib/v5/wodAssets";
import { PowerAccordionRow } from "@/components/character/shared/PowerAccordionRow";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { useAuth } from "@/components/providers/AuthProvider";
import { V20HealthTrack } from "./shared/V20HealthTrack";
import { DotRating } from "@/components/ui/DotRating";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useToast } from "@/components/ui/ToastProvider";
import { clearActiveCharacter, setActiveCharacter } from "@/lib/dice/activeCharacter";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { subscribeCampaignMembers } from "@/lib/firebase/campaigns";
import {
  adjustV20Resource,
  cycleV20Health,
  deleteCharacter,
  subscribeCharacter,
} from "@/lib/firebase/characters";
import {
  applyV20ResourceDelta,
  cycleV20HealthBox,
  getV20GenerationRules,
  getV20WoundPenalty,
  normalizeV20Data,
  V20_ABILITIES,
  V20_ATTRIBUTES,
  V20_BACKGROUNDS,
  V20_CLANS,
  V20_DISCIPLINES,
  type V20NamedTrait,
  type V20SystemData,
} from "@/lib/systems/v20";
import { getV20PowersByDiscipline, V20_FLAWS_CATALOG, V20_MERITS_CATALOG } from "@/lib/compendium/vtm-v20";
import { cn } from "@/lib/utils";
import type { CampaignMember, CharacterData, Discipline } from "@/lib/v5/types";

type V20Tab = "traits" | "disciplines" | "merits" | "secrets";

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function V20CharacterSheet({ characterId }: { characterId: string }) {
  const { campaign, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const router = useRouter();
  const { pushToast } = useToast();

  const [character, setCharacter] = useState<CharacterData | null>(null);
  const [members, setMembers] = useState<CampaignMember[]>([]);
  const [loading, setLoading] = useState(true);
  const { saveState, enqueue, flushPending, overlay, discard } = useCharacterWrites(
    campaign.id,
    characterId,
    pushToast,
  );
  const [activeTab, setActiveTab] = useSheetTab<V20Tab>(
    "codex",
    "traits",
    isStoryteller ? ["traits", "disciplines", "merits", "secrets"] : ["traits", "disciplines", "merits"],
  );
  const [compendium, setCompendium] = useState<{
    open: boolean;
    mode: CompendiumMode;
    initialDiscipline?: string;
    maxLevel?: number;
  }>({ open: false, mode: "powers" });
  const [flash, setFlash] = useState<"none" | "damage" | "xp">("none");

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
          const prevDmg = normalizeV20Data(prev.systemData, prev.generation).healthBoxes.filter(
            (b) => b !== "none",
          ).length;
          const nextDmg = normalizeV20Data(incoming.systemData, incoming.generation).healthBoxes.filter(
            (b) => b !== "none",
          ).length;
          if (nextDmg > prevDmg) {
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
      },
    );
    const unsubMembers = isStoryteller ? subscribeCampaignMembers(campaign.id, setMembers) : () => {};

    return () => {
      unsub();
      unsubMembers();
    };
  }, [campaign.id, characterId, isStoryteller, pushToast, overlay, discard, user?.uid]);

  const canEdit = Boolean(character && (isStoryteller || (user && character.userId === user.uid)));

  useEffect(() => {
    if (!character) return;
    const v20Snap = normalizeV20Data(character.systemData, character.generation);
    setActiveCharacter({
      id: character.id,
      campaignId: campaign.id,
      name: character.name,
      system: "vtm_v20",
      v20WillpowerTemp: v20Snap.willpowerTemp,
      v20WoundPenalty: getV20WoundPenalty(v20Snap.healthBoxes) ?? undefined,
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
      setCharacter(
        (prev) =>
          prev && {
            ...prev,
            ...restPatch,
            systemData: applySheetFields(prev.systemData ?? {}, fields),
          },
      );
      enqueue(
        {
          ...restPatch,
          ...(Object.keys(fields).length && { systemDataPatch: fields }),
        },
        immediate,
      );
    },
    [canEdit, character, enqueue],
  );

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-6 sm:px-6">
        <div className="h-44 animate-pulse rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)]" />
        <div className="h-96 animate-pulse rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)]" />
      </div>
    );
  }

  if (!character) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <p className="font-display text-xl text-[var(--text-primary)]">Ficha não encontrada</p>
        <Link
          href={`/c/${campaign.id}/characters`}
          className="mt-3 inline-flex items-center gap-2 text-sm text-[var(--accent-muted)]"
        >
          <ArrowLeft className="h-4 w-4" /> Voltar para Fichas
        </Link>
      </div>
    );
  }

  // Include not-yet-saved patches so rapid +/- clicks build on the latest values.
  const currentCharacter = character;
  const v20 = normalizeV20Data(currentCharacter.systemData, currentCharacter.generation);
  const genRules = getV20GenerationRules(currentCharacter.generation);
  const clanInfo = V20_CLANS.find((c) => c.name === character.clan);
  const woundPenalty = getV20WoundPenalty(v20.healthBoxes);

  const updateV20 = (patch: Partial<V20SystemData>, immediate = false) => {
    queuePatch({}, immediate, changedSheetFields(v20, patch));
  };

  const handleGenerationChange = (rawGen: number) => {
    const clampedGen = Math.max(4, Math.min(15, Math.trunc(rawGen) || 13));
    const nextRules = getV20GenerationRules(clampedGen);
    const nextV20: V20SystemData = {
      ...v20,
      bloodPoolMax: nextRules.bloodPoolMax,
      bloodPoolCurrent: Math.min(v20.bloodPoolCurrent, nextRules.bloodPoolMax),
    };
    queuePatch(
      {
        generation: clampedGen,
      },
      true,
      changedSheetFields(v20, nextV20),
    );
  };

  const reportCombatError = (err: unknown) =>
    pushToast({
      title: "Erro ao atualizar ficha",
      description: formatFirebaseError(err),
      variant: "error",
    });

  const handleAdjustV20 = (
    field: "blood" | "willpowerTemp" | "willpowerPerm" | "pathRating",
    delta: number,
  ) => {
    if (!canEdit) return;
    setCharacter((prev) => {
      if (!prev) return prev;
      const v20Data = normalizeV20Data(prev.systemData, prev.generation);
      const nextV20 = applyV20ResourceDelta(v20Data, field, delta);
      return {
        ...prev,
        systemData: nextV20 as unknown as Record<string, unknown>,
      };
    });
    void adjustV20Resource(campaign.id, character.id, field, delta).catch((err) => {
      if (prevRef.current) setCharacter(prevRef.current);
      reportCombatError(err);
    });
  };

  const handleCycleHealth = (boxIndex: number) => {
    if (!canEdit) return;
    setCharacter((prev) => {
      if (!prev) return prev;
      const v20Data = normalizeV20Data(prev.systemData, prev.generation);
      const nextBoxes = cycleV20HealthBox(v20Data.healthBoxes, boxIndex);
      return {
        ...prev,
        systemData: { ...v20Data, healthBoxes: nextBoxes } as unknown as Record<string, unknown>,
      };
    });
    void cycleV20Health(campaign.id, character.id, boxIndex).catch((err) => {
      if (prevRef.current) setCharacter(prevRef.current);
      reportCombatError(err);
    });
  };

  const handleDelete = async () => {
    if (
      !canEdit ||
      window.prompt(`Digite o nome da ficha para excluir “${character.name}”.`) !== character.name
    )
      return;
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

  return (
    <div
      data-edition="vtm_v20"
      data-blood-low={v20.bloodPoolCurrent <= 3 ? "true" : "false"}
      data-wound-penalty={woundPenalty === null ? "torpor" : String(Math.abs(woundPenalty))}
      className={cn(
        "system-surface edition-sheet v20-codex-sheet",
        flash === "damage" && "animate-damage-flash",
        flash === "xp" && "animate-xp-glow",
      )}
    >
      <SheetCockpitLayout
        lockDesktopViewport
        backHref={`/c/${campaign.id}/characters`}
        onRetrySave={canEdit && saveState === "error" ? flushPending : undefined}
        saveStatusText={
          saveState === "error"
            ? "Falha ao salvar"
            : !canEdit
              ? "Somente leitura"
              : saveState === "saving"
                ? "Salvando..."
                : "Salvo"
        }
        arsenalAction={
          <Arsenal
            characterId={characterId}
            canEdit={canEdit}
            compact
          />
        }
        onPrint={() => window.print()}
        onOpenDice={
          canEdit
            ? () => requestDiceRoll({ label: "Teste V20", characterId, characterName: character.name })
            : undefined
        }
        mobileLabels={{ vitals: "Identidade", center: "Ficha", skills: "Vitais" }}
        headerStatus={
          <>
            {isStoryteller && members.length > 0 ? (
              <label className="inline-flex items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)]">
                <span>Dono:</span>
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
                      true,
                    );
                  }}
                  className="rounded bg-transparent font-medium text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                >
                  {members.map((m) => (
                    <option key={m.uid} value={m.uid} className="bg-zinc-900">
                      {m.displayName} {m.role === "storyteller" ? "(Mestre)" : ""}
                    </option>
                  ))}
                </select>
              </label>
            ) : null}
            {canEdit ? (
              <button
                type="button"
                onClick={handleDelete}
                className="btn-danger inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs font-medium"
              >
                <Trash2 className="h-3.5 w-3.5" /> Excluir
              </button>
            ) : null}
          </>
        }
        leftColumn={
          <section className="v20-panel grid min-w-0 content-start gap-3 rounded-[var(--radius-card)] bg-[var(--bg-surface)] p-3">
            <div className="flex items-center gap-3">
              {character.avatarUrl ? (
                <img
                  src={character.avatarUrl}
                  alt={character.name}
                  className="aspect-square w-full max-w-[80px] mx-auto rounded-[var(--radius-card)] border border-[var(--border)] object-cover"
                />
              ) : (
                <div className="relative flex aspect-square w-full max-w-[80px] mx-auto flex-col items-center justify-center overflow-hidden rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-base)] p-4 text-center">
                  <WodSymbol
                    src={getClanSymbolSrc(character.clan)}
                    alt={character.clan}
                    className="relative h-12 w-12 text-[var(--accent-muted)] drop-shadow-[0_0_12px_rgba(201,162,77,0.35)]"
                  />
                </div>
              )}
              <div className="min-w-0 wrap-anywhere">
                <h2 className="font-display text-xl">{character.name}</h2>
                <p>
                  {character.clan} · {character.generation}ª geração
                </p>
                <p className="text-sm text-[var(--text-secondary)]">{character.playerName}</p>
              </div>
            </div>
            <p>{character.concept}</p>
            <dl className="space-y-2 text-sm">
              {[
                ["Natureza", v20.nature],
                ["Comportamento", v20.demeanor],
                ["Senhor", character.sire],
                ["Fraqueza", v20.weakness || clanInfo?.weakness],
              ].map(
                ([label, text]) =>
                  text && (
                    <div key={label}>
                      <dt className="font-semibold text-[var(--v20-gold)]">{label}</dt>
                      <dd className="wrap-anywhere">{text}</dd>
                    </div>
                  ),
              )}
            </dl>
            {canEdit && (
              <details className="v20-disclosure no-print">
                <summary className="font-semibold">Editar identidade</summary>
                <div className="space-y-3 p-3">
                <ImageUpload
                  label=""
                  value={character.avatarUrl}
                  onChange={(url) => queuePatch({ avatarUrl: url }, true)}
                  placeholder="URL do retrato..."
                  aspect={1}
                />{" "}
                <div className="grid min-w-0 grid-cols-2 gap-2 [&_input]:min-w-0 [&_select]:w-full">
                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
                      Personagem (V20)
                    </label>
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={character.name}
                      onChange={(e) => queuePatch({ name: e.target.value })}
                      className="font-display w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm font-semibold text-[var(--text-primary)]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
                      Jogador
                    </label>
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={character.playerName}
                      onChange={(e) => queuePatch({ playerName: e.target.value })}
                      className="w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
                      Clã
                    </label>
                    <select
                      disabled={!canEdit}
                      value={character.clan}
                      onChange={(e) => queuePatch({ clan: e.target.value }, true)}
                      className="w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
                    >
                      {V20_CLANS.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name} ({c.nickname})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
                      Natureza
                    </label>
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={v20.nature}
                      onChange={(e) => updateV20({ nature: e.target.value })}
                      placeholder="Ex.: Sobrevivente, Juiz..."
                      className="w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
                      Comportamento
                    </label>
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={v20.demeanor}
                      onChange={(e) => updateV20({ demeanor: e.target.value })}
                      placeholder="Ex.: Galante, Solitário..."
                      className="w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
                    />
                  </div>

                  <div className="col-span-2 grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
                        Geração
                      </label>
                      <input
                        type="number"
                        min={4}
                        max={15}
                        disabled={!canEdit}
                        value={character.generation}
                        onChange={(e) => handleGenerationChange(Number(e.target.value))}
                        className="font-mono-num w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-2.5 py-2 text-sm font-bold text-[var(--accent-muted)]"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
                        Senhor
                      </label>
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={character.sire}
                        onChange={(e) => queuePatch({ sire: e.target.value })}
                        className="w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-2.5 py-2 text-sm text-[var(--text-primary)]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1 col-span-2">
                    <label className="text-[11px] font-semibold text-[var(--text-muted)] uppercase">
                      Conceito & Fraqueza do Clã
                    </label>
                    <div className="grid gap-2">
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={character.concept}
                        onChange={(e) => queuePatch({ concept: e.target.value })}
                        placeholder="Conceito do personagem..."
                        className="w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-xs text-[var(--text-primary)]"
                      />
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={v20.weakness || clanInfo?.weakness || ""}
                        onChange={(e) => updateV20({ weakness: e.target.value })}
                        placeholder="Fraqueza de Clã..."
                        className="w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-xs text-[var(--text-secondary)]"
                      />
                    </div>
                  </div>
                </div>
                </div>
              </details>
            )}{" "}
          </section>
        }
        rightColumn={
          <section className="grid gap-3">
            {/* Blood Pool */}
            <div className="v20-panel v20-reservoir space-y-3 p-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--v20-gold-bright)]">
                  <Droplet className="h-4 w-4" /> Parada de Sangue
                </span>
                <span className="font-mono-num text-sm font-bold text-[var(--text-primary)]">
                  {v20.bloodPoolCurrent} / {v20.bloodPoolMax}
                </span>
              </div>

              <div className="v20-generation">{currentCharacter.generation}ª geração</div>
              <div className="flex flex-wrap">
                {Array.from({ length: Math.min(20, v20.bloodPoolMax) }, (_, idx) => {
                  const filled = idx < v20.bloodPoolCurrent;
                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={!canEdit}
                      aria-pressed={filled}
                      data-filled={filled ? "true" : "false"}
                      onClick={() =>
                        updateV20(
                          { bloodPoolCurrent: idx + 1 === v20.bloodPoolCurrent ? idx : idx + 1 },
                          true,
                        )
                      }
                      className="v20-blood-pip"
                      aria-label={`Sangue · ponto ${idx + 1}`}
                    />
                  );
                })}
                {v20.bloodPoolMax > 20 ? (
                  <span className="text-[10px] text-[var(--text-muted)]">
                    (+{v20.bloodPoolMax - 20} pts ancião)
                  </span>
                ) : null}
              </div>

              <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                <span>
                  Por turno  <strong className="text-[var(--v20-gold-bright)]">{genRules.bloodPerTurn}</strong> · Traço máximo {" "}
                  <strong className="text-[var(--text-primary)]">{genRules.maxTrait}</strong>
                </span>
                {canEdit ? (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => void handleAdjustV20("blood", -1)}
                      aria-label="Diminuir Parada de Sangue"
                      className="v20-step-btn"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleAdjustV20("blood", 1)}
                      aria-label="Aumentar Parada de Sangue"
                      data-tone="gold"
                      className="v20-step-btn"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : null}
              </div>
            </div>

            {/* 7 Health Levels */}
            <div className="v20-panel space-y-2 p-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold text-[var(--text-primary)]">
                  <Heart className="h-4 w-4 text-[var(--v20-gold)]" /> Vitalidade
                </span>
                <span className="font-mono-num text-[11px] font-semibold text-amber-300">
                  {woundPenalty === null
                    ? "Incapacitado"
                    : woundPenalty === 0
                      ? "Sem penalidade"
                      : `Penalidade: ${woundPenalty}`}
                </span>
              </div>

              <div className="space-y-1">
                <V20HealthTrack boxes={v20.healthBoxes} canEdit={canEdit} onCycle={handleCycleHealth} />
              </div>
            </div>

            {/* Willpower, Humanity/Path, Virtues & XP */}
            <div className="v20-panel space-y-3 p-3">
              <div>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-semibold text-[var(--v20-gold)]">
                    <Shield className="h-3.5 w-3.5" /> Força de Vontade
                  </span>
                  <span className="font-mono-num text-[11px] text-[var(--text-secondary)]">
                    Temp {v20.willpowerTemp} / Perm {v20.willpowerPerm}
                  </span>
                </div>
                <div className="v20-willpower flex flex-wrap items-center justify-between gap-2">
                  <DotRating tone="gold"
                    label="Permanente"
                    value={v20.willpowerPerm}
                    max={10}
                    disabled={!canEdit}
                    onChange={(val) =>
                      updateV20(
                        {
                          willpowerPerm: Math.max(1, val),
                          willpowerTemp: Math.min(v20.willpowerTemp, Math.max(1, val)),
                        },
                        true,
                      )
                    }
                  />
                  {canEdit ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => void handleAdjustV20("willpowerTemp", -1)}
                        aria-label="Diminuir Força de Vontade temporária"
                        className="v20-step-btn"
                      >
                        -
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleAdjustV20("willpowerTemp", 1)}
                        aria-label="Aumentar Força de Vontade temporária"
                        data-tone="gold"
                        className="v20-step-btn"
                      >
                        +
                      </button>
                    </div>
                  ) : null}
                </div>
              </div>

              <div className="border-t border-[var(--border)] pt-2">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={v20.pathName}
                    onChange={(e) => updateV20({ pathName: e.target.value })}
                    className="w-36 rounded border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-semibold text-[var(--text-primary)]"
                  />
                  <span className="font-mono-num text-xs font-bold text-amber-300">
                    {v20.pathRating} / 10
                  </span>
                </div>
                <div className="mt-1.5 flex items-center justify-between gap-1">
                  <div className="grid min-w-0 grid-cols-5 gap-0.5">
                    {Array.from({ length: 10 }, (_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        disabled={!canEdit}
                        onClick={() =>
                          updateV20({ pathRating: idx + 1 === v20.pathRating ? idx : idx + 1 }, true)
                        }
                        aria-label={`Definir ${v20.pathName} em ${idx + Number(idx + 1 !== v20.pathRating)}`}
                        className="btn-ghost-glass grid min-h-11 min-w-11 place-items-center"
                      >
                        <span
                          aria-hidden="true"
                          className={cn(
                            "h-3.5 w-3.5 rounded-full border",
                            idx < v20.pathRating
                              ? "border-amber-400 bg-amber-500"
                              : "border-[var(--border)] bg-[var(--bg-surface)]",
                          )}
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-[var(--border)] pt-2 text-xs">
                <span className="flex items-center gap-1 text-amber-300">
                  <Sparkles className="h-3.5 w-3.5" /> XP Livre:
                </span>
                <input
                  type="number"
                  min={0}
                  disabled={!canEdit}
                  value={character.xpCurrent}
                  onChange={(e) => queuePatch({ xpCurrent: Math.max(0, Number(e.target.value) || 0) })}
                  className="font-mono-num w-20 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-1 text-right text-xs font-bold text-amber-300"
                />
              </div>
            </div>
          </section>
        }
        centerColumn={
          <div className="@container space-y-3">
            {/* Tabs */}
            <div className="no-print flex flex-wrap gap-1.5 border-b border-[var(--border)] pb-2">
              <V20TabBtn
                active={activeTab === "traits"}
                onClick={() => setActiveTab("traits")}
                icon={Flame}
                label="Traços"
              />
              <V20TabBtn
                active={activeTab === "disciplines"}
                onClick={() => setActiveTab("disciplines")}
                icon={Droplet}
                label={`Dons e laços (${character.disciplines.length + v20.backgrounds.length})`}
              />
              <V20TabBtn
                active={activeTab === "merits"}
                onClick={() => setActiveTab("merits")}
                icon={Backpack}
                label="Dossiê"
              />
              {isStoryteller ? (
                <V20TabBtn
                  active={activeTab === "secrets"}
                  onClick={() => setActiveTab("secrets")}
                  icon={Lock}
                  label="Segredos"
                />
              ) : null}
            </div>
            <div className={activeTab === "traits" ? "min-w-0" : "hidden print:block"}>
              {" "}
              <div className="space-y-3">
                <div className="v20-attributes grid gap-2">
                  {(["physical", "social", "mental"] as const).map((cat) => (
                    <div
                      key={cat}
                      className="space-y-1 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/60 p-2"
                    >
                      <h3 className="font-display text-sm font-semibold text-[var(--accent-muted)] uppercase">
                        {cat === "physical" ? "Físicos" : cat === "social" ? "Sociais" : "Mentais"}
                      </h3>
                      {V20_ATTRIBUTES.filter((a) => a.category === cat).map((attr) => (
                        <div key={attr.key} className="flex min-w-0 items-center justify-between gap-2">
                          <span className="min-w-0 flex-1 wrap-anywhere text-sm font-medium text-[var(--text-primary)]">
                            {attr.label}
                          </span>
                          <DotRating tone="gold"
                            label={attr.label}
                            value={v20.attributes[attr.key]}
                            max={Math.max(5, genRules.maxTrait)}
                            disabled={!canEdit}
                            onChange={(val) =>
                              updateV20(
                                {
                                  attributes: {
                                    ...v20.attributes,
                                    [attr.key]: val,
                                  },
                                },
                                true,
                              )
                            }
                          />
                        </div>
                      ))}
                    </div>
                  ))}
                </div>

                <SheetTabs
                  name="Habilidades e virtudes"
                  pages={[
                    ...(["talents", "skills", "knowledges"] as const).map((cat, i) => ({
                      id: cat,
                      label: ["Talentos", "Perícias", "Conhecimentos"][i],
                      content: (
                        <div className="grid gap-x-4 @min-[34rem]:grid-cols-2">
                          {V20_ABILITIES.filter((ab) => ab.category === cat).map((ab) => (
                            <div
                              key={ab.key}
                              className="flex min-w-0 items-center gap-1.5 border-b border-[var(--border)] py-1"
                            >
                              <button
                                type="button"
                                disabled={!canEdit}
                                onClick={() =>
                                  requestDiceRoll({
                                    label: ab.label,
                                    characterId,
                                    skillKey: ab.key,
                                  })
                                }
                                title={`Preparar teste de ${ab.label}`}
                                className="no-print min-h-11 min-w-11 grid place-items-center shrink-0 rounded text-[var(--text-muted)] transition hover:bg-white/5 hover:text-[var(--accent-muted)]"
                              >
                                <Dices className="h-3.5 w-3.5" />
                              </button>
                              <span className="min-w-0 flex-1 wrap-anywhere text-sm font-medium text-[var(--text-primary)]">
                                {ab.label}
                              </span>
                              <div className="shrink-0">
                                <DotRating tone="gold"
                                  label={ab.label}
                                  value={v20.abilities[ab.key] ?? 0}
                                  max={Math.max(5, genRules.maxTrait)}
                                  disabled={!canEdit}
                                  onChange={(val) =>
                                    updateV20(
                                      {
                                        abilities: {
                                          ...v20.abilities,
                                          [ab.key]: val,
                                        },
                                      },
                                      true,
                                    )
                                  }
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      ),
                    })),
                    {
                      id: "virtues",
                      label: "Virtudes",
                      content: (
                        <div className="grid gap-4 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/60 p-4 @xl:grid-cols-3">
                          <div className="space-y-1.5">
                            <select
                              disabled={!canEdit}
                              value={v20.virtues.conscienceLabel}
                              onChange={(e) =>
                                updateV20(
                                  {
                                    virtues: {
                                      ...v20.virtues,
                                      conscienceLabel: e.target.value as "Consciência" | "Convicção",
                                    },
                                  },
                                  true,
                                )
                              }
                              className="rounded border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-semibold text-[var(--text-primary)]"
                            >
                              <option value="Consciência">Consciência</option>
                              <option value="Convicção">Convicção</option>
                            </select>
                            <DotRating tone="gold"
                              label="Nível"
                              value={v20.virtues.conscience}
                              max={5}
                              disabled={!canEdit}
                              onChange={(val) =>
                                updateV20({ virtues: { ...v20.virtues, conscience: val } }, true)
                              }
                            />
                          </div>

                          <div className="space-y-1.5">
                            <select
                              disabled={!canEdit}
                              value={v20.virtues.selfControlLabel}
                              onChange={(e) =>
                                updateV20(
                                  {
                                    virtues: {
                                      ...v20.virtues,
                                      selfControlLabel: e.target.value as "Autocontrole" | "Instinto",
                                    },
                                  },
                                  true,
                                )
                              }
                              className="rounded border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-0.5 text-xs font-semibold text-[var(--text-primary)]"
                            >
                              <option value="Autocontrole">Autocontrole</option>
                              <option value="Instinto">Instinto</option>
                            </select>
                            <DotRating tone="gold"
                              label="Nível"
                              value={v20.virtues.selfControl}
                              max={5}
                              disabled={!canEdit}
                              onChange={(val) =>
                                updateV20({ virtues: { ...v20.virtues, selfControl: val } }, true)
                              }
                            />
                          </div>

                          <div className="space-y-1.5">
                            <span className="inline-block text-xs font-semibold text-[var(--text-primary)]">
                              Coragem
                            </span>
                            <DotRating tone="gold"
                              label="Nível"
                              value={v20.virtues.courage}
                              max={5}
                              disabled={!canEdit}
                              onChange={(val) =>
                                updateV20({ virtues: { ...v20.virtues, courage: val } }, true)
                              }
                            />
                          </div>
                        </div>
                      ),
                    },
                  ]}
                />
              </div>
            </div>
            <div className={activeTab === "disciplines" ? "min-w-0" : "hidden print:block"}>
              <SheetTabs
                name="Dons e laços"
                pages={[
                  {
                    id: "disc",
                    label: "Disciplinas",
                    count: character.disciplines.length,
                    content: (
                      <div className="space-y-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/60 p-4">
                        <div className="flex items-center justify-between">
                          <h4 className="font-display text-base font-semibold text-[var(--text-primary)]">
                            Disciplinas V20
                          </h4>
                          {canEdit ? (
                            <button
                              type="button"
                              onClick={() => {
                                const existingNames = new Set(
                                  character.disciplines.map((d) => d.name.toLowerCase()),
                                );
                                const nextName =
                                  clanInfo?.disciplines.find(
                                    (d) => d !== "Livre" && !existingNames.has(d.toLowerCase()),
                                  ) ??
                                  V20_DISCIPLINES.find((d) => !existingNames.has(d.toLowerCase())) ??
                                  V20_DISCIPLINES[0];
                                const nextDisc: Discipline = {
                                  id: makeId(),
                                  name: nextName,
                                  level: 1,
                                  powers: [],
                                };
                                queuePatch({ disciplines: [...character.disciplines, nextDisc] }, true);
                              }}
                              className="btn-accent inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-semibold"
                            >
                              <svg className="v20-filigree-svg" viewBox="0 0 24 24" aria-hidden="true">
                                <path pathLength="1" d="M12 13C7 5 17 5 12 13V21M8 14H16M4 20Q8 20 10 17" />
                              </svg>
                              <Plus className="h-3.5 w-3.5" /> Disciplina
                            </button>
                          ) : null}
                        </div>

                        <datalist id="v20-disciplines-list">
                          {V20_DISCIPLINES.map((d) => (
                            <option key={d} value={d} />
                          ))}
                        </datalist>

                        {character.disciplines.length === 0 ? (
                          <p className="text-xs text-[var(--text-muted)]">Nenhuma disciplina adicionada.</p>
                        ) : (
                          <div className="space-y-2.5">
                            {character.disciplines.map((disc) => {
                              const catalogPowers = getV20PowersByDiscipline(disc.name, disc.level);
                              return (
                                <div
                                  key={disc.id}
                                  className="space-y-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] p-2.5"
                                >
                                  <div className="flex items-center gap-2">
                                    <WodSymbol
                                      src={getDisciplineSymbolSrc(disc.name)}
                                      alt={disc.name}
                                      className="h-5 w-5 text-[var(--accent-muted)]"
                                    />
                                    <input
                                      type="text"
                                      list="v20-disciplines-list"
                                      disabled={!canEdit}
                                      value={disc.name}
                                      onChange={(e) =>
                                        queuePatch({
                                          disciplines: character.disciplines.map((d) =>
                                            d.id === disc.id ? { ...d, name: e.target.value } : d,
                                          ),
                                        })
                                      }
                                      className="flex-1 rounded border border-[var(--border)] bg-[var(--bg-base)] px-2.5 py-1 text-xs font-semibold text-[var(--text-primary)]"
                                    />
                                    <DotRating tone="gold"
                                      label=""
                                      value={disc.level}
                                      max={5}
                                      disabled={!canEdit}
                                      onChange={(lvl) =>
                                        queuePatch(
                                          {
                                            disciplines: character.disciplines.map((d) =>
                                              d.id === disc.id ? { ...d, level: lvl } : d,
                                            ),
                                          },
                                          true,
                                        )
                                      }
                                    />
                                    {canEdit ? (
                                      <button
                                        type="button"
                                        onClick={() =>
                                          queuePatch(
                                            {
                                              disciplines: character.disciplines.filter(
                                                (d) => d.id !== disc.id,
                                              ),
                                            },
                                            true,
                                          )
                                        }
                                        className="text-[var(--text-muted)] hover:text-red-400"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </button>
                                    ) : null}
                                  </div>

                                  {(disc.powers?.length ?? 0) > 0 ? (
                                    <div className="space-y-1.5 border-t border-[var(--border)] pt-2">
                                      {disc.powers.map((pow) => (
                                        <PowerAccordionRow
                                          key={pow.id}
                                          level={pow.level}
                                          name={pow.name}
                                          cost={pow.cost}
                                          dicePool={pow.dicePool}
                                          description={pow.description}
                                          isEditMode={canEdit}
                                          onRemove={() =>
                                            queuePatch(
                                              {
                                                disciplines: character.disciplines.map((d) =>
                                                  d.id === disc.id
                                                    ? {
                                                        ...d,
                                                        powers: d.powers.filter((p) => p.id !== pow.id),
                                                      }
                                                    : d,
                                                ),
                                              },
                                              true,
                                            )
                                          }
                                        />
                                      ))}
                                    </div>
                                  ) : null}

                                  {canEdit && catalogPowers.length > 0 ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setCompendium({
                                          open: true,
                                          mode: "powers",
                                          initialDiscipline: disc.name,
                                          maxLevel: disc.level,
                                        })
                                      }
                                      className="inline-flex min-h-[34px] w-full items-center justify-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
                                    >
                                      <BookOpen className="h-3.5 w-3.5 text-[var(--accent)]" />
                                      Compêndio de {disc.name}
                                    </button>
                                  ) : null}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ),
                  },
                  {
                    id: "bg",
                    label: "Antecedentes",
                    count: v20.backgrounds.length,
                    content: (
                      <V20TraitListBox
                        title="Antecedentes"
                        suggestions={V20_BACKGROUNDS}
                        items={v20.backgrounds}
                        canEdit={canEdit}
                        emptyText="Nenhum antecedente registrado."
                        defaultName="Contatos"
                        onChange={(items) => updateV20({ backgrounds: items }, true)}
                      />
                    ),
                  },
                ]}
              />
            </div>
            <div className={activeTab === "merits" ? "min-w-0" : "hidden print:block"}>
              <SheetTabs
                name="Dossiê"
                pages={[
                  {
                    id: "merits",
                    label: "Qualidades",
                    count: v20.merits.length,
                    content: (
                      <V20TraitListBox
                        title="Qualidades"
                        suggestions={V20_MERITS_CATALOG.map((m) => m.name)}
                        items={v20.merits}
                        canEdit={canEdit}
                        emptyText="Nenhuma qualidade registrada."
                        defaultName="Sentidos Aguçados"
                        onChange={(items) => updateV20({ merits: items }, true)}
                      />
                    ),
                  },
                  {
                    id: "flaws",
                    label: "Defeitos",
                    count: v20.flaws.length,
                    content: (
                      <V20TraitListBox
                        title="Defeitos"
                        suggestions={V20_FLAWS_CATALOG.map((f) => f.name)}
                        items={v20.flaws}
                        canEdit={canEdit}
                        emptyText="Nenhum defeito registrado."
                        defaultName="Presa Exclusiva"
                        onChange={(items) => updateV20({ flaws: items }, true)}
                      />
                    ),
                  },
                  {
                    id: "notes",
                    label: "História",
                    content: (
                      <div className="space-y-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/60 p-4">
                        <div className="flex items-center gap-2">
                          <BookMarked className="h-4 w-4 text-[var(--text-muted)]" />
                          <h4 className="font-display text-base font-semibold text-[var(--text-primary)]">
                            Histórico, Equipamentos & Notas do Personagem
                          </h4>
                        </div>
                        {activeTab === "merits" && (
                          <InventoryArsenal characterId={characterId} canEdit={canEdit} />
                        )}
                        <textarea
                          rows={12}
                          disabled={!canEdit}
                          value={character.personalNotes}
                          onChange={(e) => queuePatch({ personalNotes: e.target.value })}
                          placeholder="Refúgio, contatos, aliados mortais, história pessoal..."
                          className="w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] p-3 text-sm text-[var(--text-primary)]"
                        />
                      </div>
                    ),
                  },
                ]}
              />
            </div>
            {activeTab === "secrets" && isStoryteller ? (
              <div className="no-print">
                <SecretNotesPanel
                  campaignId={campaign.id}
                  entityType="character"
                  entityId={character.id}
                  entityTitle={character.name}
                />
              </div>
            ) : null}
          </div>
        }
      />

      <CompendiumDrawer
        open={compendium.open}
        onClose={() => setCompendium((s) => ({ ...s, open: false }))}
        system="vtm_v20"
        mode={compendium.mode}
        initialDiscipline={compendium.initialDiscipline}
        maxDisciplineLevel={compendium.maxLevel}
        ownedPowerNames={character.disciplines.flatMap((d) => (d.powers ?? []).map((p) => p.name))}
        ownedAdvantageNames={[
          ...v20.backgrounds.map((b) => b.name),
          ...v20.merits.map((m) => m.name),
          ...v20.flaws.map((f) => f.name),
        ]}
        canEdit={canEdit}
        onAddPower={(pow) => {
          const existing = character.disciplines.find(
            (d) => d.name.toLowerCase() === pow.discipline.toLowerCase(),
          );
          const newPower = {
            id: makeId(),
            name: pow.name,
            level: pow.level,
            cost: pow.cost,
            dicePool: pow.dicePool,
            description: pow.description,
          };
          if (existing) {
            queuePatch(
              {
                disciplines: character.disciplines.map((d) =>
                  d.id === existing.id ? { ...d, powers: [...(d.powers ?? []), newPower] } : d,
                ),
              },
              true,
            );
          } else {
            queuePatch(
              {
                disciplines: [
                  ...character.disciplines,
                  {
                    id: makeId(),
                    name: pow.discipline,
                    level: Math.max(1, pow.level),
                    powers: [newPower],
                  },
                ],
              },
              true,
            );
          }
          pushToast({ title: `${pow.name} adicionado`, variant: "success" });
        }}
        onAddAdvantage={(adv) => {
          const item = {
            id: makeId(),
            name: adv.name,
            rating: adv.dots,
            notes: adv.description,
          };
          if (adv.type === "background") {
            updateV20({ backgrounds: [...v20.backgrounds, item] }, true);
          } else if (adv.type === "flaw") {
            updateV20({ flaws: [...v20.flaws, item] }, true);
          } else {
            updateV20({ merits: [...v20.merits, item] }, true);
          }
          pushToast({ title: `${adv.name} adicionado`, variant: "success" });
        }}
      />
    </div>
  );
}

function V20TabBtn({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof Flame;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex min-h-11 flex-auto justify-center whitespace-nowrap items-center gap-2 rounded-[var(--radius-control)] border px-3.5 py-2 text-xs font-semibold transition",
        active
          ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
          : "border-transparent bg-[var(--bg-base)]/60 text-[var(--text-muted)] hover:text-[var(--text-primary)]",
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}

function V20TraitListBox({
  title,
  items,
  suggestions,
  canEdit,
  emptyText,
  defaultName,
  onChange,
}: {
  title: string;
  items: V20NamedTrait[];
  suggestions?: readonly string[];
  canEdit: boolean;
  emptyText: string;
  defaultName: string;
  onChange: (items: V20NamedTrait[]) => void;
}) {
  const listId = suggestions ? `v20-list-${title}` : undefined;
  return (
    <div className="v20-panel space-y-3 p-4">
      <div className="flex items-center justify-between">
        <h4 className="font-display text-base font-semibold text-[var(--text-primary)]">{title}</h4>
        {canEdit ? (
          <button
            type="button"
            onClick={() => {
              const existingNames = new Set(items.map((it) => it.name.toLowerCase()));
              const nextName =
                suggestions?.find((s) => !existingNames.has(s.toLowerCase())) ??
                (existingNames.has(defaultName.toLowerCase())
                  ? `${defaultName} ${items.length + 1}`
                  : defaultName);
              onChange([...items, { id: makeId(), name: nextName, rating: 1, notes: "" }]);
            }}
            className="btn-accent inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-3 py-1.5 text-xs font-semibold"
          >
            <svg className="v20-filigree-svg" viewBox="0 0 24 24" aria-hidden="true">
              <path pathLength="1" d="M12 13C7 5 17 5 12 13V21M8 14H16" />
            </svg>
            <Plus className="h-3.5 w-3.5" /> Adicionar
          </button>
        ) : null}
      </div>

      {listId && suggestions ? (
        <datalist id={listId}>
          {suggestions.map((s) => (
            <option key={s} value={s} />
          ))}
        </datalist>
      ) : null}

      {items.length === 0 ? (
        <p className="text-xs text-[var(--text-muted)]">{emptyText}</p>
      ) : (
        <div className="space-y-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex min-w-0 flex-wrap items-center gap-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] p-2.5 sm:flex-nowrap"
            >
              <input
                type="text"
                list={listId}
                disabled={!canEdit}
                value={item.name}
                onChange={(e) =>
                  onChange(items.map((it) => (it.id === item.id ? { ...it, name: e.target.value } : it)))
                }
                className="flex-1 rounded border border-[var(--border)] bg-[var(--bg-base)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
              />
              <input
                type="number"
                min={0}
                max={7}
                disabled={!canEdit}
                value={item.rating}
                onChange={(e) =>
                  onChange(
                    items.map((it) =>
                      it.id === item.id
                        ? { ...it, rating: Math.max(0, Math.min(7, Number(e.target.value) || 0)) }
                        : it,
                    ),
                  )
                }
                className="font-mono-num w-14 rounded border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-center text-xs font-bold text-[var(--accent-muted)]"
              />
              {canEdit ? (
                <button
                  type="button"
                  onClick={() => onChange(items.filter((it) => it.id !== item.id))}
                  className="text-[var(--text-muted)] hover:text-red-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
