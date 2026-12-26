"use client";

import { useForgeRecovery } from "./ForgeRecovery";
import { useRef, useState } from "react";
import { Dices, Star } from "lucide-react";
import { AssimilationRuleText } from "@/components/dice/AssimilationGlyph";
import { Modal } from "@/components/ui/Modal";
import {
  ASSIMILACAO_MUTATIONS_CATALOG,
  mutationByCode,
} from "@/lib/compendium/assimilacao";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { ASSIMILACAO_ART_GALLERY } from "@/lib/systems/assimilacaoArt";
import {
  drawInfectedMutations,
  infectedStatblock,
  INFECTED_SIZES,
  MAX_INFECTED_MUTATIONS,
} from "@/lib/systems/infectedForge";
import { enemyPreset } from "@/lib/wiki/enemies";
import { scaleEnemy, mutationMatches } from "@/lib/wiki/forgeDraft";
import { useOptionalCampaign } from "@/components/providers/CampaignProvider";
import type { ForgeSeed } from "./EnemyForgeWizard";
import { createArticle } from "./worldData";

const portraits = ASSIMILACAO_ART_GALLERY.filter(
  (art) => art.category === "infectados",
);
const control =
  "btn-ghost-glass min-h-11 rounded-[var(--radius-control)] px-3 text-sm aria-pressed:border-[var(--accent)] aria-pressed:bg-[var(--accent-soft)]";
const input =
  "input-dark min-h-11 w-full min-w-0 rounded-[var(--radius-control)] px-3 text-sm";
const categories = [
  ...new Set(ASSIMILACAO_MUTATIONS_CATALOG.map((c) => c.category)),
];
const costs = [
  ...new Set(ASSIMILACAO_MUTATIONS_CATALOG.map((c) => c.levels[0].cost)),
].sort();

export function InfectedForge({
  campaign,
  uid,
  seed,
  onClose,
  onSaved,
}: {
  campaign: string;
  uid: string;
  seed?: ForgeSeed;
  onClose: () => void;
  onSaved: (id: string, inInitiative: boolean) => void;
}) {
  const [name, setName] = useState(seed?.name ?? "");
  const [size, setSize] = useState(
    INFECTED_SIZES.find((item) => item.tier === seed?.block.tier) ??
      INFECTED_SIZES[1],
  );
  const [image, setImage] = useState(seed?.image ?? "");
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>(() =>
    (seed?.block.assimilationMutationCodes ?? [])
      .filter((c) => mutationByCode.has(c))
      .slice(0, MAX_INFECTED_MUTATIONS),
  );
  const [category, setCategory] = useState("");
  const [cost, setCost] = useState("");
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const member = useOptionalCampaign()?.member;
  const storeKey = JSON.stringify(["wiki.mutations", campaign, member?.uid]);
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(storeKey) ?? "[]");
      return Array.isArray(stored)
        ? stored.filter((code) => mutationByCode.has(code))
        : [];
    } catch {
      return [];
    }
  });
  function favorite(code: string) {
    const next = favorites.includes(code)
      ? favorites.filter((v) => v !== code)
      : [...favorites, code];
    setFavorites(next);
    try {
      if (member) localStorage.setItem(storeKey, JSON.stringify(next));
    } catch {
      setError("Favoritos disponíveis só até fechar a forja.");
    }
  }
  const [beforeDraw, setBeforeDraw] = useState<string[]>();
  const [count, setCount] = useState(1);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);
  const matches = ASSIMILACAO_MUTATIONS_CATALOG.filter(
    (card) =>
      (!onlyFavorites || favorites.includes(card.cardCode)) &&
      mutationMatches(card, query, category, cost),
  );
  const preset = seed
    ? scaleEnemy(seed.block, size.tier, size.archetype)
    : enemyPreset("assimilacao", size.tier, size.archetype);
  const missing = [
    !name.trim() && "nome",
    !image && "arte",
    !selected.length && "ao menos uma mutação",
  ].filter(Boolean);
  const canSave = !missing.length;
  const recovery = useForgeRecovery(
    uid,
    campaign,
    "assimilacao",
    seed?.name,
    {
      name,
      image,
      tier: size.tier,
      selected,
      count,
      query,
      category,
      cost,
      onlyFavorites,
    },
    (row) =>
      typeof row.image === "string" &&
      Array.isArray(row.selected) &&
      row.selected.length <= MAX_INFECTED_MUTATIONS &&
      row.selected.every((code) => mutationByCode.has(code)) &&
      INFECTED_SIZES.some((item) => item.tier === row.tier),
    (row) => {
      setName(row.name);
      setImage(row.image);
      setSize(INFECTED_SIZES.find((item) => item.tier === row.tier)!);
      setSelected(row.selected);
      setCount(row.count);
      setQuery(row.query);
      setCategory(row.category);
      setCost(row.cost);
      setOnlyFavorites(row.onlyFavorites);
    },
  );
  const close = () => {
    if (!pending.current && recovery.canClose()) onClose();
  };

  async function save(inInitiative: boolean) {
    if (pending.current || !canSave) return;
    const audience = seed?.visibility ?? "hidden";
    if (
      audience !== "hidden" &&
      !window.confirm(
        audience === "partial"
          ? "Revelar nome, retrato, estado e relação da ameaça à mesa?"
          : "Publicar o registro da ameaça para toda a mesa?",
      )
    )
      return;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      const infected = infectedStatblock(size, selected);
      const oldCards = new Set(
        seed?.block.assimilationMutationCodes?.map(
          (c) => mutationByCode.get(c)?.name,
        ),
      );
      const extras = preset.disciplinesOrPowers.filter((p) => !oldCards.has(p));
      const id = await createArticle(
        campaign,
        "npc",
        name.trim(),
        {
          ...seed?.fields,
          avatarUrl: image,
          relationship: "hostile",
          visibilityState: seed?.visibility ?? "hidden",
        },
        {
          ...preset,
          archetype: infected.archetype,
          assimilationMutationCodes: selected,
          disciplinesOrPowers: [
            ...new Set([...extras, ...infected.disciplinesOrPowers]),
          ],
        },
        inInitiative,
      );
      recovery.clear();
      onSaved(id, inInitiative);
    } catch (cause) {
      setError(formatFirebaseError(cause));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  function toggleMutation(code: string) {
    setSelected((previous) => {
      if (previous.includes(code))
        return previous.filter((item) => item !== code);
      return previous.length < MAX_INFECTED_MUTATIONS
        ? [...previous, code]
        : previous;
    });
  }

  return (
    <Modal
      open
      title="Forja de Infectados"
      onClose={close}
      maxWidthClass="max-w-3xl"
      bodyClassName="font-sans"
      footer={
        <div className="flex flex-wrap justify-end gap-2">
          <p role="status" className="w-full text-sm">
            {error ||
              (!canSave
                ? "Falta preencher " + missing.join(", ") + "."
                : !seed || seed.visibility === "hidden"
                  ? "Oculto. Na iniciativa, aparece como Ameaça desconhecida."
                  : "O nome aparece na iniciativa. A ficha fica com o Mestre.")}
          </p>
          <button
            type="button"
            className={control}
            disabled={busy || !canSave}
            onClick={() => void save(false)}
          >
            Salvar na Wiki
          </button>
          <button
            type="button"
            className="btn-accent min-h-11 rounded-[var(--radius-control)] px-4 text-sm font-semibold"
            disabled={busy || !canSave}
            onClick={() => void save(true)}
          >
            {busy ? "Salvando…" : "Salvar e incluir na iniciativa"}
          </button>
        </div>
      }
    >
      <fieldset disabled={busy} className="min-w-0 space-y-5">
        {recovery.notice}
        <label className="block space-y-1.5 text-sm font-semibold">
          Nome da ameaça
          <input
            className={input}
            maxLength={120}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <div className="assim-paper-surface space-y-2 rounded-[var(--radius-card)] border border-[var(--border)] p-3">
          <fieldset className="min-w-0">
            <legend className="mb-2 text-sm font-semibold">Porte</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {INFECTED_SIZES.map((item) => (
                <button
                  key={item.tier}
                  type="button"
                  className={control}
                  aria-pressed={size === item}
                  onClick={() => setSize(item)}
                >
                  {size === item && "✓ "}
                  {item.label}
                </button>
              ))}
            </div>
          </fieldset>
          <div
            aria-live="polite"
            className="font-mono-num text-xs text-[var(--text-secondary)]"
          >
            Saúde {preset.hpMax} · Pressão {preset.pressure}
          </div>
        </div>
        <section aria-label="Arte do Infectado" className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            {image && (
              <img
                src={image}
                alt="Arte selecionada"
                width={64}
                height={64}
                className="size-16 rounded-[var(--radius-control)] object-cover"
              />
            )}
            <button
              type="button"
              className={control}
              aria-expanded={galleryOpen}
              onClick={() => setGalleryOpen(!galleryOpen)}
            >
              {image ? "Trocar arte" : "Escolher arte"}
            </button>
          </div>
          {galleryOpen && (
            <div
              aria-label="Galeria de Infectados"
              className="chronicle-scroll grid max-h-60 grid-cols-3 gap-2 overflow-y-auto p-1 sm:grid-cols-6"
            >
              {portraits.map((art, index) => (
                <button
                  key={art.id}
                  type="button"
                  aria-label={`Arte ${index + 1}`}
                  aria-pressed={image === art.src}
                  className="btn-ghost-glass aspect-square min-w-0 overflow-hidden rounded-[var(--radius-control)] aria-pressed:border-[var(--accent)]"
                  onClick={() => setImage(art.src)}
                >
                  <img
                    src={art.src}
                    alt=""
                    width={art.width}
                    height={art.height}
                    loading="lazy"
                    className="size-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </section>
        <section
          aria-labelledby="infected-mutation-title"
          className="space-y-2"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 id="infected-mutation-title" className="font-display text-base">
              Mutações
            </h3>
            <span
              role="status"
              className="font-mono-num text-xs text-[var(--text-secondary)]"
            >
              {selected.length}/3 selecionadas
            </span>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <label className="min-w-0 flex-1 space-y-1 text-sm">
              Quantidade para sorteio
              <select
                className={input}
                value={count}
                onChange={(event) => setCount(Number(event.target.value))}
              >
                {[1, 2, 3].map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className={`${control} inline-flex items-center gap-2`}
              onClick={() => {
                setBeforeDraw(selected);
                setSelected(drawInfectedMutations(count));
              }}
            >
              <Dices size={16} aria-hidden /> Sortear
            </button>
          </div>
          {beforeDraw && (
            <button
              className={control}
              type="button"
              onClick={() => {
                setSelected(beforeDraw);
                setBeforeDraw(undefined);
              }}
            >
              Desfazer sorteio
            </button>
          )}
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {selected.map((code) => {
              const card = mutationByCode.get(code)!;
              return (
                <article
                  key={code}
                  className="flex min-w-0 flex-col gap-2 border-l-2 border-[var(--assim-moss)] bg-[var(--bg-raised)] p-3 text-sm"
                >
                  <h4 className="font-semibold">
                    {card.cardCode} · {card.name}
                  </h4>
                  <p className="text-xs">
                    {card.category} · custo {card.levels[0].cost || "livre"}
                  </p>
                  <p className="flex-1">
                    <AssimilationRuleText text={card.levelOne} />
                  </p>
                  <button
                    type="button"
                    className={control}
                    aria-label={`Remover ${card.name}`}
                    onClick={() => toggleMutation(code)}
                  >
                    Remover
                  </button>
                </article>
              );
            })}
          </div>
          <label className="block space-y-1 text-sm">
            Buscar por nome, código ou efeito
            <input
              className={input}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </label>
          <div className="grid grid-cols-2 items-end gap-2 text-sm sm:grid-cols-3">
            <label>
              Categoria
              <select
                className={input}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="">Todas</option>
                {categories.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <label>
              Custo inicial
              <select
                className={input}
                value={cost}
                onChange={(e) => setCost(e.target.value)}
              >
                <option value="">Todos</option>
                {costs.filter(Boolean).map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
            <button
              type="button"
              aria-pressed={onlyFavorites}
              className={control + " col-span-2 sm:col-span-1"}
              onClick={() => setOnlyFavorites(!onlyFavorites)}
            >
              {onlyFavorites && "✓ "}Favoritas ({favorites.length})
            </button>
          </div>
          <p role="status" className="text-sm">
            {matches.length} resultados
            {selected.length === MAX_INFECTED_MUTATIONS &&
              " · Remova uma mutação para trocar."}
          </p>
          <div
            className="chronicle-scroll grid max-h-64 grid-cols-1 gap-1.5 overflow-y-auto p-1 sm:grid-cols-2"
            aria-label="Catálogo de mutações"
          >
            {matches.length === 0 && (
              <button
                type="button"
                className={control}
                onClick={() => {
                  setOnlyFavorites(false);
                  setQuery("");
                  setCategory("");
                  setCost("");
                }}
              >
                Limpar filtros
              </button>
            )}
            {matches.map((card) => {
              const active = selected.includes(card.cardCode);
              const pinned = favorites.includes(card.cardCode);
              return (
                <div
                  key={card.cardCode}
                  className="flex min-w-0 items-start gap-1"
                >
                  <button
                    type="button"
                    className={control + " min-w-0 flex-1 py-2 text-left"}
                    aria-pressed={active}
                    disabled={
                      !active && selected.length >= MAX_INFECTED_MUTATIONS
                    }
                    onClick={() => toggleMutation(card.cardCode)}
                  >
                    {active && "✓ "}
                    {card.cardCode} · {card.name}
                    <span className="block text-xs">
                      {card.category} · {card.levels[0].cost || "livre"}
                    </span>
                  </button>
                  <button
                    type="button"
                    className={
                      control + " grid size-11 shrink-0 place-items-center"
                    }
                    aria-pressed={pinned}
                    aria-label={"Favoritar " + card.name}
                    onClick={() => favorite(card.cardCode)}
                  >
                    <Star
                      aria-hidden
                      size={16}
                      fill={pinned ? "currentColor" : "none"}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      </fieldset>
    </Modal>
  );
}
