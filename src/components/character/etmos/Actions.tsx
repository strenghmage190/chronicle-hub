"use client";
import { useState } from "react";
import { reactTo } from "@/lib/systems/etmosSchool";
import { grades } from "@/lib/systems/etmos";
import { commands, command, linked, type Command } from "@/lib/systems/etmosScene";
import { categories } from "@/lib/systems/etmosModules";
import { labels } from "@/lib/systems/etmosLexicon";
import type { ModuleProps } from "./Workshop";
export function Interaction({ d, change, disabled }: ModuleProps) {
  const [grade, setGrade] = useState(1);
  const [link, setLink] = useState(d.link);
  return (
    <details className="et-print">
      <summary>Turno · {d.interaction ? "interação usada" : "interação disponível"}</summary>
      <fieldset disabled={disabled}>
        <p>{d.petAction}</p>
        <button
          onClick={() =>
            change((v) => ({
              ...v,
              interaction: false,
              reactions: 0,
              strike: 0,
              petAction: "",
              shareLeft: 0,
              sharedBy: [],
              accept: 0,
            }))
          }
        >
          Próximo turno
        </button>
        <label>
          Defesa · grau da magia
          <select value={grade} onChange={(e) => setGrade(+e.target.value)}>
            {grades.map((g, i) => (
              <option value={i} key={g}>
                {g}
              </option>
            ))}
          </select>
        </label>
        <p>
          Reações usadas · {d.reactions}. Registre aqui e pague a magia no grimório. A segunda reação
          exige Agilidade mental e soma 3 de Estresse.
        </p>
        {(["Magia", "Ataque"] as const).map((t) => (
          <button key={t} onClick={() => change((v) => reactTo(v, t, grade))}>
            Reagir a {t === "Magia" ? "magia" : "ataque comum"}
          </button>
        ))}
        {linked(d) && (
          <>
            <label>
              Sintonia · use o mesmo nome nos objetos vinculados
              <input maxLength={48} value={link} onChange={(e) => setLink(e.target.value)} />
            </label>
            <button
              disabled={link.trim() === d.link}
              onClick={() => change((v) => ({ ...v, link: link.trim(), accept: 0, shareLeft: 0 }))}
            >
              Atualizar sintonia
            </button>
            {d.link && (
              <label>
                Autorizar uma partilha até meu próximo turno
                <select
                  value={d.accept}
                  onChange={(e) => {
                    const accept = +e.target.value;
                    change((v) => ({ ...v, accept }));
                  }}
                >
                  <option value={0}>Não receber Estresse</option>
                  <option value={1}>Até 1 Estresse</option>
                  <option value={2}>Até 2 Estresse</option>
                </select>
              </label>
            )}
            <p>Disponível para dividir · {Math.min(d.shareLeft, d.stress)}</p>
          </>
        )}
      </fieldset>
    </details>
  );
}
export function Commands({ d, change }: Omit<ModuleProps, "disabled">) {
  const [action, setAction] = useState<Command>("Mover"),
    [dt, setDt] = useState(6),
    [distance, setDistance] = useState(1),
    [minutes, setMinutes] = useState(10);
  const allowed = commands.filter(
    (_, i) =>
      !i ||
      d.gifts.includes(
        [
          "",
          "Golpe simples",
          "Grimório compartilhado",
          "Grimório compartilhado",
          "Presença calmante",
          "Extensão de sentidos",
        ][i],
      ),
  );
  const current = allowed.includes(action) ? action : "Mover";
  const spell = current === "Trivial" || current === "Regular";
  return (
    <details className="et-print">
      <summary>Comandar · {d.interaction ? "interação usada" : "agir agora"}</summary>
      <label>
        Ação do familiar
        <select value={current} onChange={(e) => setAction(e.target.value as Command)}>
          {allowed.map((x) => (
            <option key={x}>{x}</option>
          ))}
        </select>
      </label>
      {current === "Golpe" && (
        <>
          <label>
            Distância em metros
            <input
              type="number"
              min={0}
              max={1}
              step={0.1}
              value={distance}
              onChange={(e) => setDistance(+e.target.value)}
            />
          </label>
          <label>
            Defesa do alvo
            <input type="number" min={1} value={dt} onChange={(e) => setDt(+e.target.value)} />
          </label>
          <p>O Mestre aplica o acerto pelo Escudo antes do próximo turno.</p>
        </>
      )}
      {current === "Sentidos" && (
        <label>
          Minutos adicionais · {d.senseMinutes} hoje
          <input type="number" min={1} value={minutes} onChange={(e) => setMinutes(+e.target.value)} />
        </label>
      )}
      {spell &&
        categories.map((k, i) => (
          <label key={k}>
            {labels[k]} compartilhada
            <select
              disabled={d.interaction}
              value={d.shared[i] || ""}
              onChange={(e) => {
                const term = e.target.value;
                change((v) => ({
                  ...v,
                  shared: categories.map((_, j) => (i === j ? term : v.shared[j] || "")),
                }));
              }}
            >
              <option value="">Selecionar…</option>
              {d[k].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
        ))}
      <button
        disabled={d.interaction || (current === "Acalmar" && d.calm)}
        onClick={() => {
          const faces = [Math.random(), Math.random()];
          change((v) => {
            let i = 0;
            return command(v, current, dt, current === "Sentidos" ? minutes : distance, () => faces[i++])
              .data;
          });
        }}
      >
        Usar interação · {current}
      </button>
      <output>{d.petAction}</output>
    </details>
  );
}
