"use client";

import { useMemo, useState } from "react";
import { Check, ChevronDown, Plus } from "lucide-react";
import { MarkdownContent } from "@/components/ui/MarkdownContent";
import type { SheetPower } from "@/lib/compendium/vampireSheetCatalog";
import type { PowerFamily } from "@/lib/compendium/vampirePowerCategory";
import { V5_DISCIPLINES } from "@/lib/v5/constants";
import type { CompendiumPowerSelection } from "./CompendiumDrawer";
import styles from "./VampirePowersIndex.module.css";

type FamilyFilter = "Todas" | PowerFamily;
interface Props {
  system: "vtm_v5" | "vtm_v20";
  powers: SheetPower[];
  disciplineMeta?: Record<string, string>;
  search: string;
  clearSearch: () => void;
  initialDiscipline?: string;
  maxDisciplineLevel?: number;
  owned: Set<string>;
  canEdit: boolean;
  onAddPower?: (power: CompendiumPowerSelection) => void;
}

const families: FamilyFilter[] = ["Todas", "Disciplinas", "Rituais", "Cerimônias", "Alquimia"];
const normalize = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

export function VampirePowersIndex({
  system, powers, disciplineMeta, search, clearSearch, initialDiscipline, maxDisciplineLevel, owned, canEdit, onAddPower,
}: Props) {
  const [family, setFamily] = useState<FamilyFilter>("Todas");
  const [discipline, setDiscipline] = useState(initialDiscipline || "");
  const [level, setLevel] = useState<number | null>(null);
  const [respectLimit, setRespectLimit] = useState(true);
  const q = normalize(search);
  const withinInitialDiscipline = !!initialDiscipline && normalize(discipline) === normalize(initialDiscipline);
  const disciplines = useMemo(() => system === "vtm_v5"
    ? V5_DISCIPLINES.filter(d => d !== "Alquimia Sangue-Ralo")
    : [...new Set(powers.filter(p => p.family === "Disciplinas").map(p => p.discipline))].sort((a,b) => a.localeCompare(b, "pt-BR")), [powers, system]);
  const levels = useMemo(() => [...new Set([1, 2, 3, 4, 5, ...powers.flatMap(p => p.level === null ? [] : [p.level])])].sort((a,b) => a-b), [powers]);
  const sections = useMemo(() => {
    const groups = new Map<string, SheetPower[]>();
    for (const p of powers) {
      if (family !== "Todas" && family !== p.family) continue;
      if (discipline && normalize(p.discipline) !== normalize(discipline)) continue;
      if (level !== null && p.level !== level) continue;
      if (withinInitialDiscipline && respectLimit && maxDisciplineLevel && p.level !== null && p.level > maxDisciplineLevel) continue;
      if (q && !normalize([p.name, p.titleEn, p.family, p.discipline, p.section, p.sectionEn, p.qualifier, p.summary, p.amalgam, p.source].join(" ")).includes(q)) continue;
      const key = JSON.stringify([p.family, p.section]);
      const items = groups.get(key);
      if (items) items.push(p);
      else groups.set(key, [p]);
    }
    return [...groups.values()].sort((a,b) => families.indexOf(a[0].family) - families.indexOf(b[0].family)
      || a[0].section.localeCompare(b[0].section, "pt-BR"));
  }, [powers, family, discipline, level, withinInitialDiscipline, respectLimit, maxDisciplineLevel, q]);

  const count = sections.reduce((n, items) => n + items.length, 0);

  function selectFamily(value: FamilyFilter) {
    setFamily(value);
    setDiscipline("");
    setLevel(null);
  }

  return <div className={styles.index} data-system={system}>
    <div className={styles.families} role="group" aria-label="Família de poderes">
      {families.filter(f => system === "vtm_v5" || f === "Todas" || f === "Disciplinas" || powers.some(p => p.family === f)).map(f =>
        <button type="button" key={f} aria-pressed={family === f} onClick={() => selectFamily(f)}>{f}</button>)}
    </div>
    {(family === "Todas" || family === "Disciplinas") && <fieldset>
      <legend>Disciplina</legend>
      {system === "vtm_v5" ? <div className={styles.disciplines}>
        {disciplines.map(d => <button key={d} type="button" aria-pressed={normalize(discipline) === normalize(d)}
          onClick={() => setDiscipline(normalize(discipline) === normalize(d) ? "" : d)}>
          <i aria-hidden="true" />{d}
        </button>)}
      </div> : <select aria-label="Disciplina" value={discipline} onChange={e => setDiscipline(e.target.value)}>
        <option value="">Todas as disciplinas</option>
        {disciplines.map(d => <option key={d}>{d}</option>)}
      </select>}
      {discipline && !disciplines.some(d => normalize(d) === normalize(discipline)) &&
        <button type="button" aria-label={`Remover filtro ${discipline}`} onClick={() => setDiscipline("")}>{discipline} ×</button>}
    </fieldset>}
    <fieldset><legend>Nível</legend>
      <div className={styles.levels}>
        <button type="button" aria-pressed={level === null} onClick={() => setLevel(null)}>Todos</button>
        {levels.map(l => <button key={l} type="button" aria-pressed={level === l} aria-label={`Nível ${l}`}
          title={`Nível ${l}`} onClick={() => setLevel(l)}>
          {system === "vtm_v5" && l >= 1 && l <= 5 ? <span className={styles.dots} aria-hidden="true">{"◆".repeat(l)}</span> : l}
        </button>)}
      </div>
      {withinInitialDiscipline && !!maxDisciplineLevel && <label className={styles.limit}>
        <input type="checkbox" checked={respectLimit} onChange={e => setRespectLimit(e.target.checked)} />
        Até o nível {maxDisciplineLevel} da ficha
      </label>}
    </fieldset>
    <div className={styles.count} role="status">{count} entradas</div>
    {!sections.length && <div className={styles.empty}>
      <p>Nenhum poder encontrado com esses filtros.</p>
      <button type="button" onClick={() => { selectFamily("Todas"); clearSearch(); }}>Limpar filtros e busca</button>
    </div>}
    {sections.map(items => {
      const expand = !!discipline || sections.length === 1 || (!!q && count <= 24);
      const meta = disciplineMeta?.[items[0].discipline];
      return <PowerSection key={JSON.stringify([items[0].family, items[0].section, expand])}
        items={items} meta={meta} initiallyOpen={expand} owned={owned} canEdit={canEdit} onAddPower={onAddPower} />;
    })}
  </div>;
}

interface PowerSectionProps extends Pick<Props, "owned" | "canEdit" | "onAddPower"> {
  items: SheetPower[];
  meta?: string;
  initiallyOpen: boolean;
}

function PowerSection({ items, meta, initiallyOpen, owned, canEdit, onAddPower }: PowerSectionProps) {
  const [open, setOpen] = useState(initiallyOpen);
  const first = items[0];
  const translation = items.find(p => p.sectionEn)?.sectionEn;
  const commonSource = items.every(p => p.source === first.source) ? first.source : undefined;
  return <section className={styles.section} data-open={open}>
    <button type="button" className={styles.sectionToggle} aria-expanded={open} onClick={() => setOpen(v => !v)}>
      <span className={styles.sectionHeader}><small>{first.family}</small><strong>{first.section}</strong>
        {translation && <em>{translation}</em>}</span>
      <span className={styles.sectionMeta}>{commonSource && <span className={styles.sourceBadge}>{commonSource}</span>}<span className="font-mono-num">{items.length}</span><ChevronDown size={15} aria-hidden="true" /></span>
    </button>
    <div className="vtm-accordion-body" data-open={open}>
      <div className="vtm-accordion-inner">
        {meta && (
          <div className={styles.metaBanner}>
            <MarkdownContent content={meta} />
          </div>
        )}
        {items.map(p => {
          const alreadyOwned = [p.name, p.originalName, ...(p.aliases ?? [])].some(n => !!n && (owned.has(n.toLowerCase().trim()) || owned.has(p.discipline.toLowerCase().trim()+"/"+n.toLowerCase().trim())));
          const rank = p.level;
          return <article key={p.id}>
            <div className={styles.itemHeading}><h3>{p.name}</h3><span className="font-mono-num">{rank === null ? "Regra" : `Nível ${rank}`}</span></div>
            {p.titleEn && <em className={styles.titleEn}>{p.titleEn}</em>}
            <div className={styles.source}>{[p.qualifier, p.isHomebrew ? "Homebrew" : "", p.source].filter(Boolean).join(" · ")}</div>
            <MarkdownContent content={p.summary} className={styles.description} />
            {(p.cost || p.dicePool || p.amalgam) && <dl className={styles.mechanics}>
              {p.cost && <div><dt>Custo</dt><dd>{p.cost}</dd></div>}
              {p.dicePool && <div><dt>Parada</dt><dd>{p.dicePool}</dd></div>}
              {p.amalgam && <div><dt>Amálgama</dt><dd>{p.amalgam}</dd></div>}
            </dl>}
            {rank !== null && (alreadyOwned ? <span className={styles.owned}><Check size={15} /> Já na ficha</span> :
              canEdit && !p.private && onAddPower && <button className={styles.add} type="button"
                onClick={() => onAddPower({ discipline: p.discipline, level: rank, name: p.name,
                  cost: p.cost || "", dicePool: p.dicePool || "", description: p.summary })}>
                <Plus size={15} /> Adicionar à ficha
              </button>)}
          </article>;
        })}
      </div>
    </div>
  </section>;
}
