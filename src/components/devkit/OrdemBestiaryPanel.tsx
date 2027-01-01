import { useMemo, useState } from "react";
import { useOfficialCatalog } from "@/lib/compendium/officialCatalogAsync";
import { safeUuid } from "@/lib/utils";
import { bestiary, imageFor } from "./ordemBestiary";
import type { Fighter } from "./ordemEncounter";
import { normalizeSkill } from "./ordemRoll";
import { ShieldSeal } from "./OrdemShieldSeal";

function Creature({ row, edit }: { row: ReturnType<typeof bestiary>[number]; edit: (r: Fighter) => void }) {
  const [portrait, select] = useState(row.images[0]);
  return <details>
    <summary>
      {portrait ? <img loading="lazy" alt="" width={52} height={52} src={imageFor(portrait)} /> : <ShieldSeal name="ameaca" />}
      <span><strong>{row.name}</strong><small>{row.header}</small></span>
    </summary>
    {portrait && <img className="ob-portrait" loading="lazy" alt={row.name} src={imageFor(portrait)} />}
    {row.images.length > 1 && <div className="ob-gallery" role="group" aria-label="Arte ou token">
      {row.images.map((path, i) => <button type="button" key={path} aria-label={"Imagem " + (i+1)}
        aria-pressed={portrait === path} onClick={() => select(path)}>
        <img loading="lazy" alt="" width={44} height={44} src={imageFor(path)} />
      </button>)}
    </div>}
    <small>{row.source}</small>
    <p>{row.text}</p>
    <button type="button" className="ol-primary" onClick={() => edit(row.create(safeUuid(), portrait))}>Preparar para combate</button>
  </details>;
}

export function OrdemBestiaryPanel({ edit, expanded=false }: { expanded?:boolean; edit: (r: Fighter) => void }) {
  const [open, toggle] = useState(expanded);
  const [book, choose] = useState("Livros de Ordem 1");
  const [query, search] = useState("");
  const [element, filter] = useState("");
  const catalog = useOfficialCatalog("ordem_paranormal", open);
  const rows = useMemo(() => bestiary(catalog.items), [catalog.items]);
  const matches = rows.filter(r => (!book || (book==="Livros de Ordem 1" ? r.official : book===r.book)) && (!element || element === r.element) &&
    normalizeSkill([r.name, r.header, r.source, r.text].join(" ")).includes(normalizeSkill(query)));
  return <details className="oiq-bestiary" open={open} onToggle={e => toggle(e.currentTarget.open)}>
    <summary>Bestiário do compêndio</summary>
    {catalog.failed ? <button type="button" onClick={catalog.retry}>Falha ao carregar · Tentar novamente</button> :
      catalog.loading ? <p role="status">Abrindo bestiário…</p> : open && <>
        <div className="ob-filters"><input type="search" aria-label="Buscar ameaça" placeholder="Nome, VD, livro ou descrição" value={query} onChange={e => search(e.target.value)} />
        <select aria-label="Filtrar por livro" value={book} onChange={e=>choose(e.target.value)}>
          <option>Livros de Ordem 1</option>
          <option value="">Todas as fontes</option>
          {[...new Set(rows.map(r=>r.book))].sort().map(b=><option key={b}>{b}</option>)}
        </select>
        <select aria-label="Filtrar por elemento" value={element} onChange={e => filter(e.target.value)}>
          <option value="">Todos os elementos</option>
          {[...new Set(rows.map(r => r.element).filter(Boolean))].sort().map(e => <option key={e}>{e}</option>)}
        </select>
        </div><small role="status">{matches.length} de {rows.length} ameaças</small>
        <small>Confira os valores iniciais de atributos e iniciativa e complete as ações na ficha antes de incluir.</small>
        <div className="ob-index">{matches.map(row => <Creature key={row.book+row.name} row={row} edit={edit} />)}</div>
        {!matches.length && <button type="button" onClick={()=>{choose("");filter("");search("");}}>Limpar filtros</button>}
      </>}
  </details>;
}
