import { Check } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ATTRIBUTE_CATEGORY_LABELS } from "@/lib/v5/constants";
import { categories, type Category } from "./BloodRitual";
import { V5PillarEmblem } from "./V5PillarEmblem";
import "./blood-allocation.css";

type Trait<K> = { key: K; category: Category; label: string };
type Targets = Record<1 | 2 | 3 | 4, number>;
const levels = [4, 3, 2, 1] as const;

export function suggestSpread<K extends string>(traits: readonly Trait<K>[], targets: Targets, values: Record<K, number>) {
  const ratings = levels.flatMap(level => Array<number>(targets[level]).fill(level));
  const sorted = [...traits].sort((a, b) => values[b.key] - values[a.key]);
  return Object.fromEntries(sorted.map((trait, index) => [trait.key, ratings[index] ?? 0])) as Record<K, number>;
}

export function fitSkillSpread<K extends string>(traits: readonly Trait<K>[], targets: Targets, values: Record<K, number>) {
  const available = { ...targets };
  const next = { ...values };
  for (const { key } of traits) {
    const level = values[key] as keyof Targets;
    if (available[level] > 0) available[level]--;
    else next[key] = 0;
  }
  return next;
}

const skillGroups = { physical: "Físicas", social: "Sociais", mental: "Mentais" };
const vialNames = ["", "Fraco", "Médio", "Bom", "Ápice"];
const skillRanks = ["Destreinado", "Iniciado", "Proficiente", "Veterano", "Mestre", "Excepcional"];
const ritualLabels: Partial<Record<string, string>> = {
  academics: "Acadêmicos", science: "Ciências", resolve: "Perseverança", larceny: "Furto",
};

function Vial({ level, stock }: { level: number; stock: boolean }) {
  return <svg viewBox="0 0 28 46" className="vitae-vial" aria-hidden="true">
    <path d="M10 4h8v9l5 5v18a9 9 0 0 1-18 0V18l5-5Z" fill="#261e26" stroke="#bd9c88"/>
    {stock && <path d={`M7 ${29-level*2}q3-2 7 0t7 0v${7+level*2}a7 7 0 0 1-14 0Z`} fill="#bc3e55"/>}
    <path d="M9 19v14" stroke="#f4ded3" strokeLinecap="round" opacity=".72"/>
    <rect x="9" y="3" width="10" height="5" rx="1" fill="#a27a53" stroke="#e4bd83"/>
    <path d="M9 10h10" stroke="#e4bd83"/>
  </svg>;
}

export function BloodAllocation<K extends string>({ traits, targets, values, change, skill = false, house, extra }: {
  traits: readonly Trait<K>[];
  targets: Targets;
  values: Record<K, number>;
  change: (values: Record<K, number>) => void;
  skill?: boolean;
  house: boolean;
  extra?: (key: K) => ReactNode;
}) {
  const [preferredLevel, setPreferredLevel] = useState<keyof Targets>();
  const remaining = { ...targets };
  let marked = 0;
  for (const { key } of traits) {
    const level = values[key];
    if (level > 0) marked++;
    if (level >= 1 && level <= 4) remaining[level as keyof Targets]--;
  }
  const nextLevel = preferredLevel && remaining[preferredLevel] > 0
    ? preferredLevel : levels.find(level => remaining[level] > 0);
  const rack = useRef<HTMLDivElement>(null);
  const previousStock = useRef<{ counts: Targets; active: typeof nextLevel } | undefined>(undefined);
  const { 4: apexStock, 3: goodStock, 2: mediumStock, 1: weakStock } = remaining;

  useEffect(() => {
    const counts = { 4: apexStock, 3: goodStock, 2: mediumStock, 1: weakStock };
    const previous = previousStock.current;
    previousStock.current = { counts, active: nextLevel };
    if (!previous || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const level of levels) {
      const vial = rack.current?.querySelector(`[data-level="${level}"]`);
      if (counts[level] !== previous.counts[level]) {
        vial?.querySelector("small")?.animate(
          [{ transform: "scale(1.15)", color: "#fff1d6" }, { transform: "scale(1)" }],
          { duration: 240, easing: "ease-out" },
        );
      }
      if (level === nextLevel && level !== previous.active) {
        vial?.animate(
          [{ boxShadow: "inset 0 0 12px #e6bc84" }, {}],
          { duration: 260, easing: "ease-out" },
        );
      }
    }
  }, [apexStock, goodStock, mediumStock, weakStock, nextLevel]);

  const total = levels.reduce((sum, level) => sum + targets[level], 0);
  const complete = marked === total && levels.every(level => remaining[level] === 0);

  function clear() {
    const next = { ...values };
    for (const { key } of traits) next[key] = 0;
    setPreferredLevel(undefined);
    change(next);
  }

  function assign(key: K, level: number) {
    if (level && !house && !(remaining[level as keyof Targets] > 0)) return;
    if (level === preferredLevel && remaining[preferredLevel] === 1) setPreferredLevel(undefined);
    change({ ...values, [key]: level });
  }

  return <section className="vitae-allocation" aria-label={skill ? "Distribuição de perícias" : "Distribuição de atributos"}>
    <div className="vitae-focus" role="group" aria-label="Ações de distribuição">
      {!skill && <button type="button" onClick={() => {
        setPreferredLevel(undefined);
        change(suggestSpread(traits, targets, values));
      }}>Sugerir distribuição</button>}
      <button type="button" className="vitae-clear" disabled={!marked} onClick={clear}>Limpar</button>
    </div>
    <section className="vitae-tray" aria-label="Bandeja de frascos de vitae">
      <div className="vitae-tray-head">
        <h4>{skill ? "Frascos de vitae" : "Frascos de Atributos restantes"}</h4>
        <output aria-live="polite">{complete
          ? <><Check size={14} aria-hidden="true"/> {skill ? "Todas as perícias distribuídas" : "Todos os 9 atributos consagrados"}</>
          : `${marked}/${total} ${skill ? "marcadas" : "consagrados"}`}</output>
      </div>
      <div ref={rack} className="vitae-rack" data-attribute-stock={!skill || undefined} role="group" aria-label="Escolher frasco">
        {levels.filter(level => targets[level] > 0).map(level => {
          const stock = Math.max(0, remaining[level]);
          return <button type="button" key={level} data-level={level} disabled={!stock} aria-pressed={nextLevel === level}
            aria-label={`Nível ${level} · ${vialNames[level]} · ${stock} ${stock === 1 ? "frasco restante" : "frascos restantes"}`}
            onClick={() => setPreferredLevel(level)}>
            <Vial level={level} stock={!!stock}/>
            <span>
              <strong>{level} <i>·</i> {vialNames[level]}</strong>
              <small>{!skill ? <span><b>{stock}</b> de {targets[level]}</span>
                : stock ? `× ${stock}` : <><Check size={12} aria-hidden="true"/> 0</>}</small>
            </span>
          </button>;
        })}
      </div>
    </section>
    <p className="vitae-hint">Clique em um nome para aplicar o frasco ativo. Clique novamente para devolvê-lo.</p>
    <div className="vitae-windows">
      {categories.map(group => {
        const members = traits.filter(trait => trait.category === group);
        const count = members.filter(trait => values[trait.key] > 0).length;
        return <section className="vitae-window" key={group} aria-label={(skill ? skillGroups : ATTRIBUTE_CATEGORY_LABELS)[group]}>
          <header>
            <V5PillarEmblem category={group} skill={skill}/>
            <div><h4>{(skill ? skillGroups : ATTRIBUTE_CATEGORY_LABELS)[group]}</h4>
              <small>{skill ? `${count} ${count === 1 ? "marcada" : "marcadas"}` : `${count} / ${members.length}`}</small>
            </div>
          </header>
          {members.map(({ key, label }) => {
            const name = ritualLabels[key] ?? label;
            const value = values[key] || 0;
            return <div className="vitae-trait" key={key} data-level={value}>
              <button type="button" className="vitae-name" disabled={!value && !nextLevel}
                aria-label={value ? `Devolver nível ${value} de ${name}` : `Atribuir nível ${nextLevel ?? 0} a ${name}`}
                onClick={() => assign(key, value ? 0 : nextLevel ?? 0)}>
                <strong>{name}</strong>
                {skill ? <small>{skillRanks[value]}</small> : value === 4 ? <small>Excepcional</small> : null}
              </button>
              <div className="vitae-rating" role="group" aria-label={`${name}, nível ${value}`}>
                {[1, 2, 3, 4, 5].map(level => {
                  const next = level === value ? 0 : level;
                  return <button type="button" className="vitae-dot" key={level} data-filled={level <= value}
                    disabled={!house && !!next && !(remaining[next as keyof Targets] > 0)}
                    aria-label={next ? `Atribuir ${next} a ${name}` : `Drenar ${name}`}
                    aria-pressed={level === value} onClick={() => assign(key, next)}>
                    <svg viewBox="0 0 20 26" aria-hidden="true"><path d="M10 2C8 8 2 13 2 17a8 8 0 0 0 16 0C18 13 12 7 10 2Z"/>
                      <path className="vitae-glint" d="M5.5 16.5q-.7 3.5 2.8 4.7"/></svg>
                  </button>;
                })}
              </div>
              {extra?.(key)}
            </div>;
          })}
        </section>;
      })}
    </div>
  </section>;
}
