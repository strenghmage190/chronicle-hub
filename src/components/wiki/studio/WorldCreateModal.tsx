"use client";

import { Check, Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { formatFirebaseError } from "@/lib/firebase/auth";
import type { CampaignSystem } from "@/lib/systems/types";
import { categories, templatesFor, type WorldTemplate } from "./worldTemplates";
import type { Article, Kind, WorldData } from "./worldData";

interface Props {
  system: CampaignSystem;
  initialKind: Kind;
  initialTemplate?: WorldTemplate;
  parent?: string;
  world: WorldData;
  onClose: () => void;
  onCreate: (kind: Kind, name: string, fields: Partial<Article>) => Promise<void>;
}

const kinds: Kind[] = ["npc", "faction", "location"];
const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function WorldCreateModal({ system, initialKind, initialTemplate, parent, world, onClose, onCreate }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const [kind, setKind] = useState(initialKind);
  const [template, setTemplate] = useState(initialTemplate ?? templatesFor(system, kind).at(-1)!);
  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [visibility, setVisibility] = useState<NonNullable<Article["visibilityState"]>>("hidden");
  const [link, setLink] = useState(parent ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const query = normalize(search.trim());
  const results = (query ? kinds : [kind]).flatMap(category =>
    templatesFor(system, category)
      .filter(t => normalize([categories[category].label, t.title, t.description].join(" ")).includes(query))
      .map(t => ({ category, template: t }))
  );
  const links = kind === "npc" ? world.factions : world.locations;
  const selectedIndex = results.findIndex(r => r.category === kind && r.template === template);

  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    nameInput.current?.focus({ preventScroll: true });
    return () => el.close();
  }, []);

  function choose(category: Kind, next: WorldTemplate) {
    if (category !== kind) {
      setLink(category === initialKind ? parent ?? "" : "");
      setSubtitle("");
      setVisibility("hidden");
    }
    setKind(category);
    setTemplate(next);
  }

  async function submit() {
    if (!name.trim() || busy || selectedIndex < 0 || dialog.current?.querySelector('[role="dialog"]')) return;
    const fields: Partial<Article> = { tags: [...template.tags] };
    if (kind === "npc") {
      Object.assign(fields, { roleTitle: subtitle, avatarUrl: image, visibilityState: visibility,
        relationship: template.relationship ?? "unknown", factionId: link || null });
    } else if (kind === "location") {
      Object.assign(fields, { district: subtitle, imageUrl: image, isVisible: visibility === "revealed",
        locationType: template.locationType ?? "landmark", parentLocationId: link || null });
    } else {
      if (subtitle.trim()) fields.tags!.push(subtitle.trim());
      Object.assign(fields, { crestUrl: image, isVisible: visibility === "revealed", headquartersLocationId: link || null });
    }
    setBusy(true);
    setError("");
    try {
      await onCreate(kind, name.trim(), fields);
    } catch (err) {
      setError(formatFirebaseError(err));
      setBusy(false);
    }
  }

  return <dialog ref={dialog} aria-labelledby="world-create-title" className="world-create rpg-panel m-auto w-[calc(100%-1rem)] max-w-3xl text-[var(--text-primary)] backdrop:bg-black/65 backdrop:backdrop-blur-xl"
    onCancel={e => { e.preventDefault(); if (!busy && !dialog.current?.querySelector('[role="dialog"]')) onClose(); }}
    onKeyDown={e => {
      if (e.key === "Escape" && dialog.current?.querySelector('[role="dialog"]')) e.preventDefault();
    }}>
    <form className="flex max-h-[92dvh] flex-col" onSubmit={e => { e.preventDefault(); void submit(); }}>
      <div className="grid grid-cols-[1fr_auto] items-center gap-2 border-b border-[var(--border)] px-5 py-3 sm:grid-cols-[1fr_minmax(200px,260px)_auto]">
        <h2 id="world-create-title" className="font-display text-2xl">Criar registro</h2>
            <div className="world-search relative col-span-2 sm:col-span-1 sm:col-start-2 sm:row-start-1">
              <input aria-label="Buscar molde ou categoria" type="search" placeholder="Buscar molde ou categoria..." className="text-xs" value={search} onChange={e => setSearch(e.target.value)}
                onKeyDown={e => { if (e.key === "ArrowDown") { e.preventDefault(); dialog.current?.querySelector<HTMLButtonElement>("[data-molde]")?.focus(); } }}/>
              {!search && <Search aria-hidden size={13} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--text-muted)]"/>}
            </div>
        <button type="button" disabled={busy} aria-label="Fechar" onClick={onClose} className="col-start-2 row-start-1 rounded-lg p-2 sm:col-start-3 hover:bg-[var(--bg-raised)]"><X size={18}/></button>
      </div>
      <fieldset disabled={busy} className="min-h-0 min-w-0 overflow-y-auto">
        <div className="grid grid-cols-1 md:grid-cols-[220px_minmax(0,1fr)]">
          <div className="space-y-3 border-b border-[var(--border)] bg-[var(--bg-raised)]/40 p-4 md:border-r md:border-b-0">
            <nav aria-label="Categorias" className="flex flex-wrap gap-1 md:flex-col">
              {kinds.map(category => {
                const { icon: Icon, label } = categories[category];
                return <button type="button" key={category} aria-pressed={kind === category} className="world-choice" onClick={() => {
                  setSearch(""); choose(category, templatesFor(system, category).at(-1)!);
                }}><Icon size={16}/>{label}</button>;
              })}
            </nav>
          </div>
          <div className="min-w-0 space-y-4 p-4 sm:p-5">
            <div role="group" aria-label="Moldes" className="space-y-1"
              onKeyDown={e => {
                if (!["ArrowDown", "ArrowUp", "Enter"].includes(e.key)) return;
                const buttons = Array.from(e.currentTarget.querySelectorAll("button"));
                const index = buttons.indexOf(e.target as HTMLButtonElement);
                if (index < 0) return;
                e.preventDefault();
                const next = e.key === "Enter" ? index : (index + (e.key === "ArrowDown" ? 1 : buttons.length - 1)) % buttons.length;
                choose(results[next].category, results[next].template);
                if (e.key === "Enter") {
                  if (index === selectedIndex && name.trim()) void submit();
                  else nameInput.current?.focus();
                } else buttons[next].focus();
              }}>
              {results.map(({ category, template: t }, i) => <button type="button" data-molde key={category + t.title} aria-pressed={i === selectedIndex}
                className="world-choice w-full" onClick={() => choose(category, t)}>
                <t.icon size={17}/><span className="flex-1"><strong className="block">{t.title}</strong><small>{query ? categories[category].label + " · " : ""}{t.description}</small></span>
                {i === selectedIndex && <Check size={15}/>}
              </button>)}
              {!results.length && <p className="text-sm">Nenhum molde encontrado.</p>}
            </div>
            <div className="grid gap-3 border-t border-[var(--border)] pt-4 sm:grid-cols-2">
              <label>Nome *<input ref={nameInput} autoFocus required maxLength={120} value={name} onChange={e => setName(e.target.value)}/></label>
              <label>{{ npc: "Cargo", faction: "Tipo", location: "Distrito" }[kind]}<input maxLength={120} value={subtitle} onChange={e => setSubtitle(e.target.value)}/></label>
              <label>Visibilidade<select value={visibility} onChange={e => setVisibility(e.target.value as typeof visibility)}>
                <option value="hidden">Oculto</option>{kind === "npc" && <option value="partial">Parcial</option>}
                <option value="revealed">{kind === "npc" ? "Revelado" : "Visível"}</option>
              </select></label>
              <label>{{ npc: "Facção", location: "Local pai", faction: "Local da sede" }[kind]}<select value={link} onChange={e => setLink(e.target.value)}>
                <option value="">Sem vínculo</option>{links.map(l => <option key={l.id} value={l.id}>{l.name}</option>)}
              </select></label>
              <div className="sm:col-span-2"><ImageUpload label="Retrato ou imagem (opcional)" value={image} onChange={setImage} enableAssimilacaoLibrary={system === "assimilacao"}/></div>
            </div>
          </div>
        </div>
      </fieldset>
      {error && <p role="alert" className="px-5 py-2 text-sm">{error}</p>}
      <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--border)] px-4 py-3">
        <small className="mr-auto hidden sm:block">↑ ↓ Navegar · Enter criar</small>
        <button type="button" disabled={busy} onClick={onClose} className="min-h-[42px] rounded-xl border border-[var(--border)] px-3 text-sm">Cancelar</button>
        <button type="submit" disabled={busy || !name.trim() || selectedIndex < 0} className="btn-accent min-h-[42px] rounded-xl px-4 text-sm font-semibold">{busy ? "Criando…" : "Criar e abrir no Estúdio"}</button>
      </footer>
    </form>
  </dialog>;
}
