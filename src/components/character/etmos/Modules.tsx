"use client";
import { useState } from "react";
import { attributes } from "@/lib/systems/etmos";
import { labels, vocabulary } from "@/lib/systems/etmosLexicon";
import {
  alive,
  categories,
  gifts,
  pact,
  petAttribute,
  petLimit,
  phase,
  soothe,
  stages,
  study,
  totemic,
} from "@/lib/systems/etmosModules";
import type { ModuleProps } from "./Workshop";

export function Familiar({ d, change, disabled }: ModuleProps) {
  const [name, setName] = useState(d.familiar),
    [bond, setBond] = useState(d.bond),
    [choices, setChoices] = useState(d.gifts),
    [breaking, setBreaking] = useState(false);
  const [source, setSource] = useState("");
  return (
    <details className="et-print">
      <summary>Familiar · {d.familiar || "Firmar pacto"}</summary>
      <fieldset disabled={disabled}>
        {d.familiar && (
          <>
            <strong>
              Força {d.bond} · {alive(d) ? "Vínculo ativo" : "Alma conservada"}
            </strong>
            <p>{attributes.map((k) => k + " " + petAttribute(d, k)).join(" · ")} · até Regular</p>
            <p>
              {d.gifts.join(" · ")}
              {totemic(d) ? " · Totem 2 disponível" : ""}
            </p>
            {alive(d) ? (
              <>
                <label>
                  Fonte do ferimento
                  <select value={source} onChange={(e) => setSource(e.target.value)}>
                    <option value="">Comum</option>
                    {["Fogo", "Gelo", "Veneno", "Ácido", "Eletricidade"].map((k) => (
                      <option key={k}>{k}</option>
                    ))}
                  </select>
                </label>
                {(["petDamage", "petStress"] as const).map((k) => (
                  <div className="et-row" key={k}>
                    <span>
                      {k === "petDamage" ? "Ferimentos" : "Estresse"} {d[k]}/
                      {k === "petDamage" ? petLimit(d) : 2}
                    </span>
                    {[-1, 1].map((n) => (
                      <button
                        key={n}
                        disabled={
                          (n === -1 && !d[k]) ||
                          (n === 1 && k === "petDamage" && d.gifts.includes("Resistência · " + source))
                        }
                        onClick={() => change((v) => ({ ...v, [k]: Math.max(0, v[k] + n) }))}
                      >
                        {n === 1 ? "+1" : "−1"}
                      </button>
                    ))}
                  </div>
                ))}
                {d.gifts.includes("Presença calmante") && (
                  <button disabled={d.calm || !d.stress} onClick={() => change(soothe)}>
                    Presença calmante · −3 Estresse
                  </button>
                )}
              </>
            ) : (
              <>
                {d.gifts.includes("Reinvocação espontânea") && <p>Retorno em {3 - d.petDays} dia(s)</p>}
                <button onClick={() => change((v) => ({ ...v, petDamage: 0, petDays: 0 }))}>
                  Confirmar retorno por magia
                </button>
              </>
            )}
          </>
        )}
        <details>
          <summary>{d.familiar ? "Rever pacto" : "Novo pacto"}</summary>
          <label>
            Nome do familiar
            <input maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label>
            Força do pacto
            <select value={bond} onChange={(e) => setBond(+e.target.value)}>
              {[1, 2, 3, 4].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          {Array.from({ length: Math.min(6, bond + 2) }, (_, i) => (
            <label key={i}>
              Aptidão {i + 1}
              <select
                value={choices[i] || ""}
                onChange={(e) => {
                  const next = choices.slice();
                  next[i] = e.target.value;
                  setChoices(next);
                }}
              >
                <option value="">Escolha…</option>
                {gifts.map((g) => (
                  <option
                    key={g}
                    disabled={
                      choices.slice(0, bond + 2).includes(g) &&
                      choices[i] !== g &&
                      !g.startsWith("Treinado")
                    }
                  >
                    {g}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <button
            onClick={() =>
              change((v) =>
                pact(
                  v,
                  name,
                  bond,
                  Array.from({ length: bond + 2 }, (_, i) => choices[i] || ""),
                ),
              )
            }
          >
            Selar pacto
          </button>
          {d.familiar && (
            <button
              onClick={() => {
                if (!breaking) return setBreaking(true);
                change((v) => ({
                  ...v,
                  familiar: "",
                  bond: 1,
                  gifts: [],
                  petDamage: 0,
                  petStress: 0,
                  petDays: 0,
                }));
                setBreaking(false);
              }}
            >
              {breaking ? "Confirmar ruptura" : "Romper pacto"}
            </button>
          )}
        </details>
      </fieldset>
    </details>
  );
}

export function Study({ d, disabled, change, check }: ModuleProps & { check: () => void }) {
  const index = phase(d);
  const [cancel, setCancel] = useState(false);
  return (
    <details className="et-print">
      <summary>Aprendizado · {d.studying || "Nova partícula"}</summary>
      <fieldset disabled={disabled}>
        {!d.studying ? (
          <label>
            Partícula em estudo
            <select
              value=""
              onChange={(e) => {
                const studying = e.target.value;
                change((v) => ({ ...v, studying, evidence: [] }));
              }}
            >
              <option disabled value="">
                Escolher…
              </option>
              {categories.map((k) => (
                <optgroup key={k} label={labels[k]}>
                  {vocabulary[k]
                    .filter((t) => !d[k].includes(t))
                    .map((t) => (
                      <option key={t}>{t}</option>
                    ))}
                </optgroup>
              ))}
            </select>
          </label>
        ) : (
          <>
            <strong>
              {["Ouvir", "Compreender", "Falar"][index]} · marque {[1, 3, 2][index]}
            </strong>
            {stages[index]?.map((step) => (
              <button
                key={step}
                disabled={d.evidence.includes(step)}
                onClick={() => change((v) => study(v, step))}
              >
                {d.evidence.includes(step) ? "✓ " : ""}
                {step}
              </button>
            ))}
            <p>Usar a partícula em estudo triplica o Estresse. Confirme cada descoberta com o Mestre.</p>
            <button onClick={check}>Teste opcional · Mente DT 12</button>
            <button
              onClick={() => {
                if (!cancel) return setCancel(true);
                change((v) => ({ ...v, studying: "", evidence: [] }));
                setCancel(false);
              }}
            >
              {cancel ? "Confirmar perda das etapas" : "Abandonar estudo"}
            </button>
          </>
        )}
      </fieldset>
    </details>
  );
}
