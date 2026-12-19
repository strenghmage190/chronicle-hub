"use client";
import { CurupiraTrail, EssencePrint, Relic, TradePrint } from "./Cordel";
import { AttributeHint, SpellLesson } from "./Calouro";
import { PrintChoices, WordPreview } from "./Mural";
import { useState } from "react";
import { attributeCeiling, attributes, partitions, quotas, worlds, type Etmos, type Partition } from "@/lib/systems/etmos";
import {
  cardArt,
  gifted,
  skills,
  elements,
  subjects,
  labels,
  origins,
  rudiments,
  vocabulary,
} from "@/lib/systems/etmosLexicon";

export function Card({ term }: { term: string }) {
  const src = cardArt(term);
  return src ? (
    <img className="et-card" width="112" height="165" src={src} loading="lazy" decoding="async" alt={term} />
  ) : null;
}
const grants: Record<string, string[]> = { ...gifted, "Afinidade natural": elements };
export const repeatable = [
  "Aparar",
  "Artesão",
  "Armas brancas",
  "Armas de longo alcance",
  "Diplomacia",
  "Direção e montaria",
  "Enganar",
  "Expert à distância",
  "Expert corpo a corpo",
  "Expert em oratória",
  "Ladinagem",
  "Performance",
  "Perspicácia",
  "Sobrevivência",
  "Magia entre nós",
  "Medicina",
  "Mecânica e engenharia",
  "Zoologia",
  "Linguista",
  "Treinamento mágico",
  ...subjects,
];
export function cap(term: string) {
  return ["Direção e montaria", "Expert corpo a corpo"].includes(term)
    ? 2
    : ["Treinamento mágico", "Artesão", "Expert em oratória"].includes(term)
      ? 3
      : Infinity;
}
export function Editor({
  section,
  data: d,
  house = false,
  novice = false,
  set,
  step,
  lineages,
  proezas,
}: {
  data: Etmos;
  house?: boolean;
  novice?: boolean;
  set: (d: Etmos) => void;
  step?: number;
  section?: "roots" | "attributes" | "skills" | "magic" | "notes";
  lineages?: string;
  proezas: boolean;
}) {
  const [tab, setTab] = useState(0);
  const [category, setCategory] = useState(0);
  const [focus, setFocus] = useState("Ev Invocar");
  const spent = d.Corpo + d.Mente + d.Alma;
  const remaining = quotas(d).points - spent;
  const totem = (
    <input
      className="input-dark"
      value={d.totem}
      maxLength={240}
      placeholder={step === 0 ? "Ex. Um pião de ipê do meu avô" : undefined}
      onChange={(e) => set({ ...d, totem: e.target.value })}
    />
  );
  const custom = [
    ...new Set(
      (lineages ?? "")
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean),
    ),
  ].map((x) => "Linhagem · " + x);
  const group = (key: Partition | "rudiments") => {
    const terms =
      key === "rudiments"
        ? rudiments
        : key === "origins"
          ? [...vocabulary.origins, ...(origins[worlds.indexOf(d.world)] ?? []), ...custom]
          : key === "practice" && proezas
            ? [...vocabulary.practice, "Proezas práticas"]
            : vocabulary[key];
    const selected = d[key],
      label = key === "rudiments" ? "Rudimentos" : labels[key];
    const count =
      key === "rudiments"
        ? quotas(d).rudiments +
          Number(d.actions.length === quotas(d).actions - 1) +
          Number(d.objects.length === quotas(d).objects - 1 && d.traits.length === quotas(d).traits - 1)
        : quotas(d)[key];
    const update = (next: string[]) =>
      set({
        ...d,
        [key]: next,
        ...(key === "origins"
          ? { extras: next.map((origin) => d.extras[d.origins.indexOf(origin)] || "") }
          : {}),
      });
    if (step !== undefined)
      return (
        <PrintChoices
          key={key}
          {...{ terms, selected, update, label, count, cap, house }}
          repeat={repeatable}
          roots={key === "origins"}
          trade={key === "practice" || key === "theory" ? key : undefined}
          deck={step === 2}
        />
      );
    return (
      <fieldset key={key}>
        <legend>
          {label} · {selected.length}/{count}
        </legend>
        <div className="et-row">
          {selected.map((item, i) => (
            <button
              key={i}
              type="button"
              aria-label={"Remover " + item}
              onClick={() => update(selected.filter((_, j) => i !== j))}
            >
              {item} ×
            </button>
          ))}
        </div>
        <select
          aria-label={"Adicionar " + label}
          value=""
          onChange={(e) => {
            if (e.target.value) {
              update([...selected, e.target.value]);
              if (cardArt(e.target.value)) setFocus(e.target.value);
            }
          }}
        >
          <option value="">+ Escolher {label.toLowerCase()}</option>
          {terms.map((term) => (
            <option
              key={term}
              disabled={
                selected.includes(term) &&
                (!repeatable.includes(term) || selected.filter((x) => x === term).length >= cap(term))
              }
            >
              {term}
            </option>
          ))}
        </select>
      </fieldset>
    );
  };
  return (
    <div
      className={step === undefined ? "et-studio" : "print-fields"}
      data-notebook={step === 3 || undefined}
    >
      {(step === 0 || (step === undefined && (!section || section === "roots"))) && (
        <>
          {step === undefined && (
            <>
              <label>
                Mundo de origem
                <select
                  value={d.world}
                  onChange={(e) => set({ ...d, world: e.target.value, origins: [], extras: [] })}
                >
                  {worlds.map((w) => (
                    <option key={w}>{w}</option>
                  ))}
                </select>
              </label>
            </>
          )}
          {group("origins")}
          {d.origins.map(
            (o, i) =>
              grants[o] && (
                <label key={o}>
                  {o} · {o === "Afinidade natural" ? "elemento" : "habilidade extra"}
                  <select
                    value={d.extras[i] || ""}
                    onChange={(e) =>
                      set({
                        ...d,
                        extras: d.origins.map((_, j) => (j === i ? e.target.value : d.extras[j] || "")),
                      })
                    }
                  >
                    <option value="">Escolha uma opção</option>
                    {grants[o].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </label>
              ),
          )}
          {step === undefined ? (
            <label>Totem e particularidades{totem}</label>
          ) : (
            <Relic ready={d.origins.length >= quotas(d).origins} value={d.totem}>
              {totem}
            </Relic>
          )}
        </>
      )}
      {(step === 1 || (step === undefined && (!section || section === "attributes"))) && (
        <>
          <strong className={step === 1 ? "bv-budget" : undefined} aria-live="polite">
            {spent} / {quotas(d).points} pontos de atributo
            {step === 1 && (
              <>
                <CurupiraTrail total={quotas(d).points} used={spent} />
                <span>
                  {remaining > 0
                    ? `${remaining} a distribuir`
                    : remaining < 0
                      ? `${-remaining} em excesso`
                      : "Distribuídos"}
                </span>
                {!house && attributes.some((a) => d[a] > 4) && <span>Máximo de 4 por atributo</span>}
              </>
            )}
          </strong>
          {step === 1 ? (
            <div className="bv-essence">
              {attributes.map((a) => (
                <div key={a} role="group" aria-label={a} data-attribute={a} data-power={d[a]}>
                  <button type="button" className="bv-ask" aria-label={"Explicar " + a}
                    onClick={event=>{const tip=event.currentTarget.parentElement?.querySelector("details"); if(tip) tip.open=!tip.open;}}>
                    <EssencePrint attribute={a} />
                  </button>
                  <div className="bv-attribute">
                    <strong className="font-display">{a}</strong>
                    <span aria-hidden="true">
                      {(house ? [1, 2, 3, 4, 5, 6] : [1, 2, 3, 4]).map((n) => (
                        <i key={n} data-ink={d[a] >= n} />
                      ))}
                    </span>
                  </div>
                  <div className="bv-adjust">
                    <button
                      type="button"
                      aria-label={"Diminuir " + a}
                      disabled={d[a] <= 0}
                      onClick={() => set({ ...d, [a]: d[a] - 1 })}
                    >
                      −
                    </button>
                    <output key={d[a]} aria-label={a}>
                      {d[a]}
                    </output>
                    <button
                      type="button"
                      aria-label={"Aumentar " + a}
                      disabled={d[a] >= (house ? 6 : attributeCeiling(d, a))}
                      onClick={() => set({ ...d, [a]: d[a] + 1 })}
                    >
                      +
                    </button>
                  </div>
                  <AttributeHint attribute={a} data={d} proezas={proezas}/>
                </div>
              ))}
            </div>
          ) : (
            <div className="et-cols">
              {attributes.map((a) => (
                <label key={a}>
                  {a}
                  <select value={d[a]} onChange={(e) => set({ ...d, [a]: Number(e.target.value) })}>
                    {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          )}
        </>
      )}
      {(step === 1 || (step === undefined && (!section || section === "skills"))) && (
        <>
          {step === undefined ? (
            <>
              {group("practice")}
              {group("theory")}
            </>
          ) : (
            <>
              <div className="print-tabs print-fixed bv-trades">
                {(["practice", "theory"] as const).map((k, i) => (
                  <button type="button" key={k} aria-pressed={category === i} onClick={() => setCategory(i)}>
                    <TradePrint theory={k === "theory"} />
                    {labels[k]} · {d[k].length}/{quotas(d)[k]}
                  </button>
                ))}
              </div>
              {group(category ? "theory" : "practice")}
            </>
          )}
          {skills(d).includes("Artesão") && (
            <label>
              Especialização de Artesão
              <select value={d.specialty} onChange={(e) => set({ ...d, specialty: e.target.value })}>
                <option value="">Escolha</option>
                <option>Alquimista</option>
                <option>Artífice</option>
              </select>
            </label>
          )}
          {proezas && (
            <>
              {group("rudiments")}
              <small>
                Além dos dois iniciais, troque uma função ou um par objeto + característica por outro
                rudimento.
              </small>
            </>
          )}
        </>
      )}
      {(step === 2 || (step === undefined && (!section || section === "magic"))) && (
        <>
          {step === undefined ? (
            <>
              <div className="et-specimen">
                <Card term={focus} />
                <div>
                  <b>Cartas de palavras</b>
                  <p>Una uma função e um objeto. Características refinam o efeito.</p>
                </div>
              </div>
              {partitions.slice(3).map(group)}
            </>
          ) : (
            <>
              <p>Escolha as partículas que seu orador vai aprender. A função indica a ação, o objeto define o alvo e as características detalham o efeito.</p>
              <WordPreview data={d} />
              <SpellLesson data={d} proezas={proezas} novice={novice} />
              <div
                className="print-tabs print-fixed bv-volumes"
                role="group"
                aria-label="Partículas do grimório"
              >
                {partitions.slice(3).map((k, i) => (
                  <button
                    type="button"
                    key={k}
                    data-volume={k}
                    aria-pressed={tab === i}
                    onClick={() => setTab(i)}
                  >
                    {labels[k]}{" "}
                    <span>
                      {d[k].length}/{quotas(d)[k]}
                    </span>
                  </button>
                ))}
              </div>
              {group(partitions[3 + tab])}
            </>
          )}
          {skills(d)
            .filter((x) => x === "Expert em oratória")
            .map((_, i, list) => (
              <label key={i}>
                Expert em oratória · função {i + 1}
                <select
                  value={d.oral[i] || ""}
                  onChange={(e) =>
                    set({ ...d, oral: list.map((_, j) => (i === j ? e.target.value : d.oral[j] || "")) })
                  }
                >
                  <option value="">Escolha a função</option>
                  {d.actions.map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
            ))}
        </>
      )}
      {(step === 3 || (step === undefined && (!section || section === "notes"))) && (
        <>
          {step === 3 && <h3 className="font-display">Caderno de campo</h3>}
          <label>
            {step === 3 ? "Equipamentos na mochila" : "Equipamentos"}
            <textarea
              placeholder={step === 3 ? "O que você leva para a rua?" : undefined}
              value={d.equipment}
              maxLength={4000}
              onChange={(e) => set({ ...d, equipment: e.target.value })}
            />
          </label>
          <label>
            História, especializações e notas públicas
            <textarea
              placeholder={step === 3 ? "O que trouxe você até aqui?" : undefined}
              value={d.notes}
              maxLength={8000}
              onChange={(e) => set({ ...d, notes: e.target.value })}
            />
          </label>
        </>
      )}
    </div>
  );
}
