"use client";
import { vocabulary } from "@/lib/systems/etmosLexicon";
import { safeUuid } from "@/lib/utils";
import { useState } from "react";
import { grades, type Etmos, type Enchantment } from "@/lib/systems/etmos";
import {
  artisan,
  charges,
  complete,
  draftItem,
  preparation,
  quality,
  recipes,
  session,
  activateItem,
  uses,
  choices,
  receivedItem,
} from "@/lib/systems/etmosItems";

function Particle({ value, onChange }: { value: string; onChange: (s: string) => void }) {
  return (
    <label>
      Partícula vinculada
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Selecione…</option>
        {[...vocabulary.actions, ...vocabulary.objects, ...vocabulary.traits].map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
    </label>
  );
}
export type ModuleProps = { d: Etmos; change: (fn: (v: Etmos) => Etmos) => void; disabled: boolean };
function Project({ item, change, disabled }: { item: Enchantment } & Omit<ModuleProps, "d">) {
  const [echo, setEcho] = useState("");
  const [hours, setHours] = useState(24),
    [extra, setExtra] = useState(false),
    [confirmed, setConfirmed] = useState(false),
    [remove, setRemove] = useState(false);
  const done = complete(item),
    finite = item.consumable || charges.includes(item.effect);
  function update(fn: (d: Etmos) => Etmos) {
    change((v) => {
      const current = v.items.find((x) => x.id === item.id);
      if (
        !current ||
        Object.keys(item).some((k) => item[k as keyof Enchantment] !== current[k as keyof Enchantment])
      )
        throw Error("O item mudou. Confira o inventário.");
      return fn(v);
    });
  }
  return (
    <details className="et-print">
      <summary>
        {item.name} ·{" "}
        {done
          ? finite
            ? item.charges + " cargas"
            : "Pronto"
          : item.sessions
            ? preparation(item) + "/" + item.target + " PP"
            : "Em preparo"}
      </summary>
      <fieldset disabled={disabled}>
        <strong>{item.effect}</strong>
        <p>
          {item.phrase} · {item.consumable ? "Consumível" : "Persistente"}
          {!item.received && " · " + item.sessions + " sessões (" + item.sessions * 3 + " h)"}
        </p>
        {done ? (
          <>
            {item.effect === "Conjuração Partilhada" ? (
              <p>
                Defina a sintonia em Turno. O aliado autoriza o custo e o Mestre distribui pelo Escudo.
              </p>
            ) : item.effect === "Partícula Acrescida" ? (
              <p>{item.particle} · consome ao conjurar no grimório.</p>
            ) : item.effect === "Eco Particulado" ? (
              <>
                <Particle value={echo} onChange={setEcho} />
                <button
                  disabled={!echo}
                  onClick={() =>
                    update((v) => {
                      const next = activateItem(v, item, 3);
                      return {
                        ...next,
                        items: next.items.map((x) =>
                          x.effect === "Eco Particulado"
                            ? { ...x, particle: x.id === item.id ? echo : "" }
                            : x,
                        ),
                      };
                    })
                  }
                >
                  Copiar por 1 hora · +3 Estresse
                </button>
                {item.particle && (
                  <button
                    onClick={() =>
                      update((v) => ({
                        ...v,
                        items: v.items.map((x) => (x.id === item.id ? { ...x, particle: "" } : x)),
                      }))
                    }
                  >
                    Encerrar eco · {item.particle}
                  </button>
                )}
              </>
            ) : ["Proteção Ígnea", "Refluxo Arcano"].includes(item.effect) ? (
              <button aria-pressed={item.active} onClick={() => update((v) => activateItem(v, item, 0))}>
                {item.active ? "Retirar" : "Equipar"} ·{" "}
                {item.effect === "Proteção Ígnea"
                  ? "−2 Ferimentos de fogo"
                  : "−1 Estresse após magia não trivial"}
              </button>
            ) : (
              <>
                {choices(item.effect).map((cost, i) => (
                  <button
                    key={cost}
                    disabled={finite && !item.charges}
                    onClick={() => update((v) => activateItem(v, item, cost))}
                  >
                    {item.effect === "Psicometria"
                      ? i + 1 + " dia(s)"
                      : item.effect === "Cura Menor"
                        ? "Curar 1 Ferimento"
                        : item.effect === "Sorte Engarrafada"
                          ? "+3 Empenho"
                          : "Usar"}{" "}
                    · +{cost} Estresse
                  </button>
                ))}
                {item.effect === "Campo de Distorção Mágica" && (
                  <p>10 min · 10 m. Marque o campo na conjuração de quem estiver na área.</p>
                )}
                {!finite && !costKnown(item) && <p>Resolva o efeito e os custos com o Mestre.</p>}
              </>
            )}
          </>
        ) : (
          <>
            <output>
              Base {item.base} PP · meta {item.target} PP
            </output>
            {item.sessions > 0 && (
              <label>
                Horas desde a conclusão anterior
                <input
                  type="number"
                  min={3}
                  value={hours}
                  onChange={(e) => {
                    setHours(+e.target.value);
                    setConfirmed(false);
                  }}
                />
              </label>
            )}
            {hours > 24 && item.sessions > 0 && (
              <strong>Intervalo excedido. A próxima sessão reinicia o preparo.</strong>
            )}
            <label>
              <input type="checkbox" checked={extra} onChange={(e) => setExtra(e.target.checked)} /> Outra
              sessão hoje · +2 Estresse
            </label>
            <label>
              <input
                type="checkbox"
                checked={confirmed}
                onChange={(e) => setConfirmed(e.target.checked)}
              />{" "}
              Conjurei a mesma frase e já paguei o custo da magia
            </label>
            <button
              disabled={!confirmed || item.sessions >= 30 || hours < 3}
              onClick={() => {
                update((v) => session(v, item, hours, extra));
                setConfirmed(false);
              }}
            >
              Concluir 3 horas · {preparation({ ...item, sessions: hours > 24 ? 1 : item.sessions + 1 })}{" "}
              PP
            </button>
          </>
        )}
        {remove ? (
          <>
            <button
              onClick={() => update((v) => ({ ...v, items: v.items.filter((x) => x.id !== item.id) }))}
            >
              Confirmar descarte
            </button>
            <button onClick={() => setRemove(false)}>Manter</button>
          </>
        ) : (
          <button onClick={() => setRemove(true)}>Descartar item</button>
        )}
      </fieldset>
    </details>
  );
}
function costKnown(item: Enchantment) {
  return Object.hasOwn(uses, item.effect);
}
export function Workshop({ d, change, disabled }: ModuleProps) {
  const [received, setReceived] = useState(false),
    [particle, setParticle] = useState("");
  const [name, setName] = useState(""),
    [effect, setEffect] = useState(""),
    [custom, setCustom] = useState(""),
    [phrase, setPhrase] = useState(""),
    [grade, setGrade] = useState(1),
    [target, setTarget] = useState(5),
    [consumable, setVehicle] = useState(true),
    [factors, setFactors] = useState([1, 1, 2]);
  const rank = artisan(d),
    recipe = recipes.find((r) => r[0] === effect);
  const fixed = charges.includes(effect) && effect !== "Cornucópia";
  const persistent = [
    "Conjuração Partilhada",
    "Cornucópia",
    "Proteção Ígnea",
    "Eco Particulado",
    "Refluxo Arcano",
  ].includes(effect);
  const vehicle = fixed || (!persistent && consumable);
  const valid = rank >= [1, 1, 2, 3, 3][grade] && !!d.specialty;
  return (
    <details open className="et-print">
      <summary>Encantamentos · {d.items.length}</summary>
      {d.items.map((item) => (
        <Project key={item.id} {...{ item, change, disabled }} />
      ))}
      <details>
        <summary>Preparar item · Artesão {rank}/3</summary>
        <fieldset disabled={disabled}>
          <label>
            Encantamento
            <select
              value={effect}
              onChange={(e) => {
                const r = recipes.find((x) => x[0] === e.target.value);
                setEffect(e.target.value);
                setTarget(r?.[1] ?? 5);
                setGrade(!r || r[1] <= 5 ? 1 : r[1] <= 10 ? 2 : 3);
              }}
            >
              <option value="">Criação livre</option>
              {recipes.map(([key, pp]) => (
                <option key={key} value={key}>
                  {key} · {pp} PP
                </option>
              ))}
            </select>
          </label>
          {recipe ? (
            <p>Módulos · PDF p. {recipe[2]}</p>
          ) : (
            <label>
              Efeito
              <input value={custom} onChange={(e) => setCustom(e.target.value)} maxLength={100} />
            </label>
          )}
          {recipe && (
            <label>
              <input type="checkbox" checked={received} onChange={(e) => setReceived(e.target.checked)} />{" "}
              Item recebido em aventura
            </label>
          )}
          {effect === "Partícula Acrescida" && <Particle value={particle} onChange={setParticle} />}
          {received && recipe ? (
            <>
              <label>
                Nome do objeto
                <input maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
              </label>
              {!fixed && !persistent && (
                <label>
                  <input
                    type="checkbox"
                    checked={consumable}
                    onChange={(e) => setVehicle(e.target.checked)}
                  />{" "}
                  Consumível
                </label>
              )}
              <button
                disabled={!name.trim() || (effect === "Partícula Acrescida" && !particle)}
                onClick={() => {
                  const id = safeUuid();
                  change((v) => ({
                    ...v,
                    items: [...v.items, receivedItem(id, name, effect, vehicle, particle)],
                  }));
                  setName("");
                }}
              >
                Guardar item
              </button>
            </>
          ) : !rank ? (
            <p>Aprenda Artesão ou escolha a origem Mão na massa para fabricar.</p>
          ) : (
            <>
              <label>
                Especialização
                <select
                  value={d.specialty}
                  onChange={(e) => {
                    const specialty = e.target.value;
                    change((v) => ({ ...v, specialty }));
                  }}
                >
                  <option value="">Escolha…</option>
                  <option>Artífice</option>
                  <option>Alquimista</option>
                </select>
              </label>
              <label>
                Nome do objeto
                <input maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
              </label>
              <label>
                Veículo
                <select
                  disabled={fixed || persistent}
                  value={vehicle ? "Consumível" : "Persistente"}
                  onChange={(e) => setVehicle(e.target.value === "Consumível")}
                >
                  <option>Consumível</option>
                  <option>Persistente</option>
                </select>
              </label>
              {d.spells.length > 0 && (
                <label>
                  Do grimório
                  <select
                    value=""
                    onChange={(e) => {
                      const p = d.spells[+e.target.value];
                      setPhrase(p.words);
                      setGrade(p.grade);
                    }}
                  >
                    <option value="" disabled>
                      Selecionar frase…
                    </option>
                    {d.spells.map((p, i) => (
                      <option key={i} value={i}>
                        {p.words} · {p.intent}
                      </option>
                    ))}
                  </select>
                </label>
              )}
              <label>
                Frase de fabricação
                <input value={phrase} maxLength={120} onChange={(e) => setPhrase(e.target.value)} />
              </label>
              <label>
                Complexidade
                <select
                  value={grade}
                  onChange={(e) => {
                    const i = +e.target.value;
                    setGrade(i);
                    if (!recipe) setTarget([5, 5, 10, 15, 15][i]);
                  }}
                >
                  {grades.map((x, i) => (
                    <option value={i} key={x}>
                      {x}
                    </option>
                  ))}
                </select>
              </label>
              {Object.entries(quality).map(([k, terms], i) => (
                <label key={k}>
                  {k}
                  <select
                    value={factors[i]}
                    onChange={(e) => setFactors(factors.map((x, j) => (i === j ? +e.target.value : x)))}
                  >
                    {terms.map((t, j) => (
                      <option key={t} value={j}>
                        {t}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
              <label>
                Meta do Mestre · PP
                <input
                  type="number"
                  min={1}
                  value={target}
                  onChange={(e) => setTarget(+e.target.value)}
                />
              </label>
              {!valid && <p>Requer Artesão {[1, 1, 2, 3, 3][grade]} e especialização definida.</p>}
              <button
                className="et-mark"
                disabled={
                  (effect === "Partícula Acrescida" && !particle) ||
                  !valid ||
                  !name.trim() ||
                  !phrase.trim() ||
                  !(effect || custom.trim()) ||
                  target < 1
                }
                onClick={() => {
                  const id = safeUuid();
                  change((v) => ({
                    ...v,
                    items: [
                      ...v.items,
                      {
                        ...draftItem(
                          v,
                          id,
                          name,
                          effect || custom,
                          phrase,
                          grade,
                          vehicle,
                          target,
                          factors,
                        ),
                        particle: effect === "Partícula Acrescida" ? particle : "",
                      },
                    ],
                  }));
                  setName("");
                }}
              >
                Iniciar preparo
              </button>
            </>
          )}
        </fieldset>
      </details>
    </details>
  );
}
