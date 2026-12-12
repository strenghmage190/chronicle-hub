"use client";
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
  useItem,
  uses,
} from "@/lib/systems/etmosItems";

export type ModuleProps = { d: Etmos; change: (fn: (v: Etmos) => Etmos) => void; disabled: boolean };
function Project({ item, change, disabled }: { item: Enchantment } & Omit<ModuleProps, "d">) {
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
          {item.phrase} · {item.consumable ? "Consumível" : "Persistente"} · {item.sessions} sessões (
          {item.sessions * 3} h)
        </p>
        {done ? (
          <>
            {item.effect === "Refluxo Arcano" ? (
              <button aria-pressed={item.active} onClick={() => update((v) => useItem(v, item, 0))}>
                {item.active ? "Retirar" : "Equipar"} · −1 Estresse após magia não trivial
              </button>
            ) : (
              <>
                {(uses[item.effect] ?? [0]).map((cost, i) => (
                  <button
                    key={cost}
                    disabled={finite && !item.charges}
                    onClick={() => update((v) => useItem(v, item, cost))}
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
  return !!uses[item.effect];
}
export function Workshop({ d, change, disabled }: ModuleProps) {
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
  const persistent = ["Cornucópia", "Refluxo Arcano"].includes(effect);
  const vehicle = fixed || (!persistent && consumable);
  const valid = rank >= [1, 1, 2, 3, 3][grade] && !!d.specialty;
  return (
    <details className="et-print">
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
          {!rank ? (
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
                  !valid || !name.trim() || !phrase.trim() || !(effect || custom.trim()) || target < 1
                }
                onClick={() => {
                  const id = safeUuid();
                  change((v) => ({
                    ...v,
                    items: [
                      ...v.items,
                      draftItem(v, id, name, effect || custom, phrase, grade, vehicle, target, factors),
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
