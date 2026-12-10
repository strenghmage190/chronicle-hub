"use client";

import { createPortal } from "react-dom";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import {
  Anvil,
  BookOpen,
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
  gearKind,
  gearTemplates,
  forgeItem,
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
import { WeaponActions } from "./WeaponActions";
import { GearCard, WeaponEditor } from "./WeaponEditor";
import { safeUuid } from "@/lib/utils";

export default function ArsenalDialog({
  characterId,
  canEdit,
  close,
}: {
  characterId?: string;
  canEdit: boolean;
  close?: () => void;
}) {
  const { campaign, member, isStoryteller } = useCampaign();
  const sys = campaign.system ?? "vtm_v5",
    { pushToast } = useToast();
  const [owned, setOwned] = useState<CompendiumItem[]>([]);
  const [source, setSource] = useState(characterId ? "Ficha" : "Todas");
  const entries = useSheetCompendium(sys, source !== "Ficha");
  const [kind, setKind] = useState("Todos");
  const [showFacets, setShowFacets] = useState(false);
  const [facet, setFacet] = useState("");
  const [search, setSearch] = useState("");
  const [limit, setLimit] = useState(24);
  const [draft, setDraft] = useState<CompendiumItem>();
  const [editing, setEditing] = useState<string>();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const searchInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (characterId)
      return observeGear(campaign.id, characterId, sys, setOwned, (err) =>
        setError(err.message),
      );
  }, [campaign.id, characterId, sys]);
  useEffect(() => {
    function focus(e: KeyboardEvent) {
      if (
        (!close && document.querySelector('[role="dialog"]')) ||
        (!close && !searchInput.current?.getClientRects().length)
      )
        return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k" && !draft) {
        e.preventDefault();
        e.stopImmediatePropagation();
        searchInput.current?.focus();
      }
    }
    window.addEventListener("keydown", focus, true);
    return () => window.removeEventListener("keydown", focus, true);
  }, [draft, close]);
  const isOwned = source === "Ficha";
  const molds = useMemo(
    () =>
      gearTemplates(
        sys,
        entries.filter((item) => item.origem === "oficial"),
      ),
    [sys, entries],
  );
  const templates = source === "Todas" || source === "Moldes" ? molds : [];
  const pool = (
    isOwned ? owned : [...templates, ...(source === "Moldes" ? [] : entries)]
  ).filter(
    (item) => gearKind(item) && (kind === "Todos" || kind === gearKind(item)),
  );
  const items = filterCompendiumItems(pool, {
    search,
    origin:
      source === "Oficial"
        ? "oficial"
        : source === "Homebrew"
          ? "homebrew"
          : "todos",
  });
  const facets = (i: CompendiumItem) =>
    [
      i.subcategoria,
      i.raridade,
      ...i.tags,
      ...[
        "Categoria",
        "Qualidade",
        "Nível de acesso",
        "Proficiência",
        "Classe",
      ].map((k) => i.equipamento?.campos[k]),
    ].filter((x): x is string => Boolean(x));
  const visible = items.filter((i) => !facet || facets(i).includes(facet));
  const start = (item: CompendiumItem, edit?: string) => {
    setError("");
    setEditing(edit);
    const copy = edit
      ? item
      : { ...cloneItemAsHomebrew(item), id: safeUuid("hb"), nome: item.nome };
    setDraft(copy);
  };
  async function save(item: CompendiumItem, share: boolean, editId?: string) {
    if (characterId)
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
    else await saveHomebrewItem(campaign.id, member.uid, item);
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
      saveSheetGear(
        campaign.id,
        characterId!,
        member.uid,
        item,
        item.id,
        false,
        (latest) => {
          const gear = latest.equipamento ?? {
            campos: {},
            modificacoes: [],
            maldicoes: [],
          };
          return {
            ...latest,
            equipamento: {
              ...gear,
              campos: { ...gear.campos, [key]: update(gear.campos) },
            },
          };
        },
      ),
    );
  }
  const overlay = (content: ReactNode) =>
    typeof document === "undefined"
      ? null
      : createPortal(
          content,
          document.getElementById("campaign-modal-root") ?? document.body,
        );
  if (draft)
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
  const content = (
    <div className="grid min-w-0 gap-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="codex-filter min-h-11"
          aria-pressed={!isOwned}
          onClick={() => {
            setSource("Todas");
            setFacet("");
          }}
        >
          <BookOpen size={16} />
          Compêndio de armas e itens
        </button>
        {canEdit && (
          <button
            type="button"
            className="codex-filter min-h-11"
            onClick={() => start(forgeItem(sys, "Arma"))}
          >
            <Anvil size={16} />
            Forja
          </button>
        )}
      </div>
      <label className="flex min-w-0 items-center gap-2">
        <Search size={18} />
        <input
          className="input-dark min-w-0 flex-1"
          ref={searchInput}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setLimit(24);
          }}
          aria-label="Buscar no arsenal"
          placeholder="Buscar por nome ou tag (Ctrl+K)"
        />
      </label>
      <div className="grid min-w-0 gap-2 sm:grid-cols-2">
        <ChoiceChips
          label="Origem"
          value={source}
          choices={[
            ...(characterId ? ["Ficha"] : []),
            "Todas",
            "Oficial",
            "Homebrew",
            "Moldes",
          ].map((value) => ({ label: value, value }))}
          onChange={(v) => {
            setSource(v);
            setFacet("");
            setLimit(24);
          }}
        />
        <ChoiceChips
          label="Tipo"
          value={kind}
          choices={["Todos", "Arma", "Proteção", "Item"].map((value) => ({
            label: value,
            value,
          }))}
          onChange={(v) => {
            setKind(v);
            setFacet("");
            setLimit(24);
          }}
        />
      </div>
      {items.length > 0 && (
        <div>
          <button
            type="button"
            aria-expanded={showFacets}
            className="codex-filter min-h-11"
            onClick={() => setShowFacets(!showFacets)}
          >
            Categoria, qualidade e tags{facet && " · " + facet}
          </button>
          {showFacets && (
            <ChoiceChips
              label="Filtros do sistema"
              scroll
              value={facet}
              choices={[
                { value: "", label: "Todos" },
                ...[...new Set(items.flatMap(facets))]
                  .sort()
                  .map((value) => ({ value, label: value })),
              ]}
              onChange={(v) => {
                setFacet(v);
                setLimit(24);
              }}
            />
          )}
        </div>
      )}
      {error && <p role="alert">{error}</p>}
      {!visible.length && (
        <p role="status">
          {isOwned
            ? "Nenhum item da ficha corresponde à busca."
            : "Nenhum item encontrado."}
        </p>
      )}
      <div className="grid min-w-0 gap-3 sm:grid-cols-2">
        {visible.slice(0, limit).map((item) => {
          const f = item.equipamento?.campos ?? {};
          return (
            <article key={item.id} className="rpg-panel min-w-0 space-y-3 p-4">
              <GearCard item={item} />
              <p className="text-xs text-[var(--text-muted)]">
                {item.livro_fonte}
              </p>
              {isOwned && item.arma && (
                <WeaponActions
                  item={item}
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
              <div className="flex flex-wrap gap-2">
                {!isOwned && characterId && canEdit && (
                  <button
                    className="codex-filter min-h-11"
                    disabled={busy}
                    onClick={() =>
                      f.Classe === "Artefato Selado" &&
                      ["Poder contido", "Selamento", "Preço vivo"].some(
                        (k) => !f[k]?.trim(),
                      )
                        ? start(item)
                        : action(() => save(item, false))
                    }
                  >
                    <Plus size={16} />
                    Adicionar à ficha
                  </button>
                )}
                {canEdit && (
                  <button
                    className="codex-filter min-h-11"
                    onClick={() => start(item, isOwned ? item.id : undefined)}
                  >
                    {isOwned ? <Pencil size={16} /> : <Copy size={16} />}
                    {isOwned ? "Modificar" : "Clonar na forja"}
                  </button>
                )}
                {isOwned && canEdit && Number(f.Pente) > 0 && (
                  <>
                    <button
                      className="codex-filter"
                      disabled={
                        busy || Number(f["Munição atual"] ?? f.Pente) <= 0
                      }
                      onClick={() =>
                        adjust(item, "Munição atual", (v) =>
                          String(
                            Math.max(
                              0,
                              Number(v["Munição atual"] ?? v.Pente) - 1,
                            ),
                          ),
                        )
                      }
                    >
                      −1 munição ({f["Munição atual"] ?? f.Pente}/{f.Pente})
                    </button>
                    <button
                      className="codex-filter"
                      disabled={busy}
                      onClick={() =>
                        adjust(item, "Munição atual", (v) => v.Pente)
                      }
                    >
                      Recarregar
                    </button>
                  </>
                )}
              </div>
              {isOwned && canEdit && sys === "assimilacao" && (
                <ChoiceChips
                  label="Durabilidade"
                  value={f.Durabilidade ?? wear[0]}
                  choices={wear.map((value) => ({ label: value, value }))}
                  onChange={(value) =>
                    void adjust(item, "Durabilidade", () => value)
                  }
                />
              )}
            </article>
          );
        })}
      </div>
      {visible.length > limit && (
        <button
          className="btn-ghost-glass"
          onClick={() => setLimit(limit + 24)}
        >
          Carregar mais
        </button>
      )}
    </div>
  );
  return close ? (
    overlay(
      <Modal
        open
        title="Arsenal e forja"
        onClose={close}
        maxWidthClass="max-w-5xl"
        emblem={<Swords aria-hidden />}
      >
        {content}
      </Modal>,
    )
  ) : (
    <section aria-label="Arsenal da ficha" className="rpg-panel min-w-0 p-4">
      {content}
    </section>
  );
}
