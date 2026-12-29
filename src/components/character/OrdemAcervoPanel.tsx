import { safeUuid } from "@/lib/utils";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Check, ChevronDown, Plus, Search, X } from "lucide-react";
import { CompendiumMechanics, renderCompendiumRuleText } from "@/components/compendium/CompendiumMechanics";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import { useOfficialCatalog } from "@/lib/compendium/officialCatalogAsync";
import type { CompendiumItem } from "@/lib/compendium/schema";
import { subscribeHomebrewItems } from "@/lib/firebase/homebrew";
import { ORDEM_ELEMENTS } from "@/lib/systems/ordem";
import { normalizeSkill, type Edition } from "../devkit/ordemRoll";
import { OrdemPath } from "../devkit/OrdemPowerDetails";
import { OrdemSigil } from "../devkit/OrdemSigil";
import { catalog } from "../devkit/ordemInventory";
import { grimoire } from "../devkit/ordemCasting";
import { recordAllowed, gearKey, pathReference, fromCatalog, sectionOf, simpleDamage, type RecordEntry, type Section } from "./ordemAcervo";
import { GrimoireIcon, InventoryIcon, PowersIcon } from "./ordemNavIcons";
import { OrdemRitualDescription } from "./OrdemRitualDescription";
import { ordemEditions } from "./ordemDossierData";

type Props = {
  pathChoices?: Record<string, Record<string, string>>;
  saveChoice?: (path: string, stage: string, value: string) => void;
  nex?: number; section: Section; campaignId: string; edition: Edition; canEdit: boolean; children: ReactNode;
  balance: string; owned: string[]; add: (entry: RecordEntry) => void; remaining: number | null; unit: string;
};
const kinds = {
  grimoire: ["Ritual"],
  powers: ["Poder paranormal", "Habilidade de trilha", "Poder de classe", "Poder de origem", "Poder geral", "Habilidade"],
  inventory: ["Equipamento", "Arma", "Proteção", "Item amaldiçoado", "Suprimento"],
};
const tabs = {
  grimoire: { title: "Grimório", own: "Meus rituais", icon: GrimoireIcon },
  powers: { title: "Poderes", own: "Meus poderes", icon: PowersIcon },
  inventory: { title: "Inventário", own: "Meus itens", icon: InventoryIcon },
};
const labels = { grimoire: "Adicionar ao grimório", powers: "Adicionar aos poderes", inventory: "Adicionar à mochila" };

function nativeEntries(edition: Edition, section: Section, unit: string): RecordEntry[] {
  const book = edition === "legado" ? "Renascimento" : ordemEditions[edition];
  if (section === "inventory") return catalog[edition].map(item => ({
    id: "native:" + item.name, section, name: item.name, kind: item.kind, text: item.description, book, spaces: item.extra ? 0 : 1,
  }));
  return grimoire[edition].filter(a => !(edition==="vigilia"&&(a.kind==="Pavor"||a.kind==="Relação")) && (a.kind === "Ritual") === (section === "grimoire")).map(a => ({
    id: "native:" + a.name, section, name: a.name, kind: a.kind === "Poder" ? "Poder paranormal" : a.kind,
    text: [a.detail, ...a.forms.map(form => `${form.label} · ${form.cost} ${unit}:\n${form.text}`)].join("\n\n"),
    book, glyph: a.glyph, circle: a.circle, cost: a.forms[0].cost,
    element: ORDEM_ELEMENTS.find(el => a.detail.startsWith(el)),
  }));
}

export function OrdemAcervo(props: Props) {
  const { section, canEdit, children, owned, add, remaining } = props;
  const { title, own, icon: Icon } = tabs[section];
  const sources = [["own", own], ["official", "Compêndio"], ["homebrew", "Homebrew"]] as const;
  const [tab, setTab] = useState<typeof sources[number][0] | "create">("own");
  const names = new Set(owned.map(normalizeSkill));
  function blocked(e: RecordEntry) {
    if (names.has(normalizeSkill(e.name))) return "Já registrado";
    if (section === "inventory" && remaining !== null && (e.spaces ?? 1) > remaining) return "Sem espaço";
    return "";
  }
  function save(e: RecordEntry) {
    if (!canEdit || blocked(e) || !e.name.trim()) return;
    add(e);
    setTab("own");
  }
  const creating = tab === "create";
  const gammaBook = props.edition === "vigilia" && section === "grimoire";
  const emptyBook = props.edition === "vigilia" && section !== "inventory" && !owned.length;
  return <section className="ol-sheet oa-container" aria-label={title}>
    <header className="oa-heading">
      <Icon size={20} aria-hidden /><h2>{title}</h2><b>{gammaBook && "Saldo: "}{props.balance}</b>
      {canEdit && <button type="button" aria-label={creating ? "Cancelar criação" : "Criar"}
        title={creating ? "Cancelar criação" : "Criar nesta ficha"} aria-expanded={creating}
        onClick={() => setTab(creating ? "own" : "create")}>
        {creating ? <X size={19} /> : <Plus size={20} />}
      </button>}
    </header>
    <nav className="oa-sources" aria-label="Fontes da ficha">
      {sources.map(([id, label]) => <button type="button" key={id}
        aria-pressed={tab === id} onClick={() => setTab(id)}>{label}</button>)}
    </nav>
    {gammaBook && tab === "own" && <p className="gx-ritual-note"><strong>Conjuração</strong> Bruxaria</p>}
    {tab === "own" && emptyBook && <div className="gx-book-actions">
      <p>{gammaBook ? "Nenhum ritual registrado." : "Nenhum poder registrado."}</p>
      <button onClick={() => setTab("official")}>Abrir Compêndio</button>
      {canEdit && <button onClick={() => setTab("create")}>+ Criar {gammaBook ? "ritual" : "poder"}</button>}
    </div>}
    {tab === "own" && !emptyBook && children}
    {tab !== "own" && <section className="oa-collection">
      {tab === "create" ? canEdit && <CreateEntry {...props} blocked={blocked} save={save} /> :
        <Browse key={tab} {...props} homebrew={tab === "homebrew"} blocked={blocked} save={save} />}
    </section>}
  </section>;
}

type Actions = { blocked: (e: RecordEntry) => string; save: (e: RecordEntry) => void };

function Browse({ pathChoices, saveChoice, nex, campaignId, section, edition, canEdit, homebrew, blocked, save, unit }: Props & Actions & {homebrew: boolean}) {
  const official = useOfficialCatalog("ordem_paranormal", !homebrew);
  const [local, setLocal] = useState<CompendiumItem[]>();
  const [error, setError] = useState("");
  const [attempt, retry] = useState(0);
  useEffect(() => {
    if (!homebrew) return;
    let active = true;
    const stop = subscribeHomebrewItems(campaignId, rows => {
      if (active) { setLocal(rows); setError(""); }
    }, message => { if (active) setError(message); }, false);
    return () => { active = false; stop(); };
  }, [campaignId, homebrew, attempt]);
  const [q, search] = useState("");
  const [kind, selectKind] = useState("");
  const [element, selectElement] = useState("");
  const [circle, selectCircle] = useState("");
  const [book, selectBook] = useState("");
  const [branch, selectBranch] = useState("");
  const [limit, more] = useState(32);
  const rows = homebrew ? local : official.items;
  const catalogItems = useMemo(() => new Map(
    (rows ?? []).filter(item => sectionOf(item) === section).map(item => [`${item.origem}:${item.id}`, item]),
  ), [rows, section]);
  const entries = useMemo(() => {
    let entries = Array.from(catalogItems.values(), fromCatalog);
    if (section === "powers") {
      for (const row of rows ?? []) {
        const trail = pathReference(row);
        if (trail) entries.push(trail);
      }
    }
    if (!homebrew) entries = entries.filter(entry => recordAllowed(edition, entry));
    const priority = edition === "legado" ? "Renascimento" : "Livro de Regras";
    entries.sort((a,b) => Number(b.book === priority) - Number(a.book === priority) || a.name.localeCompare(b.name, "pt-BR"));
    if (homebrew) return entries;
    const native = nativeEntries(edition, section, unit);
    return [...native, ...entries.filter(e => !native.some(n => n.name === e.name && n.book === e.book))];
  }, [edition, section, catalogItems, homebrew, unit, rows]);
  const options = (key: "kind" | "element" | "book" | "branch") => {
    const source = key === "branch" ? entries.filter(e => e.kind === kind && (!book || book === e.book)) : entries;
    return [...new Set(source.map(e => e[key]).filter(Boolean))].sort().map(v => <option key={v}>{v}</option>);
  };
  const byBranch = section === "powers" && /trilha|origem/i.test(kind);
  const query = normalizeSkill(q);
  const matches = entries.filter(e => (!kind || e.kind === kind) && (!element || e.element === element) &&
    (!book || e.book === book) && (!branch || e.branch === branch) && (!circle || e.circle === Number(circle)) &&
    (!query || normalizeSkill([e.name, e.kind, e.branch, e.element, e.text, e.book].join(" ")).includes(query)));
  if (error || official.failed) return <p role="alert">{error || "Falha ao abrir o Compêndio."}
    <button type="button" onClick={() => { setError(""); setLocal(undefined); retry(n => n+1); official.retry(); }}>Tentar novamente</button></p>;
  if (homebrew ? !local : official.loading) return <p role="status">Abrindo acervo…</p>;
  if (!entries.length) return <p>Nenhum registro publicado pela campanha nesta seção.</p>;
  return <>
    <label className="oa-query"><Search size={17} /><input type="search" value={q} placeholder="Buscar por nome ou descrição"
      aria-label="Buscar no acervo" onChange={e => { search(e.target.value); more(32); }} /></label>
    <div className="oa-filters">
      {section !== "grimoire" && <select aria-label="Tipo" value={kind} onChange={e => { selectKind(e.target.value); selectBranch(""); selectElement(""); }}><option value="">Todos os tipos</option>{options("kind")}</select>}
      {byBranch ? <select aria-label="Trilha ou origem" value={branch} onChange={e => selectBranch(e.target.value)}>
        <option value="">{kind === "Trilha" ? "Todas as classes" : /trilha/i.test(kind) ? "Todas as trilhas" : "Todas as origens"}</option>{options("branch")}</select> :
      section !== "inventory" && <select aria-label="Elemento" value={element} onChange={e => selectElement(e.target.value)}><option value="">Elementos</option>{options("element")}</select>}
      {section === "grimoire" && <select aria-label="Círculo" value={circle} onChange={e => selectCircle(e.target.value)}><option value="">Círculos</option>
        {[1,2,3,4].map(n => <option value={n} key={n}>{n}º círculo</option>)}</select>}
      {!homebrew && <select aria-label="Livro de origem" value={book} onChange={e => { selectBook(e.target.value); selectBranch(""); }}><option value="">Todos os livros</option>{options("book")}</select>}
    </div>
    <div className="oa-count"><span role="status">{matches.length} {matches.length === 1 ? "registro" : "registros"}</span>
      {(q || kind || book || circle || element) && <button type="button" onClick={() => {
        search(""); selectKind(""); selectBranch(""); selectBook(""); selectCircle(""); selectElement(""); more(32);
      }}>Limpar filtros</button>}</div>
    {matches.slice(0, limit).map(e => {
      const item = catalogItems.get(e.id);
      return (
        <details key={e.id}>
          <summary><OrdemSigil kind={e.kind} name={e.name} glyph={e.glyph} element={e.element} /><span><small>{[e.kind, e.branch, e.element, e.circle && e.circle + "º círculo", e.book].filter(Boolean).join(" · ")}</small>
            {e.name}</span>{blocked(e) === "Já registrado" ? <Check aria-label="Já registrado" size={18} /> : <ChevronDown size={18} />}</summary>
          {e.kind === "Trilha" ? <OrdemPath text={e.text} nex={nex}
            choices={pathChoices?.[gearKey(e.id)]}
            saveChoice={canEdit && saveChoice ? (stage, value) => saveChoice(gearKey(e.id), stage, value) : undefined} /> : item && section !== "inventory" ? (
            <div className="space-y-2 py-2">
              <CompendiumMechanics item={item} />
              {section === "grimoire" ? <OrdemRitualDescription text={item.descricao || "Sem descrição."} />
                : <MarkdownContent content={item.descricao || "Sem descrição."} renderText={renderCompendiumRuleText} />}
            </div>
          ) : section === "grimoire" ? <OrdemRitualDescription text={e.text || "Sem descrição."} />
            : <p>{renderCompendiumRuleText(e.text || "Sem descrição.")}</p>}
          {e.kind === "Arma" && !e.id.startsWith("native:") && (!e.weapon || edition === "vigilia") &&
            <small>Equipamento de consulta · Ataque e dano manuais.</small>}
          {e.kind === "Trilha" && entries.some(other => other.kind === "Habilidade de trilha" && other.branch === e.name && other.book === e.book) &&
            <button type="button" onClick={() => {
              search(""); selectKind("Habilidade de trilha"); selectBranch(e.name); selectBook(e.book); selectElement(""); more(32);
            }}>Ver habilidades da trilha</button>}
          {e.kind !== "Trilha" && canEdit && <button type="button" disabled={!!blocked(e)} onClick={() => save(e)}>
            {blocked(e) || labels[section]}{e.cost != null && e.id.startsWith("native:") && e.cost > 0 && " · " + e.cost + " " + unit}
          </button>}
        </details>
      );
    })}
    {matches.length > limit && <button type="button" onClick={() => more(limit + 32)}>Mostrar mais</button>}
  </>;
}

function CreateEntry({ section, edition, unit, save, blocked }: Props & Actions) {
  const [name, setName] = useState("");
  const [kind, setKind] = useState(kinds[section][0]);
  const [text, setText] = useState("");
  const [element, setElement] = useState("");
  const [circle, setCircle] = useState("");
  const [number, setNumber] = useState("");
  const [skill, setSkill] = useState("Pontaria");
  const [formula, setFormula] = useState("");
  const weapon = kind === "Arma" && edition !== "vigilia";
  const damage = weapon && simpleDamage(formula);
  const gear = section === "inventory";
  const entry = { id: "", section, name: name.trim(), kind, text: text.trim(), book: "Manual",
    ...(element && {element}), ...(circle && {circle: Number(circle)}),
    ...(number && (gear ? {spaces: Number(number)} : {cost: Number(number)})) };
  return <form className="oa-create" onSubmit={event => { event.preventDefault();
    const branch = String(new FormData(event.currentTarget).get("branch") ?? "").trim();
    if (weapon && formula && !damage) return;
    save({...entry, ...(branch && {branch}), id: "manual:" + safeUuid(),
      ...(damage && {weapon: {name: entry.name, ...damage,
        skill: skill === "Luta" ? "Luta" : "Pontaria", icon: skill === "Luta" ? "Espada" : "Pistola",
        detail: "Manual", threat: 20, multiplier: 2, addStrength: skill === "Luta"}})}); }}>
    <strong>Criar nesta ficha</strong>
    <label>Nome<input required value={name} maxLength={100} onChange={e => setName(e.target.value)} /></label>
    {section !== "grimoire" && <label>Tipo<select aria-label="Tipo" value={kind} onChange={e => setKind(e.target.value)}>{kinds[section].map(v => <option key={v}>{v}</option>)}</select></label>}
    {weapon && <>
      <label>Perícia<select value={skill} onChange={e => setSkill(e.target.value)}><option>Pontaria</option><option>Luta</option></select></label>
      <label>Dano<input value={formula} placeholder="Ex. 2d6" maxLength={6} onChange={e => setFormula(e.target.value)} /></label>
      <small>{!formula ? "Sem dano, a arma fica para consulta." : damage ? "Crítico 20 ×2" + (skill === "Luta" ? " · Soma Força" : "") : "Use de 1 a 50 dados com 2 a 100 faces."}</small>
    </>}
    {!gear && <label>Elemento<select aria-label="Elemento" value={element} onChange={e => setElement(e.target.value)}><option value="">Sem elemento</option>
      {ORDEM_ELEMENTS.filter(el => el !== "Nenhum").map(el => <option key={el}>{el}</option>)}</select></label>}
    {section === "powers" && /trilha|origem|classe/.test(kind) &&
      <label>Trilha, origem ou classe<input name="branch" maxLength={100} /></label>}
    {section === "grimoire" && <label>Círculo<select aria-label="Círculo" value={circle} onChange={e => setCircle(e.target.value)}><option value="">Sem círculo</option>
      {[1,2,3,4].map(n => <option key={n}>{n}</option>)}</select></label>}
    <label>{gear ? "Espaços" : "Custo em " + unit}<input type="number" min={0} max={999} value={number}
      placeholder={gear ? "1" : "Somente consulta"} onChange={e => setNumber(e.target.value)} /></label>
    <label>Descrição<textarea rows={4} maxLength={6000} value={text} onChange={e => setText(e.target.value)} /></label>
    <button className="ol-primary" disabled={!entry.name || !!blocked(entry) || (weapon && !!formula && !damage)}>{blocked(entry) || labels[section]}</button>
  </form>;
}
