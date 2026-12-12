"use client";
import { useState } from "react";
import { tracks } from "@/lib/systems/etmos";
import {
  activated,
  originAction,
  examBonus,
  recoveryDT,
  mark,
  recordSegment,
  trackName,
} from "@/lib/systems/etmosSchool";
import type { ModuleProps } from "./Workshop";
export function School({
  d,
  change,
  disabled,
  roll,
  proezas,
}: ModuleProps & { roll: (k: string, l: string, n: number) => void; proezas: boolean }) {
  const [text, setText] = useState(""),
    [key, setKey] = useState<(typeof tracks)[number]>(tracks[0]);
  return (
    <>
      {d.rank > 0 && <p>Totem de graduação · rank {d.rank}</p>}
      {d.origins
        .filter((k) => activated.includes(k))
        .map((k) => {
          const hint: Record<string, string> = {
            "Meio humano": "retorno após " + (1 + d.Corpo) + " h · levar Ferimentos e Estresse ao limite",
            "Memória fotográfica": "perguntar ao Mestre",
            "Charme fantástico": "alvo testa Mente DT 7 · +1 Estresse",
            Metamorfo: "+2 Estresse",
            Voo: "Mundano · 10 min ou 2 rodadas · +1 Estresse",
          };
          return (
            <button
              key={k}
              disabled={disabled || (k === "Memória fotográfica" && d.memory)}
              onClick={() => {
                if (
                  k !== "Meio humano" ||
                  window.confirm("Confirmar o retorno com Ferimentos e Estresse no limite?")
                )
                  change((v) => originAction(v, k, proezas));
              }}
            >
              {k} · {hint[k] || "10 min no Mundano · +1 Estresse"}
            </button>
          );
        })}
      <details className="et-print">
        <summary>Período de exames · +{examBonus(d)}</summary>
        <p>
          Aulas +{d.classes}/5 · Estudo +{d.studyBonus}/5
        </p>
        <p>{d.examResult || d.exam}</p>
        <p>{d.recoveryResult}</p>
        <fieldset disabled={disabled}>
          <button
            disabled={d.todayClasses >= 2 || !!d.examResult}
            onClick={() => change((v) => recordSegment(v, "Aula"))}
          >
            Aula {d.todayClasses}/2 · receber Empenho
          </button>
          <button
            disabled={d.studied || !!d.examResult}
            onClick={() => change((v) => recordSegment(v, "Estudo"))}
          >
            Estudar no tempo livre
          </button>
          <button disabled={!!d.examResult} onClick={() => roll("Prova", "Período de exames", 11)}>
            Fazer prova · 11 / 16
          </button>
          {d.level < 6 && recoveryDT(d) > 11 && !d.recovered && (
            <button onClick={() => roll("Recuperação", "Fim do ano", recoveryDT(d))}>
              Recuperação · DT {recoveryDT(d)}
            </button>
          )}
          <button
            onClick={() => {
              if (window.confirm("Encerrar os efeitos da nota anterior e zerar os bônus de prova?"))
                change((v) => ({
                  ...v,
                  classes: 0,
                  studyBonus: 0,
                  exam: "",
                  examResult: "",
                  todayClasses: 0,
                  studied: false,
                }));
            }}
          >
            Novo período de exames
          </button>
        </fieldset>
      </details>
      {d.level < 6 && (
        <details>
          <summary>Marcos do ano · {d.marks.length}</summary>
          {d.marks.map((m) => (
            <p key={m}>{m}</p>
          ))}
          <fieldset disabled={disabled}>
            <label>
              Categoria
              <select value={key} onChange={(e) => setKey(e.target.value as typeof key)}>
                {tracks.map((t) => (
                  <option key={t} value={t}>
                    {trackName(t)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Marco realizado
              <input value={text} maxLength={90} onChange={(e) => setText(e.target.value)} />
            </label>
            <button
              disabled={!text.trim() || d[key] >= 25}
              onClick={() => change((v) => mark(v, key, text))}
            >
              Registrar marco
            </button>
          </fieldset>
        </details>
      )}
    </>
  );
}
