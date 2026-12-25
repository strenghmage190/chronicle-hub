"use client";
import { SheetVisibility } from "./shared/SheetVisibility";
import { SheetTabs, useSheetTab } from "./shared/SheetTabs";

import { Arsenal, InventoryArsenal } from "@/components/compendium/Arsenal";
import "./generic-sheet.css";

import { useCharacterWrites } from "./useCharacterAutoSave";
import { applySheetFields, changedSheetFields } from "@/lib/systems/sheetPatch";

import {
  ArrowLeft,
  Backpack,
  BookMarked,
  Check,
  Flame,
  Loader2,
  Pencil,
  Lock,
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
import { subscribeCampaignMembers, updateCampaignSettings } from "@/lib/firebase/campaigns";
import { deleteCharacter, subscribeCharacter } from "@/lib/firebase/characters";
import {
  applyGenericResourceDelta,
  normalizeGenericData,
  type GenericSystemData,
} from "@/lib/systems/generic";
import { SheetReferenceCatalog } from "./SheetReferenceCatalog";
import { GenericResources } from "./shared/GenericResources";
import { cn } from "@/lib/utils";
import type { CampaignMember, CharacterData } from "@/lib/v5/types";

type GenericTab = "stats" | "abilities" | "inventory" | "secrets";

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

const removeButtonClass =
  "grid size-9 shrink-0 place-items-center rounded-[var(--radius-control)] text-[var(--text-muted)] hover:bg-red-950/40 hover:text-red-400";

export function GenericCharacterSheet({ characterId }: { characterId: string }) {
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
  const [activeTab, setActiveTab] = useSheetTab<GenericTab>(
    "livre",
    "stats",
    isStoryteller ? ["stats", "abilities", "inventory", "secrets"] : ["stats", "abilities", "inventory"],
  );
  const [editing, setEditing] = useState(false);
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
              0,
            );
            const nextSum = normalizeGenericData(incoming.systemData).resources.reduce(
              (acc, r) => acc + r.current,
              0,
            );
            if (nextSum < prevSum) {
              setFlash("damage");
              setTimeout(() => setFlash("none"), 950);
            }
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
          ...(!!fields.resources && {
            resourceEdits: [
              {
                before: normalizeGenericData(character.systemData).resources,
                after: fields.resources as GenericSystemData["resources"],
              },
            ],
          }),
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
        <div className="h-80 animate-pulse rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-surface)]" />
      </div>
    );
  }

  if (!character) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 text-center">
        <p className="font-display text-xl text-[var(--text-primary)]">Ficha não encontrada</p>
        <Link
          href={`/c/${campaign.id}/characters`}
          className="mt-3 inline-flex items-center gap-2 text-sm text-[var(--text-secondary)]"
        >
          <ArrowLeft className="h-4 w-4" /> Voltar
        </Link>
      </div>
    );
  }

  // Include not-yet-saved patches so rapid +/- clicks build on the latest values.
  const currentCharacter = character;
  const generic = normalizeGenericData(currentCharacter.systemData);
  const updateGeneric = (patch: Partial<GenericSystemData>, immediate = false) => {
    const fields = changedSheetFields(generic, patch);
    queuePatch({}, immediate, fields);
  };

  const handleAdjustResource = (resourceId: string, delta: number) => {
    if (!canEdit) return;
    setCharacter((prev) => {
      if (!prev) return prev;
      const genericData = normalizeGenericData(prev.systemData);
      const nextGeneric = applyGenericResourceDelta(genericData, resourceId, delta);
      return {
        ...prev,
        systemData: nextGeneric as unknown as Record<string, unknown>,
      };
    });
    enqueue({
      resourceEdits: [{ resourceId, delta }],
      systemDataPatch: { resources: applyGenericResourceDelta(generic, resourceId, delta).resources },
    });
  };

  const handleSaveAsPreset = async () => {
    if (!isStoryteller) return;
    const defaultName = generic.archetype.trim() || character?.name || "Molde da Mesa";
    const presetName = window.prompt("Nome do Molde da Mesa:", defaultName)?.trim();
    if (!presetName) return;
    const presetDesc =
      window
        .prompt(
          "Descrição curta do molde (opcional):",
          `${generic.resources.length} barras, ${generic.attributes.length} atributos`,
        )
        ?.trim() ?? "";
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

  const configuring = canEdit && editing;
  function rows(items: GenericSystemData["attributes"]) {
    return (
      <dl className="grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex min-h-11 min-w-0 items-center justify-between gap-2 border-b border-[var(--border)] py-2"
          >
            <dt className="wrap-anywhere">{item.label}</dt>
            <dd className="font-mono-num wrap-anywhere text-[var(--accent-muted)]">{item.value}</dd>
          </div>
        ))}
      </dl>
    );
  }
  return (
    <div
      data-edition="generic"
      className="system-surface edition-sheet generic-sheet-root mx-auto max-w-6xl space-y-3 px-4 py-5 sm:px-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="no-print flex w-full items-center justify-between gap-3 sm:w-auto">
          <Link
            href={`/c/${campaign.id}/characters`}
            className="no-print inline-flex min-h-11 items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-4 w-4" /> Fichas
          </Link>
          <SheetVisibility />
        </div>

        <div className="no-print flex min-w-0 max-w-full flex-wrap items-center gap-2.5">
          <Arsenal compact characterId={characterId} canEdit={canEdit} />
          <SheetReferenceCatalog
            system="generic"
            entries={[
              ...generic.abilities.map((ability) => ({
                id: "poder-" + ability.id,
                name: ability.name,
                family: "Poderes",
                section: "Poderes da ficha",
                source: ability.cost && `Custo · ${ability.cost}`,
                description: ability.description,
              })),
              ...generic.skills.map((skill) => ({
                id: "pericia-" + skill.id,
                name: skill.label,
                family: "Perícias",
                section: "Perícias da ficha",
                source: skill.value && `Valor · ${skill.value}`,
                description: skill.notes,
              })),
              ...currentCharacter.inventory.map((item) => ({
                id: "item-" + item.id,
                name: item.name,
                family: "Inventário",
                section: item.category || "Inventário",
                source: `Quantidade · ${item.quantity}`,
                description: item.notes,
              })),
            ]}
          />
          {configuring && isStoryteller && members.length > 0 ? (
            <label className="inline-flex min-h-11 min-w-0 max-w-full items-center gap-1.5 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-1 text-[11px] text-[var(--text-secondary)]">
              <span className="text-[var(--text-muted)]">Dono:</span>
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
                className="min-w-0 max-w-full truncate rounded bg-transparent font-medium text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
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
            <span className="text-xs text-[var(--text-secondary)]">Somente leitura</span>
          ) : saveState === "error" ? (
            <button onClick={flushPending}>Falha ao salvar · Tentar novamente</button>
          ) : saveState === "saving" ? (
            <span className="inline-flex items-center gap-1 text-xs text-[var(--text-secondary)]">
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
            className="sheet-tool" aria-label="Imprimir PDF"
            title="Imprimir ou salvar ficha como PDF"
          >
            <Printer size={19} aria-hidden />
          </button>
          {configuring && isStoryteller ? (
            <button
              type="button"
              onClick={handleSaveAsPreset}
              className="btn-ghost-glass inline-flex items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs font-medium text-[var(--accent-muted)]"
              title="Salvar estrutura de barras, atributos e perícias como Molde da Mesa"
            >
              <Sparkles className="h-3.5 w-3.5" /> Salvar como Molde da Mesa
            </button>
          ) : null}
          {canEdit && (
            <button
              type="button"
              className="btn-accent inline-flex min-h-11 min-w-11 items-center justify-center gap-2 px-3 text-sm"
              aria-label={configuring ? "Concluir" : "Editar ficha"}
              title={configuring ? "Concluir" : "Editar ficha"}
              aria-pressed={configuring}
              onClick={() => setEditing(!editing)}
            >
              {configuring ? <Check size={16} aria-hidden /> : <Pencil size={16} aria-hidden />}
              {configuring ? "Concluir" : <span className="hidden sm:inline">Editar ficha</span>}
            </button>
          )}
          {configuring ? (
            <button
              type="button"
              onClick={handleDelete}
              className="btn-danger inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-control)] px-2.5 py-1.5 text-xs font-medium"
            >
              <Trash2 className="h-3.5 w-3.5" /> Excluir
            </button>
          ) : null}
        </div>
      </div>

      <div
        className={cn(
          "space-y-4 rounded-[var(--radius-card)] border border-[var(--border)] generic-sheet-card p-3 shadow-2xl sm:p-5",
          flash === "damage" && "animate-damage-flash",
          flash === "xp" && "animate-xp-glow",
        )}
      >
        <section className={configuring ? "hidden print:flex" : "flex items-center gap-3"}>
          {character.avatarUrl && (
            <img
              className="size-16 rounded-[var(--radius-card)] object-cover"
              src={character.avatarUrl}
              alt=""
            />
          )}
          <div className="min-w-0 flex-1 wrap-anywhere">
            <h1 className="font-display text-2xl">{character.name}</h1>
            <p className="text-sm text-[var(--text-secondary)]">
              {[generic.archetype, generic.levelLabel, character.playerName].filter(Boolean).join(" · ")}
            </p>
            {character.concept && <p className="text-sm">{character.concept}</p>}
          </div>
          <strong className="font-mono-num text-[var(--accent-muted)]">{character.xpCurrent} XP</strong>
        </section>
        {configuring && (
          <div className="no-print space-y-3">
            {/* Header */}
            <section className="grid items-start gap-3 sm:grid-cols-[minmax(8rem,10rem)_minmax(0,1fr)]">
              <div className="space-y-2.5">
                {character.avatarUrl ? (
                  <img
                    src={character.avatarUrl}
                    alt={character.name}
                    className="aspect-square w-full max-w-[200px] rounded-[var(--radius-card)] border border-[var(--border)] object-cover"
                  />
                ) : (
                  <div className="flex aspect-square w-full max-w-[200px] flex-col items-center justify-center rounded-[var(--radius-card)] border border-[var(--border)] bg-[var(--bg-base)] p-4 text-center">
                    <span className="font-display text-5xl font-bold text-[var(--text-primary)]">
                      {character.name.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="mt-1 text-xs text-[var(--text-secondary)]">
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

              <div className="grid content-start gap-x-3 gap-y-2 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase">
                    Personagem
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
                  <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase">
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
                  <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase">
                    Arquétipo / Classe / Caminho
                  </label>
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={generic.archetype}
                    onChange={(e) => updateGeneric({ archetype: e.target.value })}
                    placeholder="Ex.: Vidente, Mercenário, Espadachim..."
                    className="w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase">
                    Nível / Sequência / Estágio
                  </label>
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={generic.levelLabel}
                    onChange={(e) => updateGeneric({ levelLabel: e.target.value })}
                    placeholder="Ex.: Sequência 8, Nível 3..."
                    className="w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <label className="text-[11px] font-semibold text-[var(--text-secondary)] uppercase">
                    Conceito
                  </label>
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={character.concept}
                    onChange={(e) => queuePatch({ concept: e.target.value })}
                    className="w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
                  />
                </div>
              </div>
            </section>{" "}
            {/* XP */}
            <section className="flex flex-wrap items-center gap-4 rounded-[var(--radius-control)] border border-amber-700/30 bg-[#141310] px-4 py-3">
              <Sparkles className="h-4 w-4 text-amber-400" />
              <label className="text-xs text-[var(--text-secondary)]">
                XP / Pontos Disponíveis:
                <input
                  type="number"
                  min={0}
                  disabled={!canEdit}
                  value={character.xpCurrent}
                  onChange={(e) => queuePatch({ xpCurrent: Math.max(0, Number(e.target.value) || 0) })}
                  className="font-mono-num ml-2 w-20 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 text-sm font-bold text-amber-300"
                />
              </label>
            </section>
          </div>
        )}
        <GenericResources
          resources={generic.resources}
          canEdit={canEdit}
          onChange={(resources, immediate) => updateGeneric({ resources }, immediate)}
          onAdjust={(id, delta) => void handleAdjustResource(id, delta)}
        />{" "}
        {/* Tabs */}
        <div data-sheet-tabs className="no-print flex flex-wrap gap-1.5 border-b border-[var(--border)] pb-2">
          <button
            type="button"
            aria-pressed={activeTab === "stats"}
            onClick={() => setActiveTab("stats")}
            className={cn(
              "inline-flex min-h-11 flex-auto justify-center items-center gap-1 rounded-[var(--radius-control)] px-2 py-2 text-xs font-semibold",
              activeTab === "stats"
                ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                : "text-[var(--text-secondary)]",
            )}
          >
            <Swords className="h-3.5 w-3.5" /> Testes
          </button>
          <button
            type="button"
            aria-pressed={activeTab === "abilities"}
            onClick={() => setActiveTab("abilities")}
            className={cn(
              "inline-flex min-h-11 flex-auto justify-center items-center gap-1 rounded-[var(--radius-control)] px-2 py-2 text-xs font-semibold",
              activeTab === "abilities"
                ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                : "text-[var(--text-secondary)]",
            )}
          >
            <Flame className="h-3.5 w-3.5" /> Poderes ({generic.abilities.length})
          </button>
          <button
            type="button"
            aria-pressed={activeTab === "inventory"}
            onClick={() => setActiveTab("inventory")}
            className={cn(
              "inline-flex min-h-11 flex-auto justify-center items-center gap-1 rounded-[var(--radius-control)] px-2 py-2 text-xs font-semibold",
              activeTab === "inventory"
                ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                : "text-[var(--text-secondary)]",
            )}
          >
            <Backpack className="h-3.5 w-3.5" /> Mochila
          </button>
          {isStoryteller ? (
            <button
              type="button"
              aria-pressed={activeTab === "secrets"}
              onClick={() => setActiveTab("secrets")}
              className={cn(
                "inline-flex min-h-11 flex-auto justify-center items-center gap-1 rounded-[var(--radius-control)] px-2 py-2 text-xs font-semibold",
                activeTab === "secrets" ? "bg-violet-950/70 text-violet-100" : "text-[var(--text-secondary)]",
              )}
            >
              <Lock className="h-3.5 w-3.5" /> Segredos
            </button>
          ) : null}
        </div>
        <div className={activeTab === "stats" ? "min-w-0" : "hidden print:block"}>
          <SheetTabs
            name="Testes"
            pages={[
              {
                id: "attrs",
                label: "Atributos",
                count: generic.attributes.length,
                content: configuring ? (
                  <div className="min-w-0 space-y-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] p-3.5 sm:p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-display text-base font-semibold text-[var(--text-primary)]">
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
                              true,
                            )
                          }
                          className="inline-flex shrink-0 items-center gap-1 rounded-[var(--radius-control)] bg-zinc-800 px-2.5 py-1 text-xs text-[var(--text-primary)]"
                        >
                          <Plus className="h-3.5 w-3.5" /> Atributo
                        </button>
                      ) : null}
                    </div>
                    <div className="space-y-2">
                      {generic.attributes.map((attr) => (
                        <div key={attr.id} className="flex min-w-0 items-center gap-1.5 sm:gap-2">
                          <input
                            type="text"
                            disabled={!canEdit}
                            value={attr.label}
                            onChange={(e) =>
                              updateGeneric({
                                attributes: generic.attributes.map((a) =>
                                  a.id === attr.id ? { ...a, label: e.target.value } : a,
                                ),
                              })
                            }
                            className="min-w-0 flex-1 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-2.5 py-1.5 text-sm text-[var(--text-primary)]"
                          />
                          <input
                            type="text"
                            disabled={!canEdit}
                            value={attr.value}
                            onChange={(e) =>
                              updateGeneric({
                                attributes: generic.attributes.map((a) =>
                                  a.id === attr.id ? { ...a, value: e.target.value } : a,
                                ),
                              })
                            }
                            className="font-mono-num w-16 shrink-0 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1.5 text-center text-sm font-bold text-[var(--text-primary)] sm:w-20"
                          />
                          {canEdit ? (
                            <button
                              type="button"
                              onClick={() =>
                                updateGeneric(
                                  {
                                    attributes: generic.attributes.filter((a) => a.id !== attr.id),
                                  },
                                  true,
                                )
                              }
                              aria-label={`Remover atributo ${attr.label}`.trim()}
                              className={removeButtonClass}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  rows(generic.attributes)
                ),
              },
              {
                id: "skills",
                label: "Perícias",
                count: generic.skills.length,
                content: configuring ? (
                  <div className="min-w-0 space-y-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] p-3.5 sm:p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h4 className="font-display text-base font-semibold text-[var(--text-primary)]">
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
                              true,
                            )
                          }
                          className="inline-flex shrink-0 items-center gap-1 rounded-[var(--radius-control)] bg-zinc-800 px-2.5 py-1 text-xs text-[var(--text-primary)]"
                        >
                          <Plus className="h-3.5 w-3.5" /> Perícia
                        </button>
                      ) : null}
                    </div>
                    <div className="space-y-2">
                      {generic.skills.map((sk) => (
                        <div key={sk.id} className="flex min-w-0 items-center gap-1.5 sm:gap-2">
                          <input
                            type="text"
                            disabled={!canEdit}
                            value={sk.label}
                            onChange={(e) =>
                              updateGeneric({
                                skills: generic.skills.map((s) =>
                                  s.id === sk.id ? { ...s, label: e.target.value } : s,
                                ),
                              })
                            }
                            className="min-w-0 flex-1 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-2.5 py-1.5 text-sm text-[var(--text-primary)]"
                          />
                          <input
                            type="text"
                            disabled={!canEdit}
                            value={sk.value}
                            onChange={(e) =>
                              updateGeneric({
                                skills: generic.skills.map((s) =>
                                  s.id === sk.id ? { ...s, value: e.target.value } : s,
                                ),
                              })
                            }
                            className="font-mono-num w-16 shrink-0 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-2 py-1.5 text-center text-sm font-bold text-[var(--text-primary)] sm:w-20"
                          />
                          {canEdit ? (
                            <button
                              type="button"
                              onClick={() =>
                                updateGeneric(
                                  {
                                    skills: generic.skills.filter((s) => s.id !== sk.id),
                                  },
                                  true,
                                )
                              }
                              aria-label={`Remover perícia ${sk.label}`.trim()}
                              className={removeButtonClass}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          ) : null}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  rows(generic.skills)
                ),
              },
            ]}
          />
        </div>
        <div className={activeTab === "abilities" ? "min-w-0" : "hidden print:block"}>
          {" "}
          <div className="min-w-0 space-y-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] p-3.5 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="font-display text-base font-semibold text-[var(--text-primary)]">
                Poderes, Talentos & Habilidades
              </h4>
              {configuring ? (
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
                      true,
                    )
                  }
                  className="inline-flex shrink-0 items-center gap-1 rounded-[var(--radius-control)] bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Poder
                </button>
              ) : null}
            </div>
            <div className="grid min-w-0 items-start gap-2 md:grid-cols-2">
              {generic.abilities.map((ab) =>
                !configuring ? (
                  <details
                    key={ab.id}
                    className="min-w-0 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-3"
                  >
                    <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold wrap-anywhere">
                      {ab.cost && (
                        <span className="font-mono-num float-right ml-2 max-w-1/2 wrap-anywhere text-[var(--accent-muted)]">
                          {ab.cost}
                        </span>
                      )}
                      {ab.name || "Poder sem nome"}
                    </summary>
                    <p className="clear-both pb-3 text-sm whitespace-pre-wrap wrap-anywhere">
                      {ab.description || "Sem descrição."}
                    </p>
                  </details>
                ) : (
                  <div
                    key={ab.id}
                    className="min-w-0 space-y-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] p-3"
                  >
                    <div className="flex min-w-0 flex-wrap items-center gap-1.5 sm:flex-nowrap sm:gap-2">
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={ab.name}
                        onChange={(e) =>
                          updateGeneric({
                            abilities: generic.abilities.map((a) =>
                              a.id === ab.id ? { ...a, name: e.target.value } : a,
                            ),
                          })
                        }
                        className="min-w-0 flex-1 rounded border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-1 text-xs font-semibold text-[var(--text-primary)]"
                      />
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={ab.cost}
                        placeholder="Custo"
                        onChange={(e) =>
                          updateGeneric({
                            abilities: generic.abilities.map((a) =>
                              a.id === ab.id ? { ...a, cost: e.target.value } : a,
                            ),
                          })
                        }
                        className="w-20 shrink-0 rounded border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-1 text-xs text-[var(--text-secondary)] sm:w-24"
                      />
                      {canEdit ? (
                        <button
                          type="button"
                          onClick={() =>
                            updateGeneric(
                              {
                                abilities: generic.abilities.filter((a) => a.id !== ab.id),
                              },
                              true,
                            )
                          }
                          aria-label={`Remover poder ${ab.name}`.trim()}
                          className={removeButtonClass}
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
                            a.id === ab.id ? { ...a, description: e.target.value } : a,
                          ),
                        })
                      }
                      placeholder="Descrição..."
                      className="w-full rounded border border-[var(--border)] bg-[var(--bg-surface)] p-2 text-xs text-[var(--text-secondary)]"
                    />
                  </div>
                ),
              )}
            </div>
          </div>
        </div>
        <div className={activeTab === "inventory" ? "min-w-0" : "hidden print:block"}>
          <SheetTabs
            name="Mochila"
            pages={[
              {
                id: "gear",
                label: "Inventário",
                count: character.inventory.length,
                content: (
                  <div className="space-y-3">
                    {activeTab === "inventory" && (
                      <InventoryArsenal characterId={characterId} canEdit={canEdit} />
                    )}
                    {configuring ? (
                      <div className="space-y-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] p-4">
                        <div className="flex items-center justify-between">
                          <h4 className="font-display text-base font-semibold text-[var(--text-primary)]">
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
                                  true,
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-[var(--radius-control)] bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-white"
                            >
                              <Plus className="h-3.5 w-3.5" /> Item
                            </button>
                          ) : null}
                        </div>
                        <div className="space-y-2">
                          {character.inventory.map((item) => (
                            <div
                              key={item.id}
                              className="flex items-center gap-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] p-2.5"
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
                                        : i,
                                    ),
                                  })
                                }
                                className="font-mono-num w-14 rounded border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-1 text-center text-xs text-[var(--text-primary)]"
                              />
                              <input
                                type="text"
                                disabled={!canEdit}
                                value={item.name}
                                onChange={(e) =>
                                  queuePatch({
                                    inventory: character.inventory.map((i) =>
                                      i.id === item.id ? { ...i, name: e.target.value } : i,
                                    ),
                                  })
                                }
                                className="min-w-0 flex-1 rounded border border-[var(--border)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
                              />
                              {canEdit ? (
                                <button
                                  type="button"
                                  onClick={() =>
                                    queuePatch(
                                      {
                                        inventory: character.inventory.filter((i) => i.id !== item.id),
                                      },
                                      true,
                                    )
                                  }
                                  aria-label={`Remover item ${item.name}`.trim()}
                                  className={removeButtonClass}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              ) : null}
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <ul className="divide-y divide-[var(--border)]">
                        {!character.inventory.length && <li>Mochila vazia</li>}
                        {character.inventory.map((item) => (
                          <li className="py-3 wrap-anywhere" key={item.id}>
                            <span className="font-mono-num mr-2 text-[var(--accent-muted)]">
                              {item.quantity} ×
                            </span>
                            {item.name}
                            {item.notes && <p className="text-sm">{item.notes}</p>}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ),
              },
              {
                id: "notes",
                label: "Anotações",
                content: configuring ? (
                  <div className="space-y-3 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] p-4">
                    <div className="flex items-center gap-2">
                      <BookMarked className="h-4 w-4 text-[var(--text-secondary)]" />
                      <h4 className="font-display text-base font-semibold text-[var(--text-primary)]">
                        Anotações Pessoais
                      </h4>
                    </div>
                    <textarea
                      rows={10}
                      disabled={!canEdit}
                      value={character.personalNotes}
                      onChange={(e) => queuePatch({ personalNotes: e.target.value })}
                      className="w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] p-3 text-sm text-[var(--text-primary)]"
                    />
                  </div>
                ) : (
                  <p className="whitespace-pre-wrap wrap-anywhere">
                    {character.personalNotes || "Sem anotações"}
                  </p>
                ),
              },
            ]}
          />
        </div>{" "}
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
    </div>
  );
}
