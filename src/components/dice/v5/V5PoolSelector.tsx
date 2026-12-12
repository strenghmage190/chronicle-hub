import { Check } from "lucide-react";
import type { RollOption } from "@/lib/dice/sheetOptions";

export type V5SkillCategory = "all" | "physical" | "social" | "mental";

export interface V5PoolSelectorProps {
  attrs: RollOption[];
  skills: RollOption[];
  attributeKey: string;
  skillKey: string;
  skillCategory: V5SkillCategory;
  onSkillCategory: (cat: V5SkillCategory) => void;
  onSelect: (attrKey: string, skillKey: string) => void;
}

const SKILL_CATEGORIES: { id: V5SkillCategory; label: string }[] = [
  { id: "all", label: "Todas" },
  { id: "physical", label: "Físicas" },
  { id: "social", label: "Sociais" },
  { id: "mental", label: "Mentais" },
];

export function V5PoolSelector({
  attrs,
  skills,
  attributeKey,
  skillKey,
  skillCategory,
  onSkillCategory,
  onSelect,
}: V5PoolSelectorProps) {
  const filteredSkills = skills.filter((_, idx) =>
    skillCategory === "all"
      ? true
      : skillCategory === "physical"
        ? idx < 9
        : skillCategory === "social"
          ? idx >= 9 && idx < 18
          : idx >= 18
  );

  return (
    <div className="v5-columns">
      {/* Coluna 1: Atributos */}
      <section className="v5-well" aria-label="Atributos">
        <header className="v5-well__head">
          <span className="v5-well__title">Atributos</span>
          <span className="v5-well__badge font-mono-num">{attrs.length}</span>
        </header>
        <div className="v5-well__scroll chronicle-scroll">
          <div className="v5-list">
            {attrs.map((item) => {
              const selected = item.key === attributeKey;
              return (
                <button
                  key={item.key}
                  type="button"
                  className="v5-item"
                  aria-pressed={selected}
                  data-selected={selected ? "true" : undefined}
                  data-zero={item.value === 0 ? "true" : undefined}
                  onClick={() => onSelect(item.key, skillKey)}
                >
                  <span className="v5-item__name">
                    {selected ? <span className="v5-item__dot" aria-hidden="true" /> : null}
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span className="v5-item__val font-mono-num tabular-nums">{item.value}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Coluna 2: Perícias */}
      <section className="v5-well" aria-label="Perícias">
        <header className="v5-well__head">
          <span className="v5-well__title">Perícias</span>
          <div className="v5-cat-pills" role="group" aria-label="Filtrar perícias">
            {SKILL_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className="v5-cat-pill"
                aria-pressed={skillCategory === cat.id}
                onClick={() => onSkillCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </header>
        <div className="v5-well__scroll chronicle-scroll">
          <div className="v5-skills-grid">
            {filteredSkills.map((item) => {
              const selected = item.key === skillKey;
              return (
                <button
                  key={item.key}
                  type="button"
                  className="v5-item"
                  aria-pressed={selected}
                  data-selected={selected ? "true" : undefined}
                  data-zero={item.value === 0 ? "true" : undefined}
                  onClick={() => onSelect(attributeKey, item.key)}
                >
                  <span className="v5-item__name">
                    {selected ? <Check className="v5-item__check" aria-hidden="true" /> : null}
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span className="v5-item__val font-mono-num tabular-nums">{item.value}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
