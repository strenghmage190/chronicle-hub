import { safeUuid } from "@/lib/utils";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { BookOpen, Check, ChevronDown, Feather, Library, Plus, Search } from "lucide-react";
import { useOfficialCatalog } from "@/lib/compendium/officialCatalogAsync";
import type { CompendiumItem } from "@/lib/compendium/schema";
import { subscribeHomebrewItems } from "@/lib/firebase/homebrew";
import { ORDEM_ELEMENTS } from "@/lib/systems/ordem";
import { normalizeSkill, type Edition } from "../devkit/ordemRoll";
import { catalog } from "../devkit/ordemInventory";
import { grimoire } from "../devkit/ordemCasting";
import { fromCatalog, sectionOf, type RecordEntry, type Section } from "./ordemAcervo";
import { ordemEditions } from "./ordemDossierData";

type Props = {
  section: Section; campaignId: string; edition: Edition; canEdit: boolean; children: ReactNode;
  owned: string[]; add: (entry: RecordEntry) => void; remaining: number | null; unit: string;
};
const kinds = {
  grimoire: ["Ritual"],
  powers: ["Poder paranormal", "Habilidade de trilha", "Poder de classe", "Poder de origem", "Poder geral", "Habilidade"],
  inventory: ["Equipamento", "Arma", "Proteção", "Item amaldiçoado", "Suprimento"],
};
const tabs = [
  ["own", "Meus registros", BookOpen], ["official", "Compêndio", Library],
  ["homebrew", "Homebrew", Feather], ["create", "Criar", Plus],
] as const;
const labels = { grimoire: "Adicionar ao grimório", powers: "Adicionar aos poderes", inventory: "Adicionar à mochila" };

function nativeEntries(edition: Edition, section: Section): RecordEntry[] {
  const book = edition === "legado" ? "Renascimento" : ordemEditions[edition];
  if (section === "inventory") return catalog[edition].map(item => ({
    id: "native:" + item.name, section, name: item.name, kind: item.kind, text: item.description, book, spaces: item.extra ? 0 : 1,
  }));
  return grimoire[edition].filter(a => (a.kind === "Ritual") === (section === "grimoire")).map(a => ({
    id: "native:" + a.name, section, name: a.name, kind: a.kind === "Poder" ? "Poder paranormal" : a.kind,
    text: a.detail + "\n" + a.forms[0].text, book, circle: a.circle, cost: a.forms[0].cost,
    element: ORDEM_ELEMENTS.find(el => a.detail.startsWith(el)),
  }));
}

export function OrdemAcervo(props: Props) {
  const { section, canEdit, children, owned, add, remaining } = props;
  const [tab, setTab] = useState<typeof tabs[number][0]>("own");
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
  return <>
    <nav className="oa-sources" aria-label="Fontes da ficha">
      {tabs.map(([id, label, Icon]) => (canEdit || id !== "create") && <button type="button" key={id}
        aria-pressed={tab === id} onClick={() => setTab(id)}>
        <Icon aria-hidden size={16} />{id === "own" && section === "inventory" ? "Meus itens" : label}
      </button>)}
    </nav>
    <div hidden={tab !== "own"}>{children}</div>
    {tab !== "own" && <section className="ol-sheet oa-collection">
      {tab === "create" ? canEdit && <CreateEntry {...props} blocked={blocked} save={save} /> :
        <Browse key={tab} {...props} homebrew={tab === "homebrew"} blocked={blocked} save={save} />}
    </section>}
  </>;
}

type Actions = { blocked: (e: RecordEntry) => string; save: (e: RecordEntry) => void };

function Browse({ campaignId, section, edition, canEdit, homebrew, blocked, save, unit }: Props & Actions & {homebrew: boolean}) {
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
  const [book, selectBook] = useState(!homebrew && edition === "legado" ? "Renascimento" : !homebrew && edition === "vigilia" ? ordemEditions.vigilia : "");
  const [limit, more] = useState(32);
  const rows = homebrew ? local : official.items;
  const entries = useMemo(() => {
    const entries = (rows ?? []).filter(item => sectionOf(item) === section).map(fromCatalog);
    const priority = edition === "legado" ? "Renascimento" : "Livro de Regras";
    entries.sort((a,b) => Number(b.book === priority) - Number(a.book === priority) || a.name.localeCompare(b.name, "pt-BR"));
    if (homebrew) return entries;
    const native = nativeEntries(edition, section);
    return [...native, ...entries.filter(e => !native.some(n => n.name === e.name && n.book === e.book))];
  }, [edition, section, rows, homebrew]);
  const options = (key: "kind" | "element" | "book") =>
    [...new Set(entries.map(e => e[key]).filter(Boolean))].sort().map(v => <option key={v}>{v}</option>);
  const query = normalizeSkill(q);
  const matches = entries.filter(e => (!kind || e.kind === kind) && (!element || e.element === element) &&
    (!book || e.book === book) && (!circle || e.circle === Number(circle)) &&
    (!query || normalizeSkill([e.name, e.kind, e.element, e.text, e.book].join(" ")).includes(query)));
  if (error || official.failed) return <p role="alert">{error || "Falha ao abrir o Compêndio."}
    <button type="button" onClick={() => { setError(""); setLocal(undefined); retry(n => n+1); official.retry(); }}>Tentar novamente</button></p>;
  if (homebrew ? !local : official.loading) return <p role="status">Abrindo acervo…</p>;
  if (!entries.length) return <p>Nenhum registro publicado pela campanha nesta seção.</p>;
  return <>
    <label className="oa-query"><Search size={17} /><input type="search" value={q} placeholder="Buscar por nome ou descrição"
      aria-label="Buscar no acervo" onChange={e => { search(e.target.value); more(32); }} /></label>
    <div className="oa-filters">
      {section !== "grimoire" && <select aria-label="Tipo" value={kind} onChange={e => selectKind(e.target.value)}><option value="">Todos os tipos</option>{options("kind")}</select>}
      {section !== "inventory" && <select aria-label="Elemento" value={element} onChange={e => selectElement(e.target.value)}><option value="">Elementos</option>{options("element")}</select>}
      {section === "grimoire" && <select aria-label="Círculo" value={circle} onChange={e => selectCircle(e.target.value)}><option value="">Círculos</option>
        {[1,2,3,4].map(n => <option value={n} key={n}>{n}º círculo</option>)}</select>}
      {!homebrew && <select aria-label="Livro de origem" value={book} onChange={e => selectBook(e.target.value)}><option value="">Todos os livros</option>{options("book")}</select>}
    </div>
    <div className="oa-count"><span role="status">{matches.length} {matches.length === 1 ? "registro" : "registros"}</span>
      {(q || kind || book || circle || element) && <button type="button" onClick={() => {
        search(""); selectKind(""); selectBook(""); selectCircle(""); selectElement(""); more(32);
      }}>Limpar filtros</button>}</div>
    {matches.slice(0, limit).map(e => <details key={e.id}>
      <summary><span><small>{[e.kind, e.element, e.circle && e.circle + "º círculo", e.book].filter(Boolean).join(" · ")}</small>
        {e.name}</span>{blocked(e) === "Já registrado" ? <Check aria-label="Já registrado" size={18} /> : <ChevronDown size={18} />}</summary>
      <p>{e.text || "Sem descrição."}</p>
      {canEdit && <button type="button" disabled={!!blocked(e)} onClick={() => save(e)}>
        {blocked(e) || labels[section]}{e.cost != null && e.id.startsWith("native:") && e.cost > 0 && " · " + e.cost + " " + unit}
      </button>}
    </details>)}
    {matches.length > limit && <button type="button" onClick={() => more(limit + 32)}>Mostrar mais</button>}
  </>;
}

function CreateEntry({ section, unit, save, blocked }: Props & Actions) {
  const [name, setName] = useState("");
  const [kind, setKind] = useState(kinds[section][0]);
  const [text, setText] = useState("");
  const [element, setElement] = useState("");
  const [circle, setCircle] = useState("");
  const [number, setNumber] = useState("");
  const gear = section === "inventory";
  const entry = { id: "", section, name: name.trim(), kind, text: text.trim(), book: "Manual",
    ...(element && {element}), ...(circle && {circle: Number(circle)}),
    ...(number && (gear ? {spaces: Number(number)} : {cost: Number(number)})) };
  return <form className="oa-create" onSubmit={event => { event.preventDefault(); save({...entry, id: "manual:" + safeUuid()}); }}>
    <strong>Criar nesta ficha</strong>
    <label>Nome<input required value={name} maxLength={100} onChange={e => setName(e.target.value)} /></label>
    {section !== "grimoire" && <label>Tipo<select aria-label="Tipo" value={kind} onChange={e => setKind(e.target.value)}>{kinds[section].map(v => <option key={v}>{v}</option>)}</select></label>}
    {!gear && <label>Elemento<select aria-label="Elemento" value={element} onChange={e => setElement(e.target.value)}><option value="">Sem elemento</option>
      {ORDEM_ELEMENTS.filter(el => el !== "Nenhum").map(el => <option key={el}>{el}</option>)}</select></label>}
    {section === "grimoire" && <label>Círculo<select aria-label="Círculo" value={circle} onChange={e => setCircle(e.target.value)}><option value="">Sem círculo</option>
      {[1,2,3,4].map(n => <option key={n}>{n}</option>)}</select></label>}
    <label>{gear ? "Espaços" : "Custo em " + unit}<input type="number" min={0} max={999} value={number}
      placeholder={gear ? "1" : "Somente consulta"} onChange={e => setNumber(e.target.value)} /></label>
    <label>Descrição<textarea rows={4} maxLength={6000} value={text} onChange={e => setText(e.target.value)} /></label>
    <button className="ol-primary" disabled={!entry.name || !!blocked(entry)}>{blocked(entry) || labels[section]}</button>
  </form>;
}
