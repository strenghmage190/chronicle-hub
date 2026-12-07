"use client";
import { useState } from "react";
import { ATTRIBUTE_CATEGORY_LABELS, V5_DISCIPLINES } from "@/lib/v5/constants";
import { WodSymbol } from "@/components/rpg/WodSymbol";
import { getClanSymbolSrc } from "@/lib/v5/wodAssets";
import type { Touchstone } from "@/lib/v5/types";
import "./blood-ritual.css";

export const roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
export const categories = ["physical", "social", "mental"] as const;
export type Category = (typeof categories)[number];
const epithets: Record<string, string> = {
  Brujah: "Rebeldes",
  Gangrel: "Ferais",
  Malkavian: "Oráculos",
  Nosferatu: "Horrores",
  Toreador: "Divas",
  Tremere: "Usurpadores",
  Ventrue: "Sangue Azul",
  Caitiff: "Sem Clã",
  "Sangue-Ralo": "Filhos do Crepúsculo",
  Lasombra: "Magisters",
  Hecata: "Clã da Morte",
  Ministério: "Serpentes",
  "Banu Haqim": "Juízes",
  Ravnos: "Temerários",
  Salubri: "Ciclopes",
  Tzimisce: "Dragões",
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
  initial,
  onEmbrace,
}: {
  clans: Clan[];
  selected: string;
  initial: string[];
  onEmbrace: (name: string, choices: string[]) => void;
}) {
  const [candidate, setCandidate] = useState(selected);
  const clan = clans.find((item) => item.name === candidate) ?? clans[0];
  const [pair, setPair] = useState<string[]>(initial);
  const available = clan?.disciplines.includes("Livre")
    ? V5_DISCIPLINES.filter((d) => d !== "Alquimia Sangue-Ralo")
    : (clan?.disciplines ?? []);
  const choices =
    pair.length === 2 && pair.every((d) => available.includes(d))
      ? pair
      : available.slice(0, 2);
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
          <small>{epithets[clan.name]}</small>
          <p>{clan.summary}</p>
          <div className="blood-chips">
            {clan.disciplines.map((d) => (
              <span key={d}>◇ {d}</span>
            ))}
          </div>
          {choices.length === 2 && (
            <div className="blood-pillars">
              {[2, 1].map((n, i) => (
                <label key={n}>
                  Disciplina de {n} ●
                  <select
                    value={choices[i]}
                    onChange={(e) => {
                      const next = [...choices];
                      const other = choices.indexOf(e.target.value);
                      if (other >= 0) next[other] = choices[i];
                      next[i] = e.target.value;
                      setPair(next);
                    }}
                  >
                    {available.map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          )}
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
        onClick={() => onEmbrace(clan.name, choices)}
      >
        ✦ Consagrar este Sangue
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
