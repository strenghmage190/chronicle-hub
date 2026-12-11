"use client";

import { useRef, useState } from "react";
import { Dices } from "lucide-react";
import { AssimilationRuleText } from "@/components/dice/AssimilationGlyph";
import { Modal } from "@/components/ui/Modal";
import { ASSIMILACAO_MUTATIONS_CATALOG, mutationByCode } from "@/lib/compendium/assimilacao";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { ASSIMILACAO_ART_GALLERY } from "@/lib/systems/assimilacaoArt";
import { drawInfectedMutations, infectedStatblock, INFECTED_SIZES, MAX_INFECTED_MUTATIONS } from "@/lib/systems/infectedForge";
import { enemyPreset } from "@/lib/wiki/enemies";
import type { ForgeSeed } from "./EnemyForgeWizard";
import { createArticle } from "./worldData";

const portraits = ASSIMILACAO_ART_GALLERY.filter((art) => art.category === "infectados");
const control = "btn-ghost-glass min-h-11 rounded-[var(--radius-control)] px-3 text-sm aria-pressed:border-[var(--accent)] aria-pressed:bg-[var(--accent-soft)]";
const input = "input-dark min-h-11 w-full min-w-0 rounded-[var(--radius-control)] px-3 text-sm";
const searchText = (text: string) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();

export function InfectedForge({ campaign, seed, onClose, onSaved }: {
  campaign: string;
  seed?: ForgeSeed;
  onClose: () => void;
  onSaved: (id: string, inInitiative: boolean) => void;
}) {
  const [name, setName] = useState(seed?.name ?? "");
  const [size, setSize] = useState(INFECTED_SIZES.find((item) => item.tier === seed?.block.tier) ?? INFECTED_SIZES[1]);
  const [image, setImage] = useState(seed?.image ?? "");
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [count, setCount] = useState(1);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const pending = useRef(false);
  const term = searchText(query.trim());
  const matches = ASSIMILACAO_MUTATIONS_CATALOG.filter((card) =>
    searchText(`${card.name} ${card.cardCode} ${card.category}`).includes(term),
  );
  const preset = enemyPreset("assimilacao", size.tier, size.archetype);
  const canSave = Boolean(name.trim() && image && selected.length);
  const close = () => { if (!pending.current) onClose(); };

  async function save(inInitiative: boolean) {
    if (pending.current || !canSave) return;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      const id = await createArticle(campaign, "npc", name.trim(), {
        ...seed?.fields,
        avatarUrl: image,
        relationship: "hostile",
        visibilityState: seed?.visibility ?? "hidden",
      }, infectedStatblock(size, selected), inInitiative);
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
      if (previous.includes(code)) return previous.filter((item) => item !== code);
      return previous.length < MAX_INFECTED_MUTATIONS ? [...previous, code] : previous;
    });
  }

  return (
    <Modal open title="Forja de Infectados" onClose={close} maxWidthClass="max-w-3xl"
      bodyClassName="chronicle-scroll"
      footer={<div className="flex flex-wrap justify-end gap-2">
        <button type="button" className={control} disabled={busy || !canSave} onClick={() => void save(false)}>
          Salvar na Wiki
        </button>
        <button type="button" className="btn-accent min-h-11 rounded-[var(--radius-control)] px-4 text-sm font-semibold"
          disabled={busy || !canSave} onClick={() => void save(true)}>
          {busy ? "Salvando…" : "Enviar à Iniciativa"}
        </button>
      </div>}
    >
      <fieldset disabled={busy} className="min-w-0 space-y-5">
        <label className="block space-y-1.5 text-sm font-semibold">
          Nome da ameaça
          <input className={input} maxLength={120} value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        <div className="assim-paper-surface space-y-2 rounded-[var(--radius-card)] border border-[var(--border)] p-3">
          <fieldset className="min-w-0">
            <legend className="mb-2 text-sm font-semibold">Porte</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {INFECTED_SIZES.map((item) =>
                <button key={item.tier} type="button" className={control} aria-pressed={size === item}
                  onClick={() => setSize(item)}>{item.label}</button>,
              )}
            </div>
          </fieldset>
          <div aria-live="polite" className="font-mono-num text-xs text-[var(--text-secondary)]">
            Saúde {preset.hpMax} · Pressão {preset.pressure}
          </div>
        </div>
        <section aria-label="Arte do Infectado" className="space-y-2">
          <div className="flex flex-wrap items-center gap-3">
            {image && <img src={image} alt="Arte selecionada" width={64} height={64}
              className="size-16 rounded-[var(--radius-control)] object-cover" />}
            <button type="button" className={control} aria-expanded={galleryOpen} onClick={() => setGalleryOpen(!galleryOpen)}>
              {image ? "Trocar arte" : "Escolher arte"}
            </button>
          </div>
          {galleryOpen && (
            <div aria-label="Galeria de Infectados" className="chronicle-scroll grid max-h-60 grid-cols-3 gap-2 overflow-y-auto p-1 sm:grid-cols-6">
              {portraits.map((art, index) => (
                <button key={art.id} type="button" aria-label={`Arte ${index + 1}`} aria-pressed={image === art.src}
                  className="btn-ghost-glass aspect-square min-w-0 overflow-hidden rounded-[var(--radius-control)] aria-pressed:border-[var(--accent)]"
                  onClick={() => setImage(art.src)}>
                  <img src={art.src} alt="" width={art.width} height={art.height} loading="lazy" className="size-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </section>
        <section aria-labelledby="infected-mutation-title" className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 id="infected-mutation-title" className="font-display text-base">Mutações</h3>
            <span role="status" className="font-mono-num text-xs text-[var(--text-secondary)]">{selected.length}/3 selecionadas</span>
          </div>
          <div className="flex flex-wrap items-end gap-2">
            <label className="min-w-0 flex-1 space-y-1 text-sm">
              Quantidade para sorteio
              <select className={input} value={count} onChange={(event) => setCount(Number(event.target.value))}>
                {[1, 2, 3].map((value) => <option key={value} value={value}>{value}</option>)}
              </select>
            </label>
            <button type="button" className={`${control} inline-flex items-center gap-2`}
              onClick={() => setSelected(drawInfectedMutations(count))}>
              <Dices size={16} aria-hidden /> Sortear
            </button>
          </div>
          {selected.map((code) => {
            const card = mutationByCode.get(code)!;
            return (
              <div key={code} className="flex flex-wrap items-start justify-between gap-2 rounded-[var(--radius-control)] border border-[var(--border)] p-2">
                <details className="min-w-0 flex-1 text-sm">
                  <summary className="min-h-11 content-center cursor-pointer font-medium">{card.cardCode} · {card.name}</summary>
                  <p className="pb-1 text-xs text-[var(--text-secondary)]"><AssimilationRuleText text={card.levelOne} /></p>
                </details>
                <button type="button" className={control} aria-label={`Remover ${card.name}`} onClick={() => toggleMutation(code)}>Remover</button>
              </div>
            );
          })}
          <label className="block space-y-1 text-sm">
            Buscar no catálogo
            <input className={input} type="search" value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
          <div className="chronicle-scroll grid max-h-56 grid-cols-1 gap-1.5 overflow-y-auto p-1 sm:grid-cols-2" aria-label="Catálogo de mutações">
            {matches.length === 0 && <p className="p-2 text-sm text-[var(--text-secondary)]">Nenhuma mutação encontrada.</p>}
            {matches.map((card) => {
              const active = selected.includes(card.cardCode);
              return (
                <button key={card.cardCode} type="button" className={`${control} text-left`} aria-pressed={active}
                  disabled={!active && selected.length >= MAX_INFECTED_MUTATIONS}
                  onClick={() => toggleMutation(card.cardCode)}>
                  {card.cardCode} · {card.name}
                </button>
              );
            })}
          </div>
        </section>
        {error && <p role="alert" className="text-sm text-[var(--assim-blood)]">{error}</p>}
      </fieldset>
    </Modal>
  );
}
