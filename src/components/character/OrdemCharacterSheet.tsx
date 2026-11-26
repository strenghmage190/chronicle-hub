"use client";

import {
  ArrowLeft,
  Backpack,
  BookMarked,
  Brain,
  Check,
  Flame,
  Heart,
  Loader2,
  Lock,
  Plus,
  Sparkles,
  Swords,
  Trash2,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useCampaign } from "@/app/c/[campaignId]/layout";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { useAuth } from "@/components/providers/AuthProvider";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  adjustOrdemResource,
  deleteCharacter,
  subscribeCharacter,
  updateCharacter,
} from "@/lib/firebase/characters";
import {
  normalizeOrdemData,
  ORDEM_ATTRIBUTES,
  ORDEM_CLASSES,
  ORDEM_ELEMENTS,
  ORDEM_SKILLS,
  type OrdemClass,
  type OrdemElement,
  type OrdemSystemData,
  type OrdemTrainingBonus,
} from "@/lib/systems/ordem";
import { cn } from "@/lib/utils";
import type { CharacterData } from "@/lib/v5/types";

type OrdemTab = "skills" | "rituals" | "inventory" | "secrets";

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function OrdemCharacterSheet({ characterId }: { characterId: string }) {
  const { campaign, member } = useCampaign();
  const { user } = useAuth();
  const router = useRouter();
  const { pushToast } = useToast();

  const [character, setCharacter] = useState<CharacterData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<OrdemTab>("skills");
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
    return () => {
      unsub();
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [campaign.id, characterId, pushToast]);

  const isStoryteller = member.role === "storyteller";
  const canEdit = Boolean(
    character && (isStoryteller || (user && character.userId === user.uid))
  );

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

  const ordem = normalizeOrdemData(character.systemData);
  const updateOrdem = (patch: Partial<OrdemSystemData>, immediate = false) => {
    const next = { ...ordem, ...patch };
    queuePatch(
      { systemData: next as unknown as Record<string, unknown> },
      immediate
    );
  };

  const handleDelete = async () => {
    if (!canEdit || !window.confirm(`Excluir a ficha de "${character.name}"?`)) return;
    await deleteCharacter(campaign.id, character.id);
    router.replace(`/c/${campaign.id}/characters`);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-5 px-4 py-5 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={`/c/${campaign.id}/characters`}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-zinc-100"
        >
          <ArrowLeft className="h-4 w-4" /> Voltar para Fichas
        </Link>
        <div className="flex items-center gap-2.5">
          {saveState === "saving" ? (
            <span className="inline-flex items-center gap-1 text-xs text-zinc-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-cyan-400" /> Salvando...
            </span>
          ) : saveState === "saved" ? (
            <span className="inline-flex items-center gap-1 text-xs text-emerald-400">
              <Check className="h-3.5 w-3.5" /> Salvo
            </span>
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
              <div className="flex aspect-square w-full max-w-[200px] flex-col items-center justify-center rounded-2xl border border-cyan-900/50 bg-gradient-to-br from-cyan-950/40 to-[#0d0d0d] p-4 text-center">
                <span className="font-display text-5xl font-bold text-cyan-300">
                  {character.name.slice(0, 1).toUpperCase()}
                </span>
                <span className="mt-1 text-xs text-zinc-400">{ordem.classe}</span>
              </div>
            )}
            {canEdit ? (
              <ImageUpload
                label=""
                value={character.avatarUrl}
                onChange={(nextUrl) => queuePatch({ avatarUrl: nextUrl }, true)}
                placeholder="URL do retrato..."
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
                disabled={!canEdit}
                value={ordem.trilha}
                onChange={(e) => updateOrdem({ trilha: e.target.value })}
                placeholder="Ex.: Atirador de Elite..."
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-zinc-400 uppercase">Origem</label>
              <input
                type="text"
                disabled={!canEdit}
                value={ordem.origem}
                onChange={(e) => updateOrdem({ origem: e.target.value })}
                placeholder="Ex.: Acadêmico, Policial..."
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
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
            icon={<Heart className="h-4 w-4 text-red-400" />}
            barClass="bg-red-600"
            current={ordem.pvCurrent}
            max={ordem.pvMax}
            disabled={!canEdit}
            onDelta={(d) => void adjustOrdemResource(campaign.id, character.id, "pv", d)}
            onMaxChange={(m) => updateOrdem({ pvMax: Math.max(1, m), pvCurrent: Math.min(ordem.pvCurrent, Math.max(1, m)) }, true)}
          />
          <OrdemBar
            label="Sanidade (SAN)"
            icon={<Brain className="h-4 w-4 text-cyan-400" />}
            barClass="bg-cyan-500"
            current={ordem.sanCurrent}
            max={ordem.sanMax}
            disabled={!canEdit}
            onDelta={(d) => void adjustOrdemResource(campaign.id, character.id, "san", d)}
            onMaxChange={(m) => updateOrdem({ sanMax: Math.max(1, m), sanCurrent: Math.min(ordem.sanCurrent, Math.max(1, m)) }, true)}
          />
          <OrdemBar
            label="Pontos de Esforço (PE)"
            icon={<Zap className="h-4 w-4 text-amber-400" />}
            barClass="bg-amber-500"
            current={ordem.peCurrent}
            max={ordem.peMax}
            disabled={!canEdit}
            onDelta={(d) => void adjustOrdemResource(campaign.id, character.id, "pe", d)}
            onMaxChange={(m) => updateOrdem({ peMax: Math.max(1, m), peCurrent: Math.min(ordem.peCurrent, Math.max(1, m)) }, true)}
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

          <div className="flex items-center gap-3">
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
            label="Inventário & Notas"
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
              return (
                <div
                  key={skill}
                  className="flex items-center justify-between rounded-xl border border-[#2a2a2e] bg-[#141416] px-3 py-2"
                >
                  <span className="text-sm text-zinc-200">{skill}</span>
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
          />
        ) : null}

        {activeTab === "inventory" ? (
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="space-y-3 rounded-xl border border-[#2a2a2e] bg-[#141416] p-4">
              <h4 className="font-display text-base font-semibold text-zinc-200">
                Equipamentos & Itens Paranormais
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
                            category: "Equipamento",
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
                      className="font-mono-num w-14 rounded border border-[#2a2a2e] bg-[#161618] px-2 py-1 text-center text-xs text-cyan-300"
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
}: {
  ordem: OrdemSystemData;
  canEdit: boolean;
  onUpdate: (patch: Partial<OrdemSystemData>) => void;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="space-y-3 rounded-xl border border-[#2a2a2e] bg-[#141416] p-4">
        <div className="flex items-center justify-between">
          <h4 className="font-display text-base font-semibold text-zinc-200">Rituais</h4>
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

        <div className="space-y-2.5">
          {ordem.rituals.length === 0 ? (
            <p className="text-xs text-zinc-500">Nenhum ritual aprendido.</p>
          ) : (
            ordem.rituals.map((ritual) => (
              <div
                key={ritual.id}
                className="space-y-2 rounded-lg border border-[#2a2a2e] bg-[#0d0d0d] p-3"
              >
                <div className="flex flex-wrap items-center gap-2">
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
                  placeholder="Descrição, execução, alcance e custo em PE..."
                  className="w-full rounded border border-[#2a2a2e] bg-[#161618] p-2 text-xs text-zinc-300"
                />
              </div>
            ))
          )}
        </div>
      </div>

      <div className="space-y-3 rounded-xl border border-[#2a2a2e] bg-[#141416] p-4">
        <div className="flex items-center justify-between">
          <h4 className="font-display text-base font-semibold text-zinc-200">
            Poderes & Habilidades
          </h4>
          {canEdit ? (
            <button
              type="button"
              onClick={() =>
                onUpdate({
                  abilities: [
                    ...ordem.abilities,
                    { id: makeId(), name: "Nova Habilidade", costPe: "2 PE", description: "" },
                  ],
                })
              }
              className="inline-flex items-center gap-1 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-semibold text-zinc-950"
            >
              <Plus className="h-3.5 w-3.5" /> Habilidade
            </button>
          ) : null}
        </div>
        <div className="space-y-2.5">
          {ordem.abilities.length === 0 ? (
            <p className="text-xs text-zinc-500">Nenhuma habilidade adicionada.</p>
          ) : (
            ordem.abilities.map((ab) => (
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
                      onUpdate({
                        abilities: ordem.abilities.map((a) =>
                          a.id === ab.id ? { ...a, name: e.target.value } : a
                        ),
                      })
                    }
                    className="flex-1 rounded border border-[#2a2a2e] bg-[#161618] px-2 py-1 text-xs font-semibold text-zinc-100"
                  />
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
                  placeholder="Efeito da habilidade..."
                  className="w-full rounded border border-[#2a2a2e] bg-[#161618] p-2 text-xs text-zinc-300"
                />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
