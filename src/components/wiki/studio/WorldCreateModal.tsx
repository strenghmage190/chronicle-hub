"use client";

import { ArrowLeft, ChevronRight, Search, X } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { OrdemElementSymbol, ORDEM_ELEMENT_TONES } from "@/components/rpg/OrdemElementSymbol";
import { WodSymbol } from "@/components/rpg/WodSymbol";
import { formatFirebaseError } from "@/lib/firebase/auth";
import type { CampaignSystem } from "@/lib/systems/types";
import { V5_CLANS } from "@/lib/v5/constants";
import { getClanSymbolSrc, getFactionSymbolSrc } from "@/lib/v5/wodAssets";
import { parseNpcRoll } from "@/lib/wiki/npcRoll";
import { categories, templatesFor, type FieldKey, type TemplateField, type WorldTemplate } from "./worldTemplates";
import type { Article, Kind, WorldData } from "./worldData";
import { relations } from "./WorldIndex";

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
const linkTargets = { factionId: "faction", leaderNpcId: "npc", controllerNpcId: "npc", headquartersLocationId: "location", parentLocationId: "location", locationId: "location" } as const;
const profiles = { generation: "Geração", element: "Afinidade ou elemento", vd: "VD ou NEX" } as const;
const paragraphs = new Set<FieldKey>(["appearance", "personality", "motivations", "publicBio", "rules", "atmosphere", "hooks", "philosophy", "description"]);
type Values = Partial<Record<FieldKey, string>>;

function initialValues(template: WorldTemplate, parent?: string): Values {
  return { ...Object.fromEntries(template.fields.map(f => [f.key, f.initial ?? ""])),
    relationship: template.relationship ?? "unknown", parentLocationId: parent ?? "" };
}

function articleFields(kind: Kind, template: WorldTemplate, values: Values, image: string | null, visibility: NonNullable<Article["visibilityState"]>): Partial<Article> {
  const fields: Partial<Article> = { tags: [...template.tags] };
  if (kind === "npc") Object.assign(fields, { avatarUrl: image, relationship: template.relationship ?? "unknown", visibilityState: visibility });
  else {
    fields.isVisible = visibility === "revealed";
    if (kind === "location") Object.assign(fields, { coverUrl: image, locationType: template.locationType ?? "landmark", parentLocationId: values.parentLocationId || null });
    else fields.crestUrl = image;
  }
  for (const { key } of template.fields) {
    const value = values[key]?.trim();
    if (!value) continue;
    if (key === "sect") fields.tags!.push(value);
    else if (key === "generation" || key === "element" || key === "vd") {
      fields.systemProfile = { ...fields.systemProfile, [profiles[key]]: value };
    } else if (key === "relationship") fields.relationship = value as Article["relationship"];
    else fields[key] = value;
  }
  return fields;
}

function TemplateInput({ field, value, onChange, world }: {
  field: TemplateField; value: string; onChange: (value: string) => void; world: WorldData;
}) {
  const { key, label } = field;
  const clan = label === "Clã";
  let options: { id: string; name: string }[] | undefined;
  if (key in linkTargets) options = world.articles[linkTargets[key as keyof typeof linkTargets]];
  if (key === "relationship") options = Object.entries(relations).map(([id, name]) => ({ id, name }));
  if (key === "element" || key === "sect") options = (field.options ?? Object.keys(ORDEM_ELEMENT_TONES)).map(id => ({ id, name: id }));
  const suggestions = clan ? V5_CLANS.map(c => c.name) : field.options;
  const listId = suggestions ? 'world-suggest-' + key : undefined;
  const symbol = clan ? <WodSymbol className="size-5" src={getClanSymbolSrc(value)}/> : key === "element" ? <OrdemElementSymbol element={value}/> : null;
  return <label className={paragraphs.has(key) ? "sm:col-span-2" : ""}>
    <span className="inline-flex min-h-5 items-center gap-2">{label}{symbol}</span>
    {options ? <select value={value} onChange={e => onChange(e.target.value)}>
      <option value="">Selecione…</option>{options.map(o => <option key={o.id} value={o.id}>{o.name}</option>)}
    </select> : paragraphs.has(key) ? <textarea rows={2} value={value} onChange={e => onChange(e.target.value)} maxLength={key === "rules" ? 3000 : 5000}/>
      : <><input list={listId} maxLength={key === "motto" ? 300 : 120} value={value} onChange={e => onChange(e.target.value)}/>
        {suggestions && <datalist id={listId}>{suggestions.map(v => <option value={v} key={v}/>)}</datalist>}</>}
  </label>;
}

export function WorldCreateModal({ system, initialKind, initialTemplate, parent, world, onClose, onCreate }: Props) {
  const draftKind = useRef(initialKind);
  const dialog = useRef<HTMLDialogElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const nameInput = useRef<HTMLInputElement>(null);
  const [kind, setKind] = useState(initialKind);
  const [template, setTemplate] = useState(initialTemplate);
  const [editing, setEditing] = useState(!!initialTemplate);
  const [search, setSearch] = useState("");
  const [name, setName] = useState("");
  const [values, setValues] = useState<Values>(() => initialTemplate ? initialValues(initialTemplate, parent) : {});
  const [image, setImage] = useState<string | null | undefined>();
  const [visibility, setVisibility] = useState<NonNullable<Article["visibilityState"]>>("hidden");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const query = normalize(search.trim());
  const results = (query ? kinds : [kind]).flatMap(category => templatesFor(system, category)
    .filter(t => normalize([categories[category].label, t.title, t.description, ...t.fields.map(f => f.label)].join(" ")).includes(query))
    .map(t => ({ category, template: t })));
  const suggestedCrest = kind === "faction" && system.startsWith("vtm") ? getFactionSymbolSrc(values.sect || name) : null;
  const picture = image === undefined ? suggestedCrest : image;

  useEffect(() => {
    const el = dialog.current!;
    el.showModal();
    return () => el.close();
  }, []);
  useEffect(() => { (editing ? nameInput : searchInput).current?.focus(); }, [editing]);

  function choose(category: Kind, next: WorldTemplate) {
    if (next !== template || category !== draftKind.current) {
      setValues(initialValues(next, category === "location" ? parent : undefined));
      setImage(undefined);
      setVisibility("hidden");
    }
    draftKind.current = category;
    setKind(category);
    setTemplate(next);
    setError("");
    setEditing(true);
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!editing || !template || !name.trim() || busy || dialog.current?.querySelector('[role="dialog"]')) return;
    const roll = values.quickStats?.trim();
    if (roll && !parseNpcRoll(roll, name, system)) {
      setError("Use uma parada com nome e dados, como “" + template.fields.find(f => f.key === "quickStats")?.initial + "”.");
      return;
    }
    setBusy(true);
    setError("");
    try { await onCreate(kind, name.trim(), articleFields(kind, template, values, picture, visibility)); }
    catch (err) { setError(formatFirebaseError(err)); setBusy(false); }
  }
  return <dialog ref={dialog} aria-labelledby="world-create-title" className="world-create rpg-panel m-auto w-[calc(100%-1rem)] max-w-3xl text-[var(--text-primary)] backdrop:bg-black/65 backdrop:backdrop-blur-xl"
    onCancel={e => { e.preventDefault(); if (!busy && !dialog.current?.querySelector('[role="dialog"]')) onClose(); }}
    onKeyDown={e => { if (e.key === "Escape" && dialog.current?.querySelector('[role="dialog"]')) e.preventDefault(); }}>
    <form className="flex max-h-[92dvh] flex-col" onSubmit={submit}>
      <header className="flex items-center justify-between border-b border-[var(--border)] px-5 py-3">
        <div>{editing && <button type="button" disabled={busy} onClick={() => setEditing(false)} className="mb-1 inline-flex items-center gap-1 py-1 text-sm"><ArrowLeft size={15}/>Trocar molde</button>}
          <h2 id="world-create-title" className="font-display text-2xl">{editing ? template?.title : "Escolher molde"}</h2></div>
        <button type="button" disabled={busy} aria-label="Fechar" onClick={onClose} className="rounded-lg p-2 hover:bg-[var(--bg-raised)]"><X size={18}/></button>
      </header>
      {editing && template ? <fieldset disabled={busy} className="grid min-h-0 gap-4 overflow-y-auto p-5 sm:grid-cols-2">
        <label className="sm:col-span-2">Nome *<input required maxLength={120} ref={nameInput} value={name} onChange={e => setName(e.target.value)}/></label>
        {template.fields.map(field => <TemplateInput key={field.key} field={field} value={values[field.key] ?? ""} world={world}
          onChange={v => setValues(old => ({ ...old, [field.key]: v }))}/>)}
        {kind === "location" && !template.fields.length && <TemplateInput field={{key:"parentLocationId", label:"Local pai"}} value={values.parentLocationId ?? ""} world={world} onChange={v => setValues(old => ({ ...old, parentLocationId: v }))}/>}
        <label>Visibilidade<select value={visibility} onChange={e => setVisibility(e.target.value as typeof visibility)}>
          <option value="hidden">Oculto</option>{kind === "npc" && <option value="partial">Parcial</option>}<option value="revealed">{kind === "npc" ? "Revelado" : "Visível"}</option>
        </select></label>
        <div className="sm:col-span-2"><ImageUpload label={{npc:"Retrato", location:"Capa do local", faction:"Brasão / Imagem"}[kind]} value={picture} onChange={setImage} showPreview={!!picture}
          enableAssimilacaoLibrary={system === "assimilacao"}/></div>
      </fieldset> : <div className="grid min-h-0 overflow-y-auto md:grid-cols-[230px_minmax(0,1fr)]">
        <div className="space-y-4 border-b border-[var(--border)] bg-[var(--bg-raised)]/40 p-4 md:border-r md:border-b-0">
          <div className="world-search relative"><Search size={14} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"/>
            <input type="search" ref={searchInput} aria-label="Buscar molde ou categoria" placeholder="Buscar molde..." value={search} onChange={e => setSearch(e.target.value)}
              onKeyDown={e => { if (e.key === "ArrowDown") { e.preventDefault(); dialog.current?.querySelector<HTMLButtonElement>("[data-molde]")?.focus(); } }}/></div>
          <nav aria-label="Categorias" className="flex flex-wrap gap-1 md:flex-col">{kinds.map(k => {
            const { label, icon: Icon } = categories[k];
            return <button type="button" key={k} className="world-choice" aria-pressed={!query && k === kind} onClick={() => { setSearch(""); setKind(k); }}>
              <Icon size={16}/>{label}<small className="ml-auto">{templatesFor(system,k).length}</small></button>;
          })}</nav>
        </div>
        <div className="divide-y divide-[var(--border)] p-3" aria-label="Moldes" role="group" onKeyDown={e => {
          if (!["ArrowDown","ArrowUp"].includes(e.key)) return;
          const items = Array.from(e.currentTarget.querySelectorAll("button"));
          if (!items.length) return;
          e.preventDefault();
          const index = items.indexOf(e.target as HTMLButtonElement);
          items[(index + items.length + (e.key === "ArrowDown" ? 1 : -1)) % items.length].focus();
        }}>
          {results.map(({category, template:t}) => <button key={category + t.title} type="button" data-molde className="world-choice w-full py-3" onClick={() => choose(category,t)}>
            <t.icon size={20}/><span className="min-w-0 flex-1"><strong>{t.title}</strong><small>{query ? categories[category].label + " · " : ""}{t.description}</small>
              <span className="mt-2 flex flex-wrap gap-1">{(t.fields.length ? t.fields.filter(f => !["district","parentLocationId","factionId"].includes(f.key)).map(f => f.label) : ["Nome", "Visibilidade"]).map(chip =>
                <span key={chip} className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[11px]">{chip}</span>)}</span></span><ChevronRight size={15}/></button>)}
          {!results.length && <p className="p-3 text-sm">Nenhum molde encontrado.</p>}
        </div>
      </div>}
      {error && <p role="alert" className="px-5 py-2 text-sm">{error}</p>}
      <footer className="flex flex-wrap items-center justify-end gap-2 border-t border-[var(--border)] px-4 py-3">
        {!editing && <small className="mr-auto hidden sm:block">↑ ↓ Navegar · Enter escolher</small>}
        <button type="button" disabled={busy} onClick={onClose} className="min-h-[42px] rounded-xl border border-[var(--border)] px-3 text-sm">Cancelar</button>
        {editing && <button type="submit" disabled={busy || !name.trim()} className="btn-accent min-h-[42px] rounded-xl px-4 text-sm font-semibold">{busy ? "Criando…" : "Criar e abrir no Estúdio"}</button>}
      </footer>
    </form>
  </dialog>;
}
