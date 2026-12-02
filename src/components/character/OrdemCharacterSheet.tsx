"use client";

import {
  AlertTriangle,
  ArrowLeft,
  Backpack,
  BookMarked,
  BookOpen,
  Brain,
  Check,
  Dices,
  Flame,
  Heart,
  Loader2,
  Lock,
  Plus,
  Printer,
  Sparkles,
  Swords,
  Trash2,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import {
  OrdemCompendiumDrawer,
  type OrdemCompendiumTab,
} from "@/components/character/OrdemCompendiumDrawer";
import { useAuth } from "@/components/providers/AuthProvider";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { TrackerSymbol } from "@/components/ui/TrackerSymbol";
import { useToast } from "@/components/ui/ToastProvider";
import { getOrdemElementSymbolSrc } from "@/lib/systems/ordemAssets";
import { clearActiveCharacter, setActiveCharacter } from "@/lib/dice/activeCharacter";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { subscribeCampaignMembers } from "@/lib/firebase/campaigns";
import {
  deleteCharacter,
  subscribeCharacter,
  updateCharacter,
} from "@/lib/firebase/characters";
import {
  applyOrdemResourceDelta,
  calcOrdemMaxLoad,
  calcOrdemUsedLoad,
  normalizeOrdemData,
  ORDEM_ATTRIBUTES,
  ORDEM_CLASSES,
  ORDEM_ELEMENTS,
  ORDEM_ITEM_CATEGORIES,
  ORDEM_ORIGENS,
  ORDEM_PATENTES,
  ORDEM_SKILLS,
  ORDEM_SKILL_ATTRIBUTE,
  ORDEM_TRILHAS_BY_CLASS,
  type OrdemAttributeKey,
  type OrdemClass,
  type OrdemElement,
  type OrdemInventoryItem,
  type OrdemItemCategory,
  type OrdemSystemData,
  type OrdemTrainingBonus,
} from "@/lib/systems/ordem";
import { cn } from "@/lib/utils";
import type { CampaignMember, CharacterData } from "@/lib/v5/types";

type OrdemTab = "skills" | "rituals" | "inventory" | "secrets";

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function OrdemCharacterSheet({ characterId }: { characterId: string }) {
  const { campaign, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const router = useRouter();
  const { pushToast } = useToast();

  const [character, setCharacter] = useState<CharacterData | null>(null);
  const [members, setMembers] = useState<CampaignMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<OrdemTab>("skills");
  const [compendiumOpen, setCompendiumOpen] = useState(false);
  const [compendiumTab, setCompendiumTab] = useState<OrdemCompendiumTab>("rituals");
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">("idle");
  const [flash, setFlash] = useState<"none" | "damage" | "xp">("none");

  const prevRef = useRef<CharacterData | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingRef = useRef<Partial<CharacterData>>({});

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
      if (timerRef.current) clearTimeout(timerRef.current);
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
    (patch: Partial<CharacterData>, immediate = false) => {
      if (!character || !canEdit) return;
      setCharacter((prev) => (prev ? { ...prev, ...patch } : prev));
      pendingRef.current = { ...pendingRef.current, ...patch };
      setSaveState("saving");
      if (timerRef.current) clearTimeout(timerRef.current);

      const flush = async () => {
        const toSave = { ...pendingRef.current };
        pendingRef.current = {};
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
          className="mt-3 inline-flex items-center gap-2 text-sm text-cyan-400"
        >
          <ArrowLeft className="h-4 w-4" /> Voltar
        </Link>
      </div>
    );
  }

  // Include not-yet-saved patches so rapid +/- clicks build on the latest values.
  const currentCharacter = { ...character, ...pendingRef.current } as CharacterData;
  const ordem = normalizeOrdemData(currentCharacter.systemData);
  const updateOrdem = (patch: Partial<OrdemSystemData>, immediate = false) => {
    const next = { ...ordem, ...patch };
    queuePatch(
      { systemData: next as unknown as Record<string, unknown> },
      immediate
    );
  };

  // Merge modern ordemInventory + any legacy basic inventory items seamlessly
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

  const handleAdjustResource = (field: "pv" | "san" | "pe" | "nex", delta: number) => {
    if (!canEdit) return;
    updateOrdem(applyOrdemResourceDelta(ordem, field, delta), true);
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
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/c/${campaign.id}/characters`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-100"
        >
          <ArrowLeft className="h-4 w-4" /> Voltar para Fichas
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

          {saveState === "saving" ? (
            <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-400" /> Salvando...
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
              <div className="flex aspect-square w-full max-w-[200px] flex-col items-center justify-center rounded-2xl border border-cyan-900/50 bg-gradient-to-br from-cyan-950/40 to-[#0d0d0d] p-4 text-center">
                <span className="font-display text-5xl font-bold text-cyan-300">
                  {character.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="mt-1 text-xs text-zinc-400">
                  {ordem.classe} · {ordem.patente}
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

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">Agente</label>
              <input
                type="text"
                disabled={!canEdit}
                value={character.name}
                onChange={(e) => queuePatch({ name: e.target.value })}
                className="font-display w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm font-semibold text-zinc-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">Jogador</label>
              <input
                type="text"
                disabled={!canEdit}
                value={character.playerName}
                onChange={(e) => queuePatch({ playerName: e.target.value })}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">Patente</label>
              <select
                disabled={!canEdit}
                value={ordem.patente}
                onChange={(e) => updateOrdem({ patente: e.target.value }, true)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              >
                {ORDEM_PATENTES.map((pat) => (
                  <option key={pat} value={pat}>
                    {pat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">Classe</label>
              <select
                disabled={!canEdit}
                value={ordem.classe}
                onChange={(e) => updateOrdem({ classe: e.target.value as OrdemClass }, true)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              >
                {ORDEM_CLASSES.map((cls) => (
                  <option key={cls} value={cls}>
                    {cls}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">Trilha</label>
              <input
                type="text"
                list="ordem-trilhas-list"
                disabled={!canEdit}
                value={ordem.trilha}
                onChange={(e) => updateOrdem({ trilha: e.target.value })}
                placeholder="Ex.: Atirador de Elite..."
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              />
              <datalist id="ordem-trilhas-list">
                {classTrilhas.map((t) => (
                  <option key={t} value={t} />
                ))}
              </datalist>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">Origem</label>
              <input
                type="text"
                list="ordem-origens-list"
                disabled={!canEdit}
                value={ordem.origem}
                onChange={(e) => updateOrdem({ origem: e.target.value })}
                placeholder="Ex.: Acadêmico, Policial..."
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              />
              <datalist id="ordem-origens-list">
                {ORDEM_ORIGENS.map((o) => (
                  <option key={o} value={o} />
                ))}
              </datalist>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:col-span-2 lg:col-span-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-zinc-400 uppercase">NEX %</label>
                <input
                  type="number"
                  min={0}
                  max={99}
                  disabled={!canEdit}
                  value={ordem.nex}
                  onChange={(e) =>
                    updateOrdem({ nex: Math.max(0, Math.min(99, Number(e.target.value) || 0)) })
                  }
                  className="font-mono-num w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-2.5 py-2 text-sm font-bold text-cyan-300"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-zinc-400 uppercase">Defesa</label>
                <input
                  type="number"
                  min={0}
                  disabled={!canEdit}
                  value={ordem.defense}
                  onChange={(e) =>
                    updateOrdem({ defense: Math.max(0, Number(e.target.value) || 0) })
                  }
                  className="font-mono-num w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-2.5 py-2 text-sm text-zinc-100"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-zinc-400 uppercase">Desloc.</label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={ordem.movement}
                  onChange={(e) => updateOrdem({ movement: e.target.value })}
                  className="font-mono-num w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-2.5 py-2 text-sm text-zinc-100"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Resource Bars */}
        <section className="grid gap-3 md:grid-cols-3">
          <OrdemBar
            label="Pontos de Vida (PV)"
            icon={<TrackerSymbol kind="ordem-pv" className="h-4 w-4" />}
            barClass="bg-red-600"
            current={ordem.pvCurrent}
            max={ordem.pvMax}
            disabled={!canEdit}
            onDelta={(d) => void handleAdjustResource("pv", d)}
            onMaxChange={(m) =>
              updateOrdem(
                { pvMax: Math.max(1, m), pvCurrent: Math.min(ordem.pvCurrent, Math.max(1, m)) },
                true
              )
            }
          />
          <OrdemBar
            label="Sanidade (SAN)"
            icon={<TrackerSymbol kind="ordem-san" className="h-4 w-4" />}
            barClass="bg-cyan-500"
            current={ordem.sanCurrent}
            max={ordem.sanMax}
            disabled={!canEdit}
            onDelta={(d) => void handleAdjustResource("san", d)}
            onMaxChange={(m) =>
              updateOrdem(
                { sanMax: Math.max(1, m), sanCurrent: Math.min(ordem.sanCurrent, Math.max(1, m)) },
                true
              )
            }
          />
          <OrdemBar
            label="Pontos de Esforço (PE)"
            icon={<TrackerSymbol kind="ordem-pe" className="h-4 w-4" />}
            barClass="bg-amber-500"
            current={ordem.peCurrent}
            max={ordem.peMax}
            disabled={!canEdit}
            onDelta={(d) => void handleAdjustResource("pe", d)}
            onMaxChange={(m) =>
              updateOrdem(
                { peMax: Math.max(1, m), peCurrent: Math.min(ordem.peCurrent, Math.max(1, m)) },
                true
              )
            }
          />
        </section>

        {/* Attributes + XP */}
        <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#2a2a2e] bg-[#141416] p-4">
          <div className="flex flex-wrap items-center gap-3">
            {ORDEM_ATTRIBUTES.map((attr) => (
              <div
                key={attr.key}
                className="flex flex-col items-center rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2"
              >
                <span className="text-[10px] font-bold tracking-wider text-zinc-400">
                  {attr.short}
                </span>
                <input
                  type="number"
                  min={0}
                  max={5}
                  disabled={!canEdit}
                  value={ordem.attributes[attr.key]}
                  onChange={(e) =>
                    updateOrdem(
                      {
                        attributes: {
                          ...ordem.attributes,
                          [attr.key]: Math.max(0, Math.min(5, Number(e.target.value) || 0)),
                        },
                      },
                      true
                    )
                  }
                  className="font-mono-num mt-0.5 w-12 bg-transparent text-center text-lg font-bold text-cyan-300 focus:outline-none"
                />
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="text-xs text-zinc-400">
              Carga:{" "}
              <span
                className={cn(
                  "font-mono-num font-bold",
                  overloaded ? "text-red-400" : "text-cyan-300"
                )}
              >
                {usedLoad}/{maxLoad}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-400" />
              <label className="text-xs text-zinc-400">
                XP Disponível:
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
            </div>
          </div>
        </section>

        {/* Tabs */}
        <div className="flex gap-1.5 overflow-x-auto border-b border-[#2a2a2e] pb-2">
          <OrdemTabBtn
            active={activeTab === "skills"}
            onClick={() => setActiveTab("skills")}
            icon={Swords}
            label="Perícias (28)"
          />
          <OrdemTabBtn
            active={activeTab === "rituals"}
            onClick={() => setActiveTab("rituals")}
            icon={Flame}
            label={`Rituais & Poderes (${ordem.rituals.length + ordem.abilities.length})`}
          />
          <OrdemTabBtn
            active={activeTab === "inventory"}
            onClick={() => setActiveTab("inventory")}
            icon={Backpack}
            label={`Inventário (${usedLoad}/${maxLoad} esp.)`}
          />
          {isStoryteller ? (
            <OrdemTabBtn
              active={activeTab === "secrets"}
              onClick={() => setActiveTab("secrets")}
              icon={Lock}
              label="Segredos do Mestre"
            />
          ) : null}
        </div>

        {activeTab === "skills" ? (
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {ORDEM_SKILLS.map((skill) => {
              const bonus = ordem.skills[skill] ?? 0;
              const attrKey = ORDEM_SKILL_ATTRIBUTE[skill] ?? "int";
              return (
                <div
                  key={skill}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#2a2a2e] bg-[#141416] px-3 py-2"
                >
                  <button
                    type="button"
                    onClick={() =>
                      requestDiceRoll({
                        label: skill,
                        attributeKey: attrKey,
                        skillKey: skill,
                        characterId,
                        ordemAttr: ordem.attributes[attrKey] ?? 1,
                        ordemBonus: bonus,
                      })
                    }
                    title={`Rolar ${skill} (${attrKey.toUpperCase()} + ${bonus})`}
                    className="inline-flex items-center gap-1.5 text-left text-sm text-zinc-200 transition hover:text-cyan-300"
                  >
                    <Dices className="no-print h-3.5 w-3.5 text-zinc-500" />
                    <span>{skill}</span>
                  </button>
                  <select
                    disabled={!canEdit}
                    value={bonus}
                    onChange={(e) =>
                      updateOrdem(
                        {
                          skills: {
                            ...ordem.skills,
                            [skill]: Number(e.target.value) as OrdemTrainingBonus,
                          },
                        },
                        true
                      )
                    }
                    className={cn(
                      "font-mono-num rounded-lg border border-[#2a2a2e] bg-[#0d0d0d] px-2 py-1 text-xs font-semibold",
                      bonus >= 15
                        ? "text-amber-300"
                        : bonus >= 10
                          ? "text-violet-300"
                          : bonus >= 5
                            ? "text-cyan-300"
                            : "text-zinc-500"
                    )}
                  >
                    <option value={0}>Destreinado (+0)</option>
                    <option value={5}>Treinado (+5)</option>
                    <option value={10}>Veterano (+10)</option>
                    <option value={15}>Expert (+15)</option>
                  </select>
                </div>
              );
            })}
          </div>
        ) : null}

        {activeTab === "rituals" ? (
          <OrdemRitualsAndAbilities
            ordem={ordem}
            canEdit={canEdit}
            onUpdate={(patch) => updateOrdem(patch, true)}
            onOpenCompendium={(tab) => {
              setCompendiumTab(tab);
              setCompendiumOpen(true);
            }}
          />
        ) : null}

        {activeTab === "inventory" ? (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-3 rounded-xl border border-[#2a2a2e] bg-[#141416] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="font-display text-base font-semibold text-zinc-200">
                    Equipamentos & Itens Paranormais
                  </h4>
                  <p className="text-[11px] text-zinc-400">
                    Carga atual:{" "}
                    <strong className={overloaded ? "text-red-400" : "text-cyan-300"}>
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
                    className="inline-flex items-center gap-1 rounded-lg bg-cyan-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-cyan-700"
                  >
                    <Plus className="h-3.5 w-3.5" /> Adicionar Item
                  </button>
                ) : null}
              </div>

              <div className="h-1.5 overflow-hidden rounded-full bg-zinc-900">
                <div
                  className={cn(
                    "h-full transition-all",
                    overloaded ? "bg-red-500" : "bg-cyan-500"
                  )}
                  style={{ width: `${Math.min(100, (usedLoad / Math.max(1, maxLoad)) * 100)}%` }}
                />
              </div>

              <div className="space-y-2">
                {ordemItems.length === 0 ? (
                  <p className="text-xs text-zinc-500">Nenhum equipamento no inventário.</p>
                ) : (
                  ordemItems.map((item) => (
                    <div
                      key={item.id}
                      className="space-y-2 rounded-lg border border-[#2a2a2e] bg-[#0d0d0d] p-2.5"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          disabled={!canEdit}
                          value={item.name}
                          onChange={(e) =>
                            updateOrdem({
                              ordemInventory: ordemItems.map((i) =>
                                i.id === item.id ? { ...i, name: e.target.value } : i
                              ),
                            })
                          }
                          placeholder="Nome do item..."
                          className="min-w-[140px] flex-1 rounded border border-[#2a2a2e] bg-[#161618] px-2.5 py-1 text-xs font-medium text-zinc-100"
                        />
                        <select
                          disabled={!canEdit}
                          value={item.prestigeCategory}
                          title="Categoria / Prestígio"
                          onChange={(e) =>
                            updateOrdem(
                              {
                                ordemInventory: ordemItems.map((i) =>
                                  i.id === item.id
                                    ? {
                                        ...i,
                                        prestigeCategory: e.target.value as OrdemItemCategory,
                                      }
                                    : i
                                ),
                              },
                              true
                            )
                          }
                          className="rounded border border-[#2a2a2e] bg-[#161618] px-2 py-1 text-[11px] font-semibold text-amber-300"
                        >
                          {ORDEM_ITEM_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              Cat. {cat}
                            </option>
                          ))}
                        </select>
                        <label className="flex items-center gap-1 text-[10px] text-zinc-400">
                          Esp.
                          <input
                            type="number"
                            min={0}
                            max={20}
                            disabled={!canEdit}
                            value={item.spaces}
                            onChange={(e) =>
                              updateOrdem(
                                {
                                  ordemInventory: ordemItems.map((i) =>
                                    i.id === item.id
                                      ? { ...i, spaces: Math.max(0, Number(e.target.value) || 0) }
                                      : i
                                  ),
                                },
                                true
                              )
                            }
                            className="font-mono-num w-11 rounded border border-[#2a2a2e] bg-[#161618] px-1.5 py-1 text-center text-xs text-cyan-300"
                          />
                        </label>
                        <label className="flex items-center gap-1 text-[10px] text-zinc-400">
                          Qtd.
                          <input
                            type="number"
                            min={1}
                            max={99}
                            disabled={!canEdit}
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
                            className="font-mono-num w-11 rounded border border-[#2a2a2e] bg-[#161618] px-1.5 py-1 text-center text-xs text-zinc-200"
                          />
                        </label>
                        {canEdit ? (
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
                        ) : null}
                      </div>
                      <input
                        type="text"
                        disabled={!canEdit}
                        value={item.notes}
                        onChange={(e) =>
                          updateOrdem({
                            ordemInventory: ordemItems.map((i) =>
                              i.id === item.id ? { ...i, notes: e.target.value } : i
                            ),
                          })
                        }
                        placeholder="Modificações, dano, alcance ou detalhes..."
                        className="w-full rounded border border-[#2a2a2e] bg-[#161618] px-2.5 py-1 text-[11px] text-zinc-300"
                      />
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-[#2a2a2e] bg-[#141416] p-4">
              <div className="flex items-center gap-2">
                <BookMarked className="h-4 w-4 text-zinc-400" />
                <h4 className="font-display text-base font-semibold text-zinc-200">
                  Diário & Pistas do Agente
                </h4>
              </div>
              <textarea
                rows={10}
                disabled={!canEdit}
                value={character.personalNotes}
                onChange={(e) => queuePatch({ personalNotes: e.target.value })}
                placeholder="Anotações de investigação, contatos da Ordo Realitas..."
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

      <OrdemCompendiumDrawer
        open={compendiumOpen}
        onClose={() => setCompendiumOpen(false)}
        campaignId={campaign.id}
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
    </div>
  );
}

function OrdemBar({
  label,
  icon,
  barClass,
  current,
  max,
  disabled,
  onDelta,
  onMaxChange,
}: {
  label: string;
  icon: React.ReactNode;
  barClass: string;
  current: number;
  max: number;
  disabled: boolean;
  onDelta: (d: number) => void;
  onMaxChange: (m: number) => void;
}) {
  return (
    <div className="space-y-2.5 rounded-xl border border-[#2a2a2e] bg-[#141416] p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-semibold text-zinc-200">
          {icon}
          {label}
        </span>
        <div className="flex items-center gap-1 text-xs">
          <span className="font-mono-num font-bold text-white">{current}</span>
          <span className="text-zinc-500">/</span>
          <input
            type="number"
            min={1}
            disabled={disabled}
            value={max}
            onChange={(e) => onMaxChange(Number(e.target.value) || 1)}
            className="font-mono-num w-12 rounded border border-[#2a2a2e] bg-[#0d0d0d] px-1.5 py-0.5 text-center text-xs text-zinc-300"
          />
        </div>
      </div>

      <div className="h-2.5 overflow-hidden rounded-full bg-zinc-900">
        <div
          className={cn("h-full transition-all", barClass)}
          style={{ width: `${Math.min(100, (current / Math.max(1, max)) * 100)}%` }}
        />
      </div>

      {!disabled ? (
        <div className="flex items-center justify-end gap-1.5">
          {[-5, -1, 1, 5].map((delta) => (
            <button
              key={delta}
              type="button"
              onClick={() => onDelta(delta)}
              className="font-mono-num flex h-8 min-w-8 items-center justify-center rounded-lg border border-[#2a2a2e] bg-[#0d0d0d] px-2 text-xs font-semibold text-zinc-200 hover:border-zinc-500"
            >
              {delta > 0 ? `+${delta}` : delta}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function OrdemTabBtn({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof Swords;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition",
        active
          ? "border-cyan-600 bg-cyan-950/60 text-cyan-100"
          : "border-transparent bg-zinc-900/60 text-zinc-400 hover:text-zinc-100"
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}

function OrdemRitualsAndAbilities({
  ordem,
  canEdit,
  onUpdate,
  onOpenCompendium,
}: {
  ordem: OrdemSystemData;
  canEdit: boolean;
  onUpdate: (patch: Partial<OrdemSystemData>) => void;
  onOpenCompendium: (tab: OrdemCompendiumTab) => void;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-3 rounded-xl border border-[#2a2a2e] bg-[#141416] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-display text-base font-semibold text-zinc-200">Rituais</h4>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenCompendium("rituals")}
              className="inline-flex items-center gap-1 rounded-lg border border-cyan-700/50 bg-cyan-950/40 px-2.5 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-900/50"
            >
              <BookOpen className="h-3.5 w-3.5" /> Compêndio
            </button>
            {canEdit ? (
              <button
                type="button"
                onClick={() =>
                  onUpdate({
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
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg bg-cyan-800 px-3 py-1.5 text-xs font-semibold text-white"
              >
                <Plus className="h-3.5 w-3.5" /> Ritual
              </button>
            ) : null}
          </div>
        </div>

        <div className="space-y-2.5">
          {ordem.rituals.length === 0 ? (
            <p className="text-xs text-zinc-500">Nenhum ritual aprendido.</p>
          ) : (
            ordem.rituals.map((ritual) => {
              const elementSymbol = getOrdemElementSymbolSrc(ritual.element);
              return (
              <div
                key={ritual.id}
                className="space-y-2 rounded-lg border border-[#2a2a2e] bg-[#0d0d0d] p-3"
              >
                <div className="flex flex-wrap items-center gap-2">
                  {elementSymbol ? (
                    <img
                      src={elementSymbol}
                      alt={ritual.element}
                      title={ritual.element}
                      draggable={false}
                      className="h-6 w-6 shrink-0 object-contain"
                    />
                  ) : null}
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={ritual.name}
                    onChange={(e) =>
                      onUpdate({
                        rituals: ordem.rituals.map((r) =>
                          r.id === ritual.id ? { ...r, name: e.target.value } : r
                        ),
                      })
                    }
                    className="min-w-[140px] flex-1 rounded border border-[#2a2a2e] bg-[#161618] px-2 py-1 text-xs font-semibold text-zinc-100"
                  />
                  <select
                    disabled={!canEdit}
                    value={ritual.element}
                    onChange={(e) =>
                      onUpdate({
                        rituals: ordem.rituals.map((r) =>
                          r.id === ritual.id
                            ? { ...r, element: e.target.value as OrdemElement }
                            : r
                        ),
                      })
                    }
                    className="rounded border border-[#2a2a2e] bg-[#161618] px-2 py-1 text-xs text-cyan-200"
                  >
                    {ORDEM_ELEMENTS.map((el) => (
                      <option key={el} value={el}>
                        {el}
                      </option>
                    ))}
                  </select>
                  {canEdit ? (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate({
                          rituals: ordem.rituals.filter((r) => r.id !== ritual.id),
                        })
                      }
                      className="text-zinc-500 hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  ) : null}
                </div>

                <div className="grid grid-cols-4 gap-2 text-[11px]">
                  <label className="space-y-0.5 text-zinc-400">
                    <span>Círculo</span>
                    <input
                      type="number"
                      min={1}
                      max={4}
                      disabled={!canEdit}
                      value={ritual.circle}
                      onChange={(e) =>
                        onUpdate({
                          rituals: ordem.rituals.map((r) =>
                            r.id === ritual.id
                              ? { ...r, circle: Math.max(1, Math.min(4, Number(e.target.value) || 1)) }
                              : r
                          ),
                        })
                      }
                      className="font-mono-num w-full rounded border border-[#2a2a2e] bg-[#161618] px-2 py-1 text-xs text-zinc-100"
                    />
                  </label>
                  <label className="space-y-0.5 text-zinc-400">
                    <span>Custo PE</span>
                    <input
                      type="number"
                      min={0}
                      max={30}
                      disabled={!canEdit}
                      value={ritual.costPe}
                      onChange={(e) =>
                        onUpdate({
                          rituals: ordem.rituals.map((r) =>
                            r.id === ritual.id
                              ? { ...r, costPe: Math.max(0, Number(e.target.value) || 0) }
                              : r
                          ),
                        })
                      }
                      className="font-mono-num w-full rounded border border-[#2a2a2e] bg-[#161618] px-2 py-1 text-xs text-amber-300"
                    />
                  </label>
                  <label className="space-y-0.5 text-zinc-400">
                    <span>Execução</span>
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={ritual.execution}
                      onChange={(e) =>
                        onUpdate({
                          rituals: ordem.rituals.map((r) =>
                            r.id === ritual.id ? { ...r, execution: e.target.value } : r
                          ),
                        })
                      }
                      className="w-full rounded border border-[#2a2a2e] bg-[#161618] px-2 py-1 text-xs text-zinc-200"
                    />
                  </label>
                  <label className="space-y-0.5 text-zinc-400">
                    <span>Alcance</span>
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={ritual.range}
                      onChange={(e) =>
                        onUpdate({
                          rituals: ordem.rituals.map((r) =>
                            r.id === ritual.id ? { ...r, range: e.target.value } : r
                          ),
                        })
                      }
                      className="w-full rounded border border-[#2a2a2e] bg-[#161618] px-2 py-1 text-xs text-zinc-200"
                    />
                  </label>
                </div>

                <textarea
                  rows={2}
                  disabled={!canEdit}
                  value={ritual.description}
                  onChange={(e) =>
                    onUpdate({
                      rituals: ordem.rituals.map((r) =>
                        r.id === ritual.id ? { ...r, description: e.target.value } : r
                      ),
                    })
                  }
                  placeholder="Descrição e aprimoramentos (Discente / Verdadeiro)..."
                  className="w-full rounded border border-[#2a2a2e] bg-[#161618] p-2 text-xs text-zinc-300"
                />
              </div>
              );
            })
          )}
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-[#2a2a2e] bg-[#141416] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-display text-base font-semibold text-zinc-200">
            Poderes Paranormais & Habilidades
          </h4>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onOpenCompendium("abilities")}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-600/50 bg-amber-950/40 px-2.5 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-900/50"
            >
              <BookOpen className="h-3.5 w-3.5" /> Compêndio
            </button>
            {canEdit ? (
              <button
                type="button"
                onClick={() =>
                  onUpdate({
                    abilities: [
                      ...ordem.abilities,
                      {
                        id: makeId(),
                        name: "Novo Poder / Habilidade",
                        kind: "habilidade",
                        element: "Nenhum",
                        costPe: "2 PE",
                        description: "",
                      },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-zinc-950"
              >
                <Plus className="h-3.5 w-3.5" /> Poder / Habilidade
              </button>
            ) : null}
          </div>
        </div>
        <div className="space-y-2.5">
          {ordem.abilities.length === 0 ? (
            <p className="text-xs text-zinc-500">Nenhuma habilidade ou poder adicionado.</p>
          ) : (
            ordem.abilities.map((ab) => {
              const elementSymbol = getOrdemElementSymbolSrc(ab.element);
              return (
              <div
                key={ab.id}
                className="space-y-2 rounded-lg border border-[#2a2a2e] bg-[#0d0d0d] p-3"
              >
                <div className="flex flex-wrap items-center gap-2">
                  {elementSymbol ? (
                    <img
                      src={elementSymbol}
                      alt={ab.element ?? ""}
                      title={ab.element ?? ""}
                      draggable={false}
                      className="h-6 w-6 shrink-0 object-contain"
                    />
                  ) : null}
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={ab.name}
                    onChange={(e) =>
                      onUpdate({
                        abilities: ordem.abilities.map((a) =>
                          a.id === ab.id ? { ...a, name: e.target.value } : a
                        ),
                      })
                    }
                    className="min-w-[130px] flex-1 rounded border border-[#2a2a2e] bg-[#161618] px-2 py-1 text-xs font-semibold text-zinc-100"
                  />
                  <select
                    disabled={!canEdit}
                    value={ab.element ?? "Nenhum"}
                    onChange={(e) =>
                      onUpdate({
                        abilities: ordem.abilities.map((a) =>
                          a.id === ab.id
                            ? {
                                ...a,
                                element: e.target.value as OrdemElement,
                                kind: e.target.value === "Nenhum" ? "habilidade" : "poder",
                              }
                            : a
                        ),
                      })
                    }
                    className="rounded border border-[#2a2a2e] bg-[#161618] px-2 py-1 text-xs text-cyan-200"
                  >
                    {ORDEM_ELEMENTS.map((el) => (
                      <option key={el} value={el}>
                        {el === "Nenhum" ? "Habilidade" : `Poder (${el})`}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    disabled={!canEdit}
                    value={ab.costPe}
                    onChange={(e) =>
                      onUpdate({
                        abilities: ordem.abilities.map((a) =>
                          a.id === ab.id ? { ...a, costPe: e.target.value } : a
                        ),
                      })
                    }
                    className="w-20 rounded border border-[#2a2a2e] bg-[#161618] px-2 py-1 text-xs text-amber-300"
                  />
                  {canEdit ? (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdate({
                          abilities: ordem.abilities.filter((a) => a.id !== ab.id),
                        })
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
                    onUpdate({
                      abilities: ordem.abilities.map((a) =>
                        a.id === ab.id ? { ...a, description: e.target.value } : a
                      ),
                    })
                  }
                  placeholder="Efeito da habilidade, poder de classe ou poder paranormal..."
                  className="w-full rounded border border-[#2a2a2e] bg-[#161618] p-2 text-xs text-zinc-300"
                />
              </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
