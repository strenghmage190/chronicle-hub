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

export function BloodAllocation<K extends string>({ traits, targets, values, change, skill = false, house, extra }: {
  traits: readonly Trait<K>[];
  targets: Targets;
  values: Record<K, number>;
  change: (values: Record<K, number>) => void;
  skill?: boolean;
  house: boolean;
  extra?: (key: K) => ReactNode;
}) {
  const [category, setCategory] = useState<Category>("physical");
  return (
    <section className="blood-ritual">
      <p>Distribua os níveis entre {skill ? "as perícias" : "os nove atributos"}. A contagem vale para as três categorias juntas.</p>
      <div className="blood-chips" aria-live="polite">
        {levels.filter(level => targets[level] || traits.some(t => values[t.key] === level)).map(level => (
          <span key={level}>Nível {level} · {traits.filter(t => values[t.key] === level).length} de {targets[level]}</span>
        ))}
        <button type="button" onClick={() => change(suggestSpread(traits, targets, values))}>Sugerir distribuição</button>
      </div>
      <div className="v5-priority-cards" aria-label="Categorias" role="group">
        {categories.map(cat => (
          <button type="button" key={cat} aria-pressed={cat === category} onClick={() => setCategory(cat)}>
            <V5PillarEmblem category={cat} skill={skill} />
            <strong>{ATTRIBUTE_CATEGORY_LABELS[cat]}</strong>
          </button>
        ))}
      </div>
      <div className="v5-trait-list">
        {traits.filter(t => t.category === category).map(t => (
          <div className="v5-rating" key={t.key}>
            <span>{t.label} <b>{values[t.key]}</b></span>
            <div role="group" aria-label={t.label}>
              {[1, 2, 3, 4, 5].map(level => {
                const next = skill && level === values[t.key] ? 0 : level;
                return (
                  <button key={level} type="button"
                    disabled={!house && next !== 0 && !targets[next as keyof Targets]}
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
      </div>
    </section>
  );
}
