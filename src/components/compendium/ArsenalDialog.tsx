"use client";

import { createPortal } from "react-dom";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import {
  Anvil,
  Backpack,
  BookOpen,
  Check,
  Copy,
  Pencil,
  Plus,
  Search,
  Swords,
} from "lucide-react";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { useSheetCompendium } from "@/components/character/useSheetCompendium";
import {
  forgeItem,
  gearKind,
  gearStats,
  gearTemplates,
  prestige,
  wear,
} from "@/lib/compendium/arsenal";
import { filterCompendiumItems } from "@/lib/compendium/merge";
import {
  cloneItemAsHomebrew,
  type CompendiumItem,
} from "@/lib/compendium/schema";
import { observeGear, saveSheetGear } from "@/lib/firebase/arsenal";
import { saveHomebrewItem } from "@/lib/firebase/homebrew";
import { logDiceRoll } from "@/lib/firebase/dice";
import { GearControls } from "./GearControls";
import { attackAdjustment, sealed } from "@/lib/compendium/forgeEffects";
import { WeaponActions } from "./WeaponActions";
import { WeaponEditor } from "./WeaponEditor";
import {
  ArsenalCard,
  getWeaponSubtypeBucket,
  isFirearmOrRanged,
} from "./ArsenalCard";
import { cn, safeUuid } from "@/lib/utils";

type ArsenalTab = "compendio" | "ficha";
type TypeFilter = "Todos" | "Branca" | "Fogo" | "Proteção" | "Item";
type CollectionFilter =
  | "Todas"
  | "Livro Base"
  | "Sobrevivendo ao Horror"
  | "Suplementos"
  | "Homebrew"
  | "Moldes";

const BASE_BOOK_SOURCES = new Set([
  "Livro de Regras",
  "Livro Básico",
  "V20 · Livro Básico",
  "V20 Core Rulebook",
  "Assimilação RPG — Livro Base",
  "Paradox VTM Wiki",
  "Beyonders 0.982S · Arsenal",
  "Sistema Livre",
]);

function matchesCollection(
  item: CompendiumItem,
  collection: CollectionFilter,
): boolean {
  if (collection === "Todas") return true;
  if (collection === "Homebrew") return item.origem === "homebrew" && item.livro_fonte !== "Modelo da forja";
  if (collection === "Moldes") return item.livro_fonte === "Modelo da forja";
  if (collection === "Sobrevivendo ao Horror") {
    return item.livro_fonte.toLowerCase().includes("sobrevivendo ao horror");
  }
  if (collection === "Livro Base") {
    return (
      item.origem === "oficial" &&
      (BASE_BOOK_SOURCES.has(item.livro_fonte) ||
        item.livro_fonte.toLowerCase().includes("livro básico") ||
        item.livro_fonte.toLowerCase().includes("livro base") ||
        item.livro_fonte.toLowerCase().includes("livro de regras"))
    );
  }
  if (collection === "Suplementos") {
    return (
      item.origem === "oficial" &&
      !matchesCollection(item, "Livro Base") &&
      !matchesCollection(item, "Sobrevivendo ao Horror")
    );
  }
  return true;
}

type ArsenalProps = {
  characterId?: string;
  canEdit: boolean;
  close?: () => void;
  initialTab?: ArsenalTab;
  combat?: { ammo: boolean; strength: number };
};
export default function ArsenalDialog(props: ArsenalProps) {
  const { campaign, member, isStoryteller } = useCampaign();
  return (
    <ScopedArsenal
      key={JSON.stringify([
        campaign.id,
        campaign.system,
        member.uid,
        isStoryteller,
        props.characterId,
        props.canEdit,
      ])}
      {...props}
    />
  );
}
function ScopedArsenal({ characterId, canEdit, close, initialTab, combat }: ArsenalProps) {
  const { campaign, member, isStoryteller } = useCampaign();
  const sys = campaign.system ?? "vtm_v5";
  const { pushToast } = useToast();

  const isModal = Boolean(close);
  const [tab, setTab] = useState<ArsenalTab>(
    initialTab ?? (isModal || !characterId ? "compendio" : "ficha"),
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [loadingWeapons, setLoadingWeapons] = useState(Boolean(combat));
  const [owned, setOwned] = useState<CompendiumItem[]>([]);
  const entries = useSheetCompendium(sys, isModal || modalOpen || tab === "compendio");

  const [typeFilter, setTypeFilter] = useState<TypeFilter>("Todos");
  const [collectionFilter, setCollectionFilter] = useState<CollectionFilter>("Todas");
  const [tierFilter, setTierFilter] = useState<string>("");
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(24);
  const [draft, setDraft] = useState<CompendiumItem>();
  const [editing, setEditing] = useState<string>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const searchInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (characterId) {
      return observeGear(campaign.id, characterId, sys, items => {
        setOwned(items);
        setLoadingWeapons(false);
      }, (err) => setError(err.message));
    }
  }, [campaign.id, characterId, sys]);

  useEffect(() => {
    function focus(e: KeyboardEvent) {
      if ((!close && !modalOpen) || draft) {
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        e.stopImmediatePropagation();
        searchInput.current?.focus();
      }
    }
    window.addEventListener("keydown", focus, true);
    return () => window.removeEventListener("keydown", focus, true);
  }, [draft, close, modalOpen]);

  const isOwnedView = tab === "ficha";

  const molds = useMemo(
    () =>
      gearTemplates(
        sys,
        entries.filter((item) => item.origem === "oficial"),
      ),
    [sys, entries],
  );

  const hasSobrevivendo = useMemo(
    () => entries.some((i) => i.livro_fonte.toLowerCase().includes("sobrevivendo ao horror")),
    [entries],
  );

  const hasSupplements = useMemo(
    () => entries.some((i) => matchesCollection(i, "Suplementos")),
    [entries],
  );

  const collectionChoices = useMemo<CollectionFilter[]>(() => {
    const list: CollectionFilter[] = ["Todas", "Livro Base"];
    if (hasSobrevivendo) list.push("Sobrevivendo ao Horror");
    if (hasSupplements) list.push("Suplementos");
    list.push("Homebrew", "Moldes");
    return list;
  }, [hasSobrevivendo, hasSupplements]);

  const pool = useMemo(() => {
    const base = isOwnedView
      ? owned
      : collectionFilter === "Moldes"
        ? molds
        : collectionFilter === "Todas"
          ? [...entries, ...molds]
          : entries;
    return base.filter((item) => {
      if (!gearKind(item)) return false;
      if (typeFilter !== "Todos" && getWeaponSubtypeBucket(item) !== typeFilter) {
        return false;
      }
      if (!isOwnedView && !matchesCollection(item, collectionFilter)) {
        return false;
      }
      if (tierFilter && sys === "ordem_paranormal") {
        const tierLabel = prestige[gearStats(item).tier] ?? String(gearStats(item).tier);
        if (tierLabel !== tierFilter) return false;
      }
      return true;
    });
  }, [isOwnedView, owned, collectionFilter, molds, entries, typeFilter, tierFilter, sys]);

  const visible = useMemo(
    () =>
      filterCompendiumItems(pool, {
        search,
        origin: "todos",
      }),
    [pool, search],
  );

  const ownedNames = useMemo(() => new Set(owned.map((i) => i.nome.trim().toLowerCase())), [owned]);

  const start = (item: CompendiumItem, edit?: string) => {
    setError("");
    setEditing(edit);
    const copy = edit
      ? item
      : { ...cloneItemAsHomebrew(item), id: safeUuid("hb"), nome: item.nome };
    setDraft(copy);
  };

  async function save(item: CompendiumItem, share: boolean, editId?: string) {
    if (characterId) {
      await saveSheetGear(
        campaign.id,
        characterId,
        member.uid,
        item,
        editId,
        share,
        undefined,
        editId ? draft : undefined,
      );
    } else {
      await saveHomebrewItem(campaign.id, member.uid, item);
    }
    pushToast({
      title: characterId ? "Inventário atualizado" : "Homebrew salvo",
      description: item.nome,
      variant: "success",
    });
  }

  async function action(fn: () => Promise<unknown>) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao atualizar.");
    } finally {
      setBusy(false);
    }
  }

  function adjust(
    item: CompendiumItem,
    key: string,
    update: (fields: Record<string, string>) => string,
  ) {
    return action(() =>
      saveSheetGear(campaign.id, characterId!, member.uid, item, item.id, false, (latest) => {
        const gear = latest.equipamento ?? {
          campos: {},
          modificacoes: [],
          maldicoes: [],
        };
        return {
          ...latest,
          equipamento: {
            ...gear,
            campos: {
              ...gear.campos,
              [key]: update(gear.campos),
              ...(key === "Durabilidade" &&
                sys === "assimilacao" && {
                  "Grau de conservação": String(3 - wear.indexOf(update(gear.campos))),
                  "Desgaste acumulado": "0",
                }),
            },
          },
        };
      }),
    );
  }

  const overlay = (node: ReactNode) =>
    typeof document === "undefined"
      ? null
      : createPortal(node, document.getElementById("campaign-modal-root") ?? document.body);

  if (draft) {
    return overlay(
      <WeaponEditor
        initial={draft}
        sheet={!!characterId}
        isNew={!editing}
        storyteller={isStoryteller}
        onSave={(i, share) => save(i, share, editing)}
        onClose={() => setDraft(undefined)}
      />,
    );
  }

  const renderCard = (item: CompendiumItem) => {
    const f = item.equipamento?.campos ?? {};
    const alreadyOwned = ownedNames.has(item.nome.trim().toLowerCase());
    const showAmmo = isOwnedView && canEdit && (!combat || combat.ammo) && isFirearmOrRanged(item) && Number(f.Pente) > 0;

    const actions = (
      <>
        {!combat && isOwnedView && characterId && (
          <GearControls
            item={item}
            campaignId={campaign.id}
            characterId={characterId}
            busy={busy}
            master={isStoryteller}
            run={
              canEdit
                ? async (op) => {
                    setBusy(true);
                    try {
                      const lines = await saveSheetGear(
                        campaign.id,
                        characterId,
                        member.uid,
                        item,
                        item.id,
                        false,
                        undefined,
                        item,
                        op,
                      );
                      pushToast({
                        title: item.nome,
                        description: lines.join(" · ") || "Inventário atualizado",
                        variant: "success",
                      });
                      return lines;
                    } finally {
                      setBusy(false);
                    }
                  }
                : undefined
            }
          />
        )}
        {isOwnedView &&
          item.arma &&
          !sealed(item) &&
          !(sys === "assimilacao" && f.Durabilidade === "Quebrado") && (
            <WeaponActions
              initialStrength={combat?.strength}
              item={{
                ...item,
                rolagem: {
                  ...item.rolagem,
                  bonusFixo: item.rolagem.bonusFixo + attackAdjustment(owned, item),
                },
              }}
              characterId={characterId}
              onDamage={async (result, critical) => {
                await logDiceRoll(campaign.id, {
                  rollerUid: member.uid,
                  rollerName: member.displayName,
                  system: sys,
                  rollType: "compendium",
                  label: item.nome,
                  summary: result.summary,
                  details: {
                    characterId: characterId!,
                    total: result.total,
                  },
                  outcome: critical ? "critical" : "effect",
                });
                pushToast({
                  title: item.nome,
                  description: result.summary,
                  variant: "success",
                });
              }}
            />
          )}
        {showAmmo && (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              className="btn-ghost-glass min-h-8 rounded-md px-2 text-[11px]"
              disabled={busy || Number(f["Munição atual"] ?? f.Pente) <= 0}
              onClick={() =>
                adjust(item, "Munição atual", (v) =>
                  String(Math.max(0, Number(v["Munição atual"] ?? v.Pente) - 1)),
                )
              }
            >
              −1 munição ({f["Munição atual"] ?? f.Pente}/{f.Pente})
            </button>
            <button
              type="button"
              className="btn-ghost-glass min-h-8 rounded-md px-2 text-[11px]"
              disabled={busy}
              onClick={() => adjust(item, "Munição atual", (v) => v.Pente)}
            >
              Recarregar
            </button>
          </div>
        )}
        {isOwnedView && canEdit && sys === "assimilacao" && (
          <ChoiceChips
            label="Durabilidade"
            value={f.Durabilidade ?? wear[0]}
            choices={wear.map((value) => ({ label: value, value }))}
            onChange={(value) => void adjust(item, "Durabilidade", () => value)}
          />
        )}
      </>
    );
    if (combat) {
      const stats = gearStats(item);
      return <div key={item.id} className="op-weapon">
        <strong>{item.nome}</strong>
        <p>{item.rolagem.pericia} · Crítico {stats.threshold}+ ×{stats.multiplier}</p>
        {sealed(item) ? <p>Arma selada</p> : actions}
      </div>;
    }
    return (
      <ArsenalCard
        key={item.id}
        item={item}
        owned={isOwnedView || alreadyOwned}
        extra={actions}
        footer={
          <>
            {canEdit ? (
              <button
                type="button"
                className="btn-ghost-glass inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                onClick={() => start(item, isOwnedView ? item.id : undefined)}
              >
                {isOwnedView ? <Pencil size={13} /> : <Copy size={13} />}
                {isOwnedView ? "Modificar" : "Clonar na forja"}
              </button>
            ) : (
              <span />
            )}

            {!isOwnedView && characterId && canEdit && (
              <button
                type="button"
                className={cn(
                  "inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors",
                  alreadyOwned
                    ? "border border-[var(--accent)]/40 bg-[var(--accent)]/15 text-[var(--accent)] hover:bg-[var(--accent)]/25"
                    : "btn-accent",
                )}
                disabled={busy}
                onClick={() =>
                  f.Classe === "Artefato Selado" &&
                  ["Poder contido", "Selamento", "Preço vivo"].some((k) => !f[k]?.trim())
                    ? start(item)
                    : action(() => save(item, false))
                }
              >
                {alreadyOwned ? <Check size={13} /> : <Plus size={13} />}
                {alreadyOwned ? "Na ficha (+1)" : "Adicionar à ficha"}
              </button>
            )}
          </>
        }
      />
    );
  };

  if (combat) {
    const weapons = owned.filter(item => item.arma);
    return <section aria-label="Arsenal de combate">
      {error && <p role="alert">{error}</p>}
      {!error && (loadingWeapons ? <p role="status">Carregando armas…</p>
        : weapons.length ? weapons.map(renderCard) : <p>Nenhuma arma configurada na ficha.</p>)}
    </section>;
  }

  // Inline sheet Inventory view (narrow column inside sheet): shows equipped gear + launcher buttons for wide modal
  if (!isModal) {
    return (
      <section aria-label="Arsenal da ficha" className="min-w-0 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Backpack size={16} className="text-[var(--accent)]" />
            <h3 className="font-display text-sm font-semibold tracking-wide text-[var(--text-primary)]">
              Arsenal equipado ({owned.length})
            </h3>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              className="btn-ghost-glass inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs"
              onClick={() => {
                setTab("compendio");
                setModalOpen(true);
              }}
            >
              <BookOpen size={14} />
              Compêndio
            </button>
            {canEdit && (
              <button
                type="button"
                className="btn-accent inline-flex min-h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs"
                onClick={() => start(forgeItem(sys, "Arma"))}
              >
                <Anvil size={14} />
                Forjar
              </button>
            )}
          </div>
        </div>

        {error && (
          <p role="alert" className="text-xs text-rose-400">
            {error}
          </p>
        )}

        {owned.length === 0 ? (
          <div className="rounded-[var(--radius-control)] border border-dashed border-[var(--border)] bg-[var(--bg-surface)]/40 p-4 text-center text-xs text-[var(--text-secondary)]">
            Nenhum equipamento na ficha. Abra o <strong>Compêndio</strong> ou a{" "}
            <strong>Forja</strong> para adicionar armas e itens.
          </div>
        ) : (
          <div className="grid min-w-0 gap-2.5">{owned.map(renderCard)}</div>
        )}

        {modalOpen && (
          <ArsenalDialog
            characterId={characterId}
            canEdit={canEdit}
            initialTab={tab}
            close={() => setModalOpen(false)}
          />
        )}
      </section>
    );
  }

  // Wide Modal view (max-w-5xl, h-[86dvh], fixed header + scrollable grid)
  return overlay(
    <Modal
      open
      title="Arsenal e Forja"
      onClose={close!}
      maxWidthClass="max-w-5xl"
      frameClassName="h-[86dvh]"
      bodyClassName="flex flex-col overflow-hidden p-0"
      emblem={<Swords aria-hidden />}
    >
      {/* Cabeçalho Fixo */}
      <div data-system={sys} className="arsenal-header shrink-0 space-y-2.5 px-5 py-3 sm:px-6">
        {/* 3 Abas Principais */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="arsenal-tabs">
            <button
              type="button"
              aria-pressed={tab === "compendio"}
              onClick={() => setTab("compendio")}
              className="arsenal-tab"
            >
              <BookOpen size={14} />
              Compêndio de Arsenal
            </button>
            {canEdit && (
              <button
                type="button"
                onClick={() => start(forgeItem(sys, "Arma"))}
                className="arsenal-tab"
              >
                <Anvil size={14} />
                Forjar Arma / Item
              </button>
            )}
            {characterId && (
              <button
                type="button"
                aria-pressed={tab === "ficha"}
                onClick={() => setTab("ficha")}
                className="arsenal-tab"
              >
                <Backpack size={14} />
                Na Ficha ({owned.length})
              </button>
            )}
          </div>

          <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
            {visible.length} {visible.length === 1 ? "item" : "itens"}
          </span>
        </div>

        {/* Busca + Filtros de 1 linha */}
        <div className="flex flex-col gap-2 lg:flex-row lg:items-center">
          <label className="relative flex min-w-0 flex-1 items-center">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 text-[var(--text-muted)]"
            />
            <input
              className="input-dark h-9 w-full min-w-0 pl-9 pr-3 text-xs"
              ref={searchInput}
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setLimit(24);
              }}
              aria-label="Buscar no arsenal"
              placeholder="Buscar por nome, tag ou efeito (Ctrl+K)"
            />
          </label>

          {/* Filtro rápido de Tipo */}
          <div className="flex flex-wrap items-center gap-1">
            {(
              [
                ["Todos", "Todos"],
                ["Branca", "Armas Brancas"],
                ["Fogo", "Armas de Fogo"],
                ["Proteção", "Proteções"],
                ["Item", "Itens"],
              ] as const
            ).map(([val, lbl]) => (
              <button
                key={val}
                type="button"
                aria-pressed={typeFilter === val}
                onClick={() => {
                  setTypeFilter(val);
                  setLimit(24);
                }}
                className="arsenal-chip"
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        {/* Coleção / Fonte + Categoria (Ordem) em 1 linha */}
        {!isOwnedView && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1">
              <span className="mr-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Fonte:
              </span>
              {collectionChoices.map((col) => (
                <button
                  key={col}
                  type="button"
                  aria-pressed={collectionFilter === col}
                  onClick={() => {
                    setCollectionFilter(col);
                    setLimit(24);
                  }}
                  className="arsenal-chip"
                >
                  {col}
                </button>
              ))}
            </div>

            {sys === "ordem_paranormal" && (
              <div className="flex flex-wrap items-center gap-1">
                <span className="mr-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Cat.:
                </span>
                {["", ...prestige].map((cat) => (
                  <button
                    key={cat || "all"}
                    type="button"
                    aria-pressed={tierFilter === cat}
                    onClick={() => {
                      setTierFilter(cat);
                      setLimit(24);
                    }}
                    className="arsenal-chip font-mono-num"
                  >
                    {cat ? cat : "Todas"}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Corpo Rolável */}
      <div data-system={sys} className="min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6">
        {error && (
          <p role="alert" className="mb-3 text-xs text-rose-400">
            {error}
          </p>
        )}
        {!visible.length ? (
          <p
            role="status"
            className="rounded-[var(--radius-control)] border border-dashed border-[var(--border)] p-8 text-center text-sm text-[var(--text-secondary)]"
          >
            {isOwnedView
              ? "Nenhum item da ficha corresponde à busca."
              : "Nenhum item encontrado com esses filtros."}
          </p>
        ) : (
          <div className="grid min-w-0 gap-3 md:grid-cols-2 xl:grid-cols-3">
            {visible.slice(0, limit).map(renderCard)}
          </div>
        )}

        {visible.length > limit && (
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              className="btn-ghost-glass min-h-10 rounded-[var(--radius-control)] px-4 text-xs"
              onClick={() => setLimit(limit + 24)}
            >
              Carregar mais ({visible.length - limit} restantes)
            </button>
          </div>
        )}
      </div>
    </Modal>,
  );
}
