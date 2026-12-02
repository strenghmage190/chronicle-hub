"use client";

import { applySheetFields, changedSheetFields } from "@/lib/systems/sheetPatch";

import {
  ArrowLeft,
  Backpack,
  BookMarked,
  Check,
  Flame,
  Loader2,
  Lock,
  Minus,
  Plus,
  Printer,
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
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useToast } from "@/components/ui/ToastProvider";
import { clearActiveCharacter, setActiveCharacter } from "@/lib/dice/activeCharacter";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { useCharacterAutoSave } from "./useCharacterAutoSave";
import { subscribeCampaignMembers, updateCampaignSettings } from "@/lib/firebase/campaigns";
import {
  adjustGenericResource,
  deleteCharacter,
  subscribeCharacter,
  updateCharacter,
} from "@/lib/firebase/characters";
import {
  normalizeGenericData,
  type GenericResourceColor,
  type GenericSystemData,
} from "@/lib/systems/generic";
import { cn } from "@/lib/utils";
import type { CampaignMember, CharacterData } from "@/lib/v5/types";

type GenericTab = "stats" | "abilities" | "inventory" | "secrets";

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

const COLOR_BAR_CLASS: Record<GenericResourceColor, string> = {
  red: "bg-red-600",
  blue: "bg-cyan-500",
  purple: "bg-violet-500",
  emerald: "bg-emerald-500",
  amber: "bg-amber-500",
};

export function GenericCharacterSheet({ characterId }: { characterId: string }) {
  const { campaign, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const router = useRouter();
  const { pushToast } = useToast();

  const [character, setCharacter] = useState<CharacterData | null>(null);
  const [members, setMembers] = useState<CampaignMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
  const [activeTab, setActiveTab] = useState<GenericTab>("stats");
  const [flash, setFlash] = useState<"none" | "damage" | "xp">("none");

  const prevRef = useRef<CharacterData | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRef = useRef<Partial<CharacterData>>({});
  const resourceBaseRef = useRef<GenericSystemData["resources"] | null>(null);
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
          if (incoming.xpCurrent > prev.xpCurrent) {
            setFlash("xp");
            setTimeout(() => setFlash("none"), 1150);
            pushToast({
              title: `+${incoming.xpCurrent - prev.xpCurrent} XP recebido!`,
              variant: "xp",
            });
          } else {
            const prevSum = normalizeGenericData(prev.systemData).resources.reduce(
              (acc, r) => acc + r.current,
              0
            );
            const nextSum = normalizeGenericData(incoming.systemData).resources.reduce(
              (acc, r) => acc + r.current,
              0
            );
            if (nextSum < prevSum) {
              setFlash("damage");
              setTimeout(() => setFlash("none"), 950);
            }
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
    setActiveCharacter({
      id: character.id,
      campaignId: campaign.id,
      name: character.name,
      system: "generic",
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
          ...(resourceBaseRef.current && {
            resourceEdits: {
              before: resourceBaseRef.current,
              after: pendingSystemRef.current.resources as GenericSystemData["resources"],
            },
          }),
          ...(Object.keys(pendingSystemRef.current).length > 0
            ? { systemDataPatch: { ...pendingSystemRef.current } }
            : {}),
        };
        resourceBaseRef.current = null;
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

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl space-y-4 px-4 py-6 sm:px-6">
        <div className="h-44 animate-pulse rounded-2xl border border-[#2a2a2e] bg-[#161618]" />
        <div className="h-80 animate-pulse rounded-2xl border border-[#2a2a2e] bg-[#161618]" />
      </div>
    );
  }

  if (!character) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <p className="font-display text-xl text-zinc-200">Ficha não encontrada</p>
        <Link
          href={`/c/${campaign.id}/characters`}
          className="mt-3 inline-flex items-center gap-2 text-sm text-zinc-300"
        >
          <ArrowLeft className="h-4 w-4" /> Voltar
        </Link>
      </div>
    );
  }

  // Include not-yet-saved patches so rapid +/- clicks build on the latest values.
  const currentCharacter = { ...character, ...pendingRef.current } as CharacterData;
  const generic = normalizeGenericData(currentCharacter.systemData);
  const updateGeneric = (patch: Partial<GenericSystemData>, immediate = false) => {
    const fields = changedSheetFields(generic, patch);
    if (fields.resources) resourceBaseRef.current ??= generic.resources;
    queuePatch({}, immediate, fields);
  };

  const handleAdjustResource = (resourceId: string, delta: number) => {
    if (!canEdit) return;
    void adjustGenericResource(campaign.id, character.id, resourceId, delta).catch(err => pushToast({
      title: "Erro ao atualizar recurso", description: formatFirebaseError(err), variant: "error",
    }));
  };

  const handleSaveAsPreset = async () => {
    if (!isStoryteller) return;
    const defaultName = generic.archetype.trim() || character?.name || "Molde da Mesa";
    const presetName = window.prompt("Nome do Molde da Mesa:", defaultName)?.trim();
    if (!presetName) return;
    const presetDesc =
      window.prompt("Descrição curta do molde (opcional):", `${generic.resources.length} barras, ${generic.attributes.length} atributos`)?.trim() ??
      "";
    const existing = campaign.genericPresets ?? [];
    if (existing.length >= 10) {
      pushToast({
        title: "Limite de 10 moldes atingido",
        description: "O molde mais antigo será substituído ao salvar, ou gerencie na campanha.",
        variant: "info",
      });
    }
    const nextPreset = {
      id: makeId(),
      name: presetName.slice(0, 80),
      description: presetDesc.slice(0, 300),
      systemData: generic as unknown as Record<string, unknown>,
    };
    try {
      await updateCampaignSettings(campaign.id, {
        genericPresets: [...existing.slice(-9), nextPreset],
      });
      pushToast({ title: `Molde "${presetName}" salvo na mesa!`, variant: "success" });
    } catch (err) {
      pushToast({
        title: "Erro ao salvar molde",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  const handleDelete = async () => {
    if (!canEdit || !window.confirm(`Excluir a ficha de "${character.name}"?`)) return;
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
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-5 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/c/${campaign.id}/characters`}
          className="no-print inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-100"
        >
          <ArrowLeft className="h-4 w-4" /> Voltar para Fichas
        </Link>

        <div className="no-print flex flex-wrap items-center gap-2.5">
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

          {saveState === "saving" ? (
            <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Salvando...
            </span>
          ) : saveState === "saved" ? (
            <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
              <Check className="h-3.5 w-3.5" /> Salvo
            </span>
          ) : null}
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2a2a2e] px-2.5 py-1.5 text-xs text-zinc-300 hover:border-zinc-500 hover:text-zinc-100"
            title="Imprimir ou salvar ficha como PDF"
          >
            <Printer className="h-3.5 w-3.5" /> Imprimir / PDF
          </button>
          {isStoryteller ? (
            <button
              type="button"
              onClick={handleSaveAsPreset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/35 bg-sky-950/35 px-2.5 py-1.5 text-xs font-medium text-sky-200 hover:border-sky-400"
              title="Salvar estrutura de barras, atributos e perícias como Molde da Mesa"
            >
              <Sparkles className="h-3.5 w-3.5" /> Salvar como Molde da Mesa
            </button>
          ) : null}
          {canEdit ? (
            <button
              type="button"
              onClick={handleDelete}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#2a2a2e] px-2.5 py-1.5 text-xs text-zinc-400 hover:border-red-800 hover:text-red-300"
            >
              <Trash2 className="h-3.5 w-3.5" /> Excluir
            </button>
          ) : null}
        </div>
      </div>

      <div
        className={cn(
          "space-y-6 rounded-2xl border border-[#2a2a2e] bg-[#161618]/95 p-4 shadow-2xl sm:p-6",
          flash === "damage" && "animate-damage-flash",
          flash === "xp" && "animate-xp-glow"
        )}
      >
        {/* Header */}
        <section className="grid gap-5 lg:grid-cols-[200px_1fr]">
          <div className="space-y-2.5">
            {character.avatarUrl ? (
              <img
                src={character.avatarUrl}
                alt={character.name}
                className="aspect-square w-full max-w-[200px] rounded-2xl border border-[#2a2a2e] object-cover"
              />
            ) : (
              <div className="flex aspect-square w-full max-w-[200px] flex-col items-center justify-center rounded-2xl border border-zinc-700 bg-zinc-900 p-4 text-center">
                <span className="font-display text-5xl font-bold text-zinc-200">
                  {character.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="mt-1 text-xs text-zinc-400">
                  {generic.archetype || "Sistema Livre"}
                </span>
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

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">
                Personagem
              </label>
              <input
                type="text"
                disabled={!canEdit}
                value={character.name}
                onChange={(e) => queuePatch({ name: e.target.value })}
                className="font-display w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm font-semibold text-zinc-100"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">
                Jogador
              </label>
              <input
                type="text"
                disabled={!canEdit}
                value={character.playerName}
                onChange={(e) => queuePatch({ playerName: e.target.value })}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">
                Arquétipo / Classe / Caminho
              </label>
              <input
                type="text"
                disabled={!canEdit}
                value={generic.archetype}
                onChange={(e) => updateGeneric({ archetype: e.target.value })}
                placeholder="Ex.: Vidente, Mercenário, Espadachim..."
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">
                Nível / Sequência / Estágio
              </label>
              <input
                type="text"
                disabled={!canEdit}
                value={generic.levelLabel}
                onChange={(e) => updateGeneric({ levelLabel: e.target.value })}
                placeholder="Ex.: Sequência 8, Nível 3..."
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              />
            </div>
            <div className="space-y-1 sm:col-span-2">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">
                Conceito
              </label>
              <input
                type="text"
                disabled={!canEdit}
                value={character.concept}
                onChange={(e) => queuePatch({ concept: e.target.value })}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              />
            </div>
          </div>
        </section>

        {/* Custom Resource Bars */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-zinc-300 uppercase">
              Barras de Status
            </h3>
            {canEdit ? (
              <button
                type="button"
                onClick={() =>
                  updateGeneric(
                    {
                      resources: [
                        ...generic.resources,
                        {
                          id: makeId(),
                          label: "Novo Recurso",
                          current: 10,
                          max: 10,
                          color: "emerald",
                        },
                      ],
                    },
                    true
                  )
                }
                className="inline-flex items-center gap-1 rounded-lg border border-[#2a2a2e] bg-zinc-900 px-2.5 py-1 text-xs text-zinc-200 hover:border-zinc-500"
              >
                <Plus className="h-3.5 w-3.5" /> Barra
              </button>
            ) : null}
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {generic.resources.map((res) => (
              <div
                key={res.id}
                className="space-y-2 rounded-xl border border-[#2a2a2e] bg-[#141416] p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={res.label}
                    onChange={(e) =>
                      updateGeneric({
                        resources: generic.resources.map((r) =>
                          r.id === res.id ? { ...r, label: e.target.value } : r
                        ),
                      })
                    }
                    className="min-w-0 flex-1 bg-transparent text-xs font-semibold text-zinc-200 uppercase focus:outline-none"
                  />
                  {canEdit ? (
                    <select
                      value={res.color}
                      onChange={(e) =>
                        updateGeneric(
                          {
                            resources: generic.resources.map((r) =>
                              r.id === res.id
                                ? { ...r, color: e.target.value as GenericResourceColor }
                                : r
                            ),
                          },
                          true
                        )
                      }
                      className="rounded border border-[#2a2a2e] bg-[#0d0d0d] px-1.5 py-0.5 text-[10px] text-zinc-300"
                    >
                      <option value="red">Vermelho</option>
                      <option value="blue">Ciano</option>
                      <option value="purple">Roxo</option>
                      <option value="emerald">Verde</option>
                      <option value="amber">Âmbar</option>
                    </select>
                  ) : null}
                </div>

                <div className="h-2.5 overflow-hidden rounded-full bg-zinc-900">
                  <div
                    className={cn("h-full transition-all", COLOR_BAR_CLASS[res.color])}
                    style={{
                      width: `${Math.min(100, (res.current / Math.max(1, res.max)) * 100)}%`,
                    }}
                  />
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 text-xs">
                    <span className="font-mono-num font-bold text-white">{res.current}</span>
                    <span className="text-zinc-500">/</span>
                    <input
                      type="number"
                      min={1}
                      disabled={!canEdit}
                      value={res.max}
                      onChange={(e) =>
                        updateGeneric({
                          resources: generic.resources.map((r) =>
                            r.id === res.id
                              ? { ...r, max: Math.max(1, Number(e.target.value) || 1) }
                              : r
                          ),
                        })
                      }
                      className="font-mono-num w-12 rounded border border-[#2a2a2e] bg-[#0d0d0d] px-1 py-0.5 text-center text-xs text-zinc-300"
                    />
                  </div>
                  {canEdit ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => void handleAdjustResource(res.id, -1)}
                        className="flex h-7 w-7 items-center justify-center rounded border border-[#2a2a2e] bg-[#0d0d0d] text-zinc-200"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleAdjustResource(res.id, 1)}
                        className="flex h-7 w-7 items-center justify-center rounded border border-[#2a2a2e] bg-[#0d0d0d] text-zinc-200"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      {generic.resources.length > 1 ? (
                        <button
                          type="button"
                          onClick={() =>
                            updateGeneric(
                              {
                                resources: generic.resources.filter((r) => r.id !== res.id),
                              },
                              true
                            )
                          }
                          className="ml-1 text-zinc-500 hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* XP */}
        <section className="flex flex-wrap items-center gap-4 rounded-xl border border-amber-700/30 bg-[#141310] px-4 py-3">
          <Sparkles className="h-4 w-4 text-amber-400" />
          <label className="text-xs text-zinc-400">
            XP / Pontos Disponíveis:
            <input
              type="number"
              min={0}
              disabled={!canEdit}
              value={character.xpCurrent}
              onChange={(e) =>
                queuePatch({ xpCurrent: Math.max(0, Number(e.target.value) || 0) })
              }
              className="font-mono-num ml-2 w-20 rounded-lg border border-[#2a2a2e] bg-[#0d0d0d] px-2 py-1 text-sm font-bold text-amber-300"
            />
          </label>
        </section>

        {/* Tabs */}
        <div className="flex flex-wrap gap-1.5 border-b border-[#2a2a2e] pb-2">
          <button
            type="button"
            onClick={() => setActiveTab("stats")}
            className={cn(
              "inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold",
              activeTab === "stats" ? "bg-zinc-800 text-white" : "text-zinc-400"
            )}
          >
            <Swords className="h-3.5 w-3.5" /> Atributos & Perícias
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("abilities")}
            className={cn(
              "inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold",
              activeTab === "abilities" ? "bg-zinc-800 text-white" : "text-zinc-400"
            )}
          >
            <Flame className="h-3.5 w-3.5" /> Poderes ({generic.abilities.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("inventory")}
            className={cn(
              "inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold",
              activeTab === "inventory" ? "bg-zinc-800 text-white" : "text-zinc-400"
            )}
          >
            <Backpack className="h-3.5 w-3.5" /> Inventário & Notas
          </button>
          {isStoryteller ? (
            <button
              type="button"
              onClick={() => setActiveTab("secrets")}
              className={cn(
                "inline-flex shrink-0 whitespace-nowrap items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold",
                activeTab === "secrets"
                  ? "bg-violet-950/70 text-violet-100"
                  : "text-zinc-400"
              )}
            >
              <Lock className="h-3.5 w-3.5" /> Segredos do Mestre
            </button>
          ) : null}
        </div>

        {activeTab === "stats" ? (
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Custom Attributes */}
            <div className="space-y-3 rounded-xl border border-[#2a2a2e] bg-[#141416] p-4">
              <div className="flex items-center justify-between">
                <h4 className="font-display text-base font-semibold text-zinc-200">
                  Atributos
                </h4>
                {canEdit ? (
                  <button
                    type="button"
                    onClick={() =>
                      updateGeneric(
                        {
                          attributes: [
                            ...generic.attributes,
                            { id: makeId(), label: "Novo Atributo", value: "0" },
                          ],
                        },
                        true
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-zinc-800 px-2.5 py-1 text-xs text-zinc-100"
                  >
                    <Plus className="h-3.5 w-3.5" /> Atributo
                  </button>
                ) : null}
              </div>
              <div className="space-y-2">
                {generic.attributes.map((attr) => (
                  <div key={attr.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={attr.label}
                      onChange={(e) =>
                        updateGeneric({
                          attributes: generic.attributes.map((a) =>
                            a.id === attr.id ? { ...a, label: e.target.value } : a
                          ),
                        })
                      }
                      className="flex-1 rounded-lg border border-[#2a2a2e] bg-[#0d0d0d] px-2.5 py-1.5 text-sm text-zinc-100"
                    />
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={attr.value}
                      onChange={(e) =>
                        updateGeneric({
                          attributes: generic.attributes.map((a) =>
                            a.id === attr.id ? { ...a, value: e.target.value } : a
                          ),
                        })
                      }
                      className="font-mono-num w-20 rounded-lg border border-[#2a2a2e] bg-[#0d0d0d] px-2.5 py-1.5 text-center text-sm font-bold text-zinc-100"
                    />
                    {canEdit ? (
                      <button
                        type="button"
                        onClick={() =>
                          updateGeneric(
                            {
                              attributes: generic.attributes.filter(
                                (a) => a.id !== attr.id
                              ),
                            },
                            true
                          )
                        }
                        className="text-zinc-500 hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>

            {/* Custom Skills */}
            <div className="space-y-3 rounded-xl border border-[#2a2a2e] bg-[#141416] p-4">
              <div className="flex items-center justify-between">
                <h4 className="font-display text-base font-semibold text-zinc-200">
                  Perícias & Testes
                </h4>
                {canEdit ? (
                  <button
                    type="button"
                    onClick={() =>
                      updateGeneric(
                        {
                          skills: [
                            ...generic.skills,
                            { id: makeId(), label: "Nova Perícia", value: "+0", notes: "" },
                          ],
                        },
                        true
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-zinc-800 px-2.5 py-1 text-xs text-zinc-100"
                  >
                    <Plus className="h-3.5 w-3.5" /> Perícia
                  </button>
                ) : null}
              </div>
              <div className="space-y-2">
                {generic.skills.map((sk) => (
                  <div key={sk.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={sk.label}
                      onChange={(e) =>
                        updateGeneric({
                          skills: generic.skills.map((s) =>
                            s.id === sk.id ? { ...s, label: e.target.value } : s
                          ),
                        })
                      }
                      className="flex-1 rounded-lg border border-[#2a2a2e] bg-[#0d0d0d] px-2.5 py-1.5 text-sm text-zinc-100"
                    />
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={sk.value}
                      onChange={(e) =>
                        updateGeneric({
                          skills: generic.skills.map((s) =>
                            s.id === sk.id ? { ...s, value: e.target.value } : s
                          ),
                        })
                      }
                      className="font-mono-num w-20 rounded-lg border border-[#2a2a2e] bg-[#0d0d0d] px-2.5 py-1.5 text-center text-sm font-bold text-zinc-100"
                    />
                    {canEdit ? (
                      <button
                        type="button"
                        onClick={() =>
                          updateGeneric(
                            {
                              skills: generic.skills.filter((s) => s.id !== sk.id),
                            },
                            true
                          )
                        }
                        className="text-zinc-500 hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}

        {activeTab === "abilities" ? (
          <div className="space-y-3 rounded-xl border border-[#2a2a2e] bg-[#141416] p-4">
            <div className="flex items-center justify-between">
              <h4 className="font-display text-base font-semibold text-zinc-200">
                Poderes, Talentos & Habilidades
              </h4>
              {canEdit ? (
                <button
                  type="button"
                  onClick={() =>
                    updateGeneric(
                      {
                        abilities: [
                          ...generic.abilities,
                          { id: makeId(), name: "Novo Poder", cost: "", description: "" },
                        ],
                      },
                      true
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Poder
                </button>
              ) : null}
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              {generic.abilities.map((ab) => (
                <div
                  key={ab.id}
                  className="space-y-2 rounded-lg border border-[#2a2a2e] bg-[#0d0d0d] p-3"
                >
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={ab.name}
                      onChange={(e) =>
                        updateGeneric({
                          abilities: generic.abilities.map((a) =>
                            a.id === ab.id ? { ...a, name: e.target.value } : a
                          ),
                        })
                      }
                      className="flex-1 rounded border border-[#2a2a2e] bg-[#161618] px-2 py-1 text-xs font-semibold text-zinc-100"
                    />
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={ab.cost}
                      placeholder="Custo"
                      onChange={(e) =>
                        updateGeneric({
                          abilities: generic.abilities.map((a) =>
                            a.id === ab.id ? { ...a, cost: e.target.value } : a
                          ),
                        })
                      }
                      className="w-24 rounded border border-[#2a2a2e] bg-[#161618] px-2 py-1 text-xs text-zinc-300"
                    />
                    {canEdit ? (
                      <button
                        type="button"
                        onClick={() =>
                          updateGeneric(
                            {
                              abilities: generic.abilities.filter((a) => a.id !== ab.id),
                            },
                            true
                          )
                        }
                        className="text-zinc-500 hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </div>
                  <textarea
                    rows={2}
                    disabled={!canEdit}
                    value={ab.description}
                    onChange={(e) =>
                      updateGeneric({
                        abilities: generic.abilities.map((a) =>
                          a.id === ab.id ? { ...a, description: e.target.value } : a
                        ),
                      })
                    }
                    placeholder="Descrição..."
                    className="w-full rounded border border-[#2a2a2e] bg-[#161618] p-2 text-xs text-zinc-300"
                  />
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {activeTab === "inventory" ? (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-3 rounded-xl border border-[#2a2a2e] bg-[#141416] p-4">
              <div className="flex items-center justify-between">
                <h4 className="font-display text-base font-semibold text-zinc-200">
                  Inventário
                </h4>
                {canEdit ? (
                  <button
                    type="button"
                    onClick={() =>
                      queuePatch(
                        {
                          inventory: [
                            ...character.inventory,
                            {
                              id: makeId(),
                              name: "Novo Item",
                              category: "Geral",
                              quantity: 1,
                              notes: "",
                            },
                          ],
                        },
                        true
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    <Plus className="h-3.5 w-3.5" /> Item
                  </button>
                ) : null}
              </div>
              <div className="space-y-2">
                {character.inventory.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-2 rounded-lg border border-[#2a2a2e] bg-[#0d0d0d] p-2.5"
                  >
                    <input
                      type="number"
                      min={1}
                      disabled={!canEdit}
                      value={item.quantity}
                      onChange={(e) =>
                        queuePatch({
                          inventory: character.inventory.map((i) =>
                            i.id === item.id
                              ? { ...i, quantity: Math.max(1, Number(e.target.value) || 1) }
                              : i
                          ),
                        })
                      }
                      className="font-mono-num w-14 rounded border border-[#2a2a2e] bg-[#161618] px-2 py-1 text-center text-xs text-zinc-200"
                    />
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={item.name}
                      onChange={(e) =>
                        queuePatch({
                          inventory: character.inventory.map((i) =>
                            i.id === item.id ? { ...i, name: e.target.value } : i
                          ),
                        })
                      }
                      className="flex-1 rounded border border-[#2a2a2e] bg-[#161618] px-2.5 py-1 text-xs text-zinc-100"
                    />
                    {canEdit ? (
                      <button
                        type="button"
                        onClick={() =>
                          queuePatch(
                            {
                              inventory: character.inventory.filter((i) => i.id !== item.id),
                            },
                            true
                          )
                        }
                        className="text-zinc-500 hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-[#2a2a2e] bg-[#141416] p-4">
              <div className="flex items-center gap-2">
                <BookMarked className="h-4 w-4 text-zinc-400" />
                <h4 className="font-display text-base font-semibold text-zinc-200">
                  Anotações Pessoais
                </h4>
              </div>
              <textarea
                rows={10}
                disabled={!canEdit}
                value={character.personalNotes}
                onChange={(e) => queuePatch({ personalNotes: e.target.value })}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-3 text-sm text-zinc-200"
              />
            </div>
          </div>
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
    </div>
  );
}
