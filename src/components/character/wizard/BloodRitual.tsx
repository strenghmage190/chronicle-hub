"use client";
import { ATTRIBUTE_CATEGORY_LABELS } from "@/lib/v5/constants";
import type { Touchstone } from "@/lib/v5/types";
import "./blood-ritual.css";

export const roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
export const categories = ["physical", "social", "mental"] as const;
export type Category = (typeof categories)[number];
export function PriorityPillars({
  order,
  onChange,
  sealed,
  onSeal,
}: {
  order: Category[];
  onChange: (value: Category[]) => void;
  sealed: Category[];
  onSeal: (category: Category) => void;
}) {
  function swap(index: number, category: Category) {
    if (sealed.length || !order.includes(category)) return;
    const next = [...order];
    const other = order.indexOf(category);
    [next[index], next[other]] = [next[other], next[index]];
    onChange(next);
  }
  return (
    <div className="blood-ritual">
      <div className="blood-pillars">
        {order.map((category, index) => (
          <div
            key={index}
            draggable={!sealed.length}
            onDragStart={(e) => e.dataTransfer.setData("text/plain", category)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) =>
              swap(index, e.dataTransfer.getData("text/plain") as Category)
            }
          >
            <small>
              {roman[index]} · {["Primária", "Secundária", "Terciária"][index]}
            </small>
            <select
              aria-label={"Reordenar prioridades · " + roman[index]}
              disabled={!!sealed.length}
              value={category}
              onChange={(e) => swap(index, e.target.value as Category)}
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {ATTRIBUTE_CATEGORY_LABELS[c]}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="codex-filter"
              aria-pressed={sealed.includes(category)}
              onClick={() => onSeal(category)}
            >
              {sealed.includes(category)
                ? "✓ Pilar selado · reabrir"
                : "Selar pilar"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

const vows = [
  "Nunca alimentar-se de inocentes",
  "A palavra dada é lei eterna",
  "Proteger os meus da luz e da Besta",
];
export function HumanitySanctuary({
  anchors,
  onChange,
  humanity,
}: {
  anchors: Touchstone[];
  onChange: (value: Touchstone[]) => void;
  humanity: number;
}) {
  function update(i: number, patch: Partial<Touchstone>) {
    onChange(anchors.map((a, index) => (index === i ? { ...a, ...patch } : a)));
  }
  return (
    <section className="blood-ritual">
      <div className="blood-tension">
        <span>A alma mortal · {humanity}</span>
        <span>A Besta Interior</span>
      </div>
      <meter min={0} max={10} value={humanity} aria-label="Humanidade" />
      <div className="blood-pillars">
        {anchors.map((anchor, i) => (
          <fieldset key={anchor.id}>
            <legend>
              Pilar {roman[i]} {i === 0 ? "· obrigatório" : ""}
            </legend>
            <label>
              Natureza do vínculo
              <select
                value={anchor.bond ?? "Família"}
                onChange={(e) => update(i, { bond: e.target.value })}
              >
                {["Família", "Amizade", "Mentoria", "Amor"].map((v, j) => (
                  <option key={v} value={v}>
                    {["⌂", "◇", "✦", "♡"][j]} {v}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Mortal vivo
              <input
                value={anchor.name}
                maxLength={120}
                onChange={(e) => update(i, { name: e.target.value })}
              />
            </label>
            <label>
              Convicção
              <textarea
                maxLength={300}
                value={anchor.conviction}
                onChange={(e) => update(i, { conviction: e.target.value })}
              />
            </label>
            <div className="blood-chips">
              {vows.map((v) => (
                <button
                  type="button"
                  key={v}
                  onClick={() => update(i, { conviction: v })}
                >
                  {v}
                </button>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
    </section>
  );
}
