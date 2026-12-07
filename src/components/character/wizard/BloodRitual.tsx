"use client";
import { useState } from "react";
import { ATTRIBUTE_CATEGORY_LABELS } from "@/lib/v5/constants";
import { WodSymbol } from "@/components/rpg/WodSymbol";
import { getClanSymbolSrc } from "@/lib/v5/wodAssets";
import type { Touchstone } from "@/lib/v5/types";
import "./blood-ritual.css";

export const roman = ["I", "II", "III", "IV", "V", "VI", "VII"];
export const categories = ["physical", "social", "mental"] as const;
export type Category = (typeof categories)[number];
export const kits = {
  Investigador: ["Lanterna", "Gravador", "Caderno de campo"],
  Ocultista: ["Giz", "Velas", "Caderno de sigilos"],
  Socialite: ["Traje de gala", "Cartões de visita", "Celular"],
};

interface Clan {
  name: string;
  summary: string;
  disciplines: readonly string[];
  bane: string;
  compulsion: string;
}
export function ClanAltar({
  clans,
  selected,
  onEmbrace,
}: {
  clans: Clan[];
  selected: string;
  onEmbrace: (name: string) => void;
}) {
  const [candidate, setCandidate] = useState(selected);
  const clan = clans.find((item) => item.name === candidate) ?? clans[0];
  if (!clan) return null;
  return (
    <section className="blood-ritual">
      <div className="blood-altar">
        <div className="blood-portrait">
          <WodSymbol src={getClanSymbolSrc(clan.name)} />
          <strong>{clan.name}</strong>
        </div>
        <div>
          <h3>{clan.name}</h3>
          <p>{clan.summary}</p>
          <div className="blood-chips">
            {clan.disciplines.map((d) => (
              <span key={d}>◇ {d}</span>
            ))}
          </div>
          <h4>Compulsão</h4>
          <p>{clan.compulsion}</p>
          <div className="blood-price">
            <h4>Perdição</h4>
            <p>{clan.bane}</p>
          </div>
        </div>
      </div>
      <div className="blood-dock" aria-label="Clãs">
        {clans.map((c) => (
          <button
            key={c.name}
            type="button"
            aria-label={c.name}
            title={c.name}
            aria-pressed={clan.name === c.name}
            onClick={() => setCandidate(c.name)}
          >
            {getClanSymbolSrc(c.name) ? (
              <WodSymbol src={getClanSymbolSrc(c.name)} />
            ) : (
              c.name.slice(0, 2)
            )}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="blood-seal"
        onClick={() => onEmbrace(clan.name)}
      >
        ✦ Abraçar este Sangue
      </button>
    </section>
  );
}

export function PriorityPillars({
  order,
  onChange,
  sealed,
  onSeal,
}: {
  order: Category[];
  onChange: (value: Category[]) => void;
  sealed: boolean;
  onSeal: () => void;
}) {
  function swap(index: number, category: Category) {
    if (sealed || !order.includes(category)) return;
    const next = [...order];
    const other = order.indexOf(category);
    [next[index], next[other]] = [next[other], next[index]];
    onChange(next);
  }
  return (
    <div className="blood-ritual">
      <div className="blood-pillars">
        {order.map((category, index) => (
          <label
            key={index}
            draggable={!sealed}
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
              disabled={sealed}
              value={category}
              onChange={(e) => swap(index, e.target.value as Category)}
            >
              {categories.map((c) => (
                <option key={c} value={c}>
                  {ATTRIBUTE_CATEGORY_LABELS[c]}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <button
        type="button"
        className="codex-filter"
        aria-pressed={sealed}
        onClick={onSeal}
      >
        {sealed ? "Pilar selado · reabrir" : "Selar prioridades"}
      </button>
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
