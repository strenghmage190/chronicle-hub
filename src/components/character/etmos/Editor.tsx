"use client";
import { useState } from "react";
import { attributes, partitions, quotas, worlds, type Etmos, type Partition } from "@/lib/systems/etmos";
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
    <img
      className="et-card"
      width="112"
      height="165"
      src={src}
      loading="lazy"
      decoding="async"
      alt={term}
    />
  ) : null;
}
const grants: Record<string, string[]> = { ...gifted, "Afinidade natural": elements };
const repeatable = [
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
export function Editor({
  data: d,
  set,
  step,
  lineages,
  proezas,
}: {
  data: Etmos;
  set: (d: Etmos) => void;
  step?: number;
  lineages?: string;
  proezas: boolean;
}) {
  const [focus, setFocus] = useState("Ev Invocar");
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
        ? 2 +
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
                (!repeatable.includes(term) ||
                  selected.filter((x) => x === term).length >=
                    (["Direção e montaria", "Expert à distância", "Expert corpo a corpo"].includes(term)
                      ? 2
                      : ["Treinamento mágico", "Artesão", "Expert em oratória"].includes(term)
                        ? 3
                        : Infinity))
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
    <div className="et-studio">
      {(step === undefined || step === 0) && (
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
          <label>
            Totem e particularidades
            <input
              value={d.totem}
              maxLength={240}
              onChange={(e) => set({ ...d, totem: e.target.value })}
            />
          </label>
        </>
      )}
      {(step === undefined || step === 1) && (
        <>
          <strong>
            {d.Corpo + d.Mente + d.Alma} / {5 + d.level + Number(d.bonuses.includes("Atributo"))} pontos
            de atributo
          </strong>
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
          {group("practice")}
          {group("theory")}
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
      {(step === undefined || step === 2) && (
        <>
          <div className="et-specimen">
            <Card term={focus} />
            <div>
              <b>Cartas de palavras</b>
              <p>Una uma função e um objeto. Características refinam o efeito.</p>
            </div>
          </div>
          {partitions.slice(3).map(group)}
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
      {(step === undefined || step === 3) && (
        <>
          <label>
            Equipamentos
            <textarea
              value={d.equipment}
              maxLength={4000}
              onChange={(e) => set({ ...d, equipment: e.target.value })}
            />
          </label>
          <label>
            História, especializações e notas públicas
            <textarea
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
