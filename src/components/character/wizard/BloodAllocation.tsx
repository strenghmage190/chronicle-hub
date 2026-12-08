import { useState, type ReactNode } from "react";
import { ATTRIBUTE_CATEGORY_LABELS } from "@/lib/v5/constants";
import { categories, type Category } from "./BloodRitual";
import { V5PillarEmblem } from "./V5PillarEmblem";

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

export function BloodAllocation<K extends string>({ traits, targets, values, change, order, setOrder, skill = false, house, extra }: {
  traits: readonly Trait<K>[];
  targets: Targets;
  values: Record<K, number>;
  change: (values: Record<K, number>) => void;
  order: Category[];
  setOrder: (next: Category[]) => void;
  skill?: boolean;
  house: boolean;
  extra?: (key: K) => ReactNode;
}) {
  const [activeCategory, setActiveCategory] = useState<Category | null>(null);
  const ready = order.length === categories.length;
  const category = activeCategory ?? order[0];
  const counts = (level: number) => traits.filter(t => values[t.key] === level).length;
  function selectCard(cat: Category) {
    if (ready) return setActiveCategory(cat);
    if (!order.length) return setOrder([cat]);
    if (order[0] === cat) return;
    setOrder([order[0], cat, ...categories.filter(c => c !== cat && c !== order[0])]);
    setActiveCategory(order[0]);
  }
  return (
    <section className="blood-ritual">
      <div className="flex items-center justify-between gap-2">
        <h3 aria-live="polite">{ready ? "Distribua os níveis" : order.length ? "Escolha a carta secundária" : "Escolha a carta primária"}</h3>
        {order.length > 0 && <button className="codex-filter" type="button" onClick={() => { setOrder([]); setActiveCategory(null); }}>Reordenar</button>}
      </div>
      <div className="v5-priority-cards" aria-label="Ordem das categorias" role="group">
        {(ready ? order : categories).map(cat => {
          const rank = order.indexOf(cat);
          return <button type="button" key={cat} data-rank={rank}
            disabled={!ready && rank === 0} aria-pressed={ready ? cat === category : rank === 0}
            onClick={() => selectCard(cat)}>
            <V5PillarEmblem category={cat} skill={skill} />
            <strong>{ATTRIBUTE_CATEGORY_LABELS[cat]}</strong>
            {rank >= 0 && <small>{["I · Primária", "II · Secundária", "III · Terciária"][rank]}</small>}
          </button>;
        })}
      </div>
      {ready && <>
      <p>Os limites são compartilhados pelas três categorias. Para liberar um nível, clique na última gota preenchida.</p>
      <div className="blood-chips" aria-live="polite">
        {levels.filter(level => targets[level] || traits.some(t => values[t.key] === level)).map(level => (
          <span key={level}>Nível {level} · {traits.filter(t => values[t.key] === level).length} de {targets[level]}</span>
        ))}
        <button type="button" onClick={() => change(suggestSpread(traits, targets, values))}>Sugerir distribuição</button>
      </div>
      <div className="v5-distribution">
        {order.map(group => <fieldset key={group} data-active={category === group}>
          <legend>{ATTRIBUTE_CATEGORY_LABELS[group]}</legend>
        {traits.filter(t => t.category === group).map(t => (
          <div className="v5-rating" key={t.key}>
            <span>{t.label} <b>{values[t.key]}</b></span>
            <div role="group" aria-label={t.label}>
              {[1, 2, 3, 4, 5].map(level => {
                const next = level === values[t.key] ? 0 : level;
                return (
                  <button key={level} type="button"
                    disabled={!house && next !== 0 && counts(next) >= (targets[next as keyof Targets] ?? 0)}
                    aria-label={t.label + " · " + next} aria-pressed={level <= values[t.key]}
                    onClick={() => change({ ...values, [t.key]: next })}>
                    <svg viewBox="0 0 20 26" aria-hidden="true">
                      <path d="M10 2C8 8 2 13 2 17a8 8 0 0 0 16 0C18 13 12 7 10 2Z" />
                      <path className="v5-drop-glint" d="M5.5 16.5q-.7 3.5 2.8 4.7" />
                    </svg>
                  </button>
                );
              })}
            </div>
            {extra?.(t.key)}
          </div>
        ))}
        </fieldset>)}
      </div>
      </>}
    </section>
  );
}
