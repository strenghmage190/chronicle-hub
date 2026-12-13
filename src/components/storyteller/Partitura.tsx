import { useState } from "react";
import {
  action,
  actor,
  advanceTurn,
  confirmHand,
  empty,
  invest,
  pending,
  rollActor,
  scenarios,
  score,
  symbols,
  type Actor,
  type Score,
} from "@/lib/systems/assimilacaoConflict";
import { RolledDie } from "../dice/assimilacao/AssimDie";
import { AssimilationGlyph } from "../dice/AssimilationGlyph";
export function Counter({
  label,
  value,
  set,
  min = 0,
  max = 99,
}: {
  label: string;
  value: number;
  set: (n: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <label>
      {label}{" "}
      <input
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(e) => set(Math.min(max, Math.max(min, Math.trunc(Number(e.target.value)))))}
      />
    </label>
  );
}
function Track({
  title,
  n,
  max,
  set,
}: {
  title: string;
  n: number;
  max: number;
  set: (value: number) => void;
}) {
  return (
    <div className="as-row">
      <span>{title}</span>
      <div
        className="chronicle-progress"
        role="progressbar"
        aria-label={title}
        aria-valuemin={0}
        aria-valuenow={n}
        aria-valuemax={max}
      >
        <div className="chronicle-progress-fill" style={{ width: (100 * n) / max + "%" }} />
      </div>
      <b>
        {n}/{max}
      </b>
      <button aria-label={"Diminuir " + title} disabled={!n} onClick={() => set(n - 1)}>
        −
      </button>
      <button aria-label={"Aumentar " + title} disabled={n >= max} onClick={() => set(n + 1)}>
        +
      </button>
    </div>
  );
}
function Instrument({
  a,
  gm,
  extra,
  change,
}: {
  a: Actor;
  gm: boolean;
  extra: number;
  change: (edit: (a: Actor) => void) => void;
}) {
  const [draft, set] = useState(action("", 1));
  const rolled = !!a.dice.length;
  return (
    <div className="as-sub">
      {a.target > 0 && (
        <Track
          title={a.name + " · Neutralização"}
          n={a.progress}
          max={a.target}
          set={(n) =>
            change((x) => {
              x.progress = n;
            })
          }
        />
      )}
      <div className="as-row">
        {a.pool.map((v, i) => (
          <Counter
            key={i}
            label={["d6", "d10", "d12"][i]}
            max={i === 2 ? 12 : 15}
            value={v}
            set={(n) =>
              change((x) => {
                x.pool[i] = n;
              })
            }
          />
        ))}
        {!!extra && <b>+{extra} d12</b>}
        <button
          className="as-primary"
          disabled={!gm || rolled || !a.pool.some(Boolean) || (!!a.target && a.progress >= a.target)}
          onClick={() => change((x) => rollActor(x, extra))}
        >
          Rolar {a.name}
        </button>
      </div>
      {rolled && (
        <div className="as-row assim-result-dice">
          {a.dice.map((die, i) => (
            <RolledDie
              key={i}
              index={i}
              die={die}
              disabled={a.locked}
              kept={!a.discard.includes(i)}
              toggle={() =>
                change((x) => {
                  if (x.discard.includes(i)) x.discard = x.discard.filter((j) => i !== j);
                  else if (x.discard.length < x.extra) x.discard.push(i);
                })
              }
            />
          ))}
          {!a.locked && (
            <button disabled={a.discard.length !== a.extra} onClick={() => change(confirmHand)}>
              Descartar {a.discard.length}/{a.extra}
            </button>
          )}
        </div>
      )}
      <div className="as-row">
        <h4>Ativações</h4>
        {symbols.map((k) => (
          <b key={k}>
            <AssimilationGlyph kind={k} />
            {a.balance[k]}
          </b>
        ))}
      </div>
      {a.actions.map((item, i) => {
        const full = symbols.every((k) => item.cost[k] === item.spent[k]);
        return (
          <div className="as-row" key={i}>
            <span>{item.name}</span>
            {symbols.map(
              (k) =>
                item.cost[k] > 0 && (
                  <button
                    key={k}
                    aria-label={"Investir " + k + " em " + item.name}
                    disabled={!a.balance[k] || item.spent[k] >= item.cost[k]}
                    onClick={() => change((x) => invest(x, i, k))}
                  >
                    <AssimilationGlyph kind={k} />
                    {item.spent[k]}/{item.cost[k]}
                  </button>
                ),
            )}
            {full ? (
              <button
                className="as-primary"
                onClick={() =>
                  change((x) => {
                    x.actions[i].spent = empty();
                  })
                }
              >
                Resolver
              </button>
            ) : (
              <button
                aria-label={"Remover " + item.name}
                disabled={symbols.some((k) => item.spent[k])}
                onClick={() => change((x) => x.actions.splice(i, 1))}
              >
                ×
              </button>
            )}
          </div>
        );
      })}
      <details>
        <summary>+ Ativação</summary>
        <form
          className="as-row"
          onSubmit={(e) => {
            e.preventDefault();
            change((x) => x.actions.push(draft));
            set(action("", 1));
          }}
        >
          <input
            aria-label="Ativação"
            placeholder="Nome e efeito"
            value={draft.name}
            onChange={(e) => set({ ...draft, name: e.target.value })}
          />
          {symbols.map((k) => (
            <Counter
              key={k}
              label={k}
              value={draft.cost[k]}
              set={(n) => set({ ...draft, cost: { ...draft.cost, [k]: n } })}
            />
          ))}
          <button disabled={!draft.name.trim() || !symbols.some((k) => draft.cost[k])}>Adicionar</button>
        </form>
      </details>
    </div>
  );
}
export function Partitura({
  scene: s,
  extra,
  count,
  save,
}: {
  scene: Score;
  extra: number;
  count: number;
  save: (s: Score) => void;
}) {
  const [players, size] = useState(Math.max(1, count)),
    [index, pick] = useState(0),
    [name, title] = useState(""),
    [target, cost] = useState(3),
    [kind, select] = useState("Principal");
  function edit(fn: (next: Score) => void) {
    const next = structuredClone(s);
    fn(next);
    save(next);
  }
  const blocked = s.actors.some(pending);
  return (
    <>
      <div className="as-row">
        <select aria-label="Exemplos de conflito" value={index} onChange={(e) => pick(+e.target.value)}>
          {scenarios.map((v, i) => (
            <option key={v} value={i}>
              {v}
            </option>
          ))}
        </select>
        <Counter label="Em cena" value={players} min={1} set={size} />
        <button
          onClick={() => {
            if (confirm("Substituir a partitura e zerar a rodada?")) save(score(index, players));
          }}
        >
          Carregar
        </button>
      </div>
      <div className="as-row">
        <input
          aria-label="Título da partitura"
          value={s.name}
          onChange={(e) =>
            edit((x) => {
              x.name = e.target.value;
            })
          }
        />
        <b>Rodada {s.round}</b>
        <button disabled={blocked} onClick={() => edit(advanceTurn)}>
          Turno · {s.gm ? "Assimilador" : "Infectados"} →
        </button>
      </div>
      {blocked && (
        <p role="status">Confirme os descartes e invista toda Pressão e todo Sucesso para avançar.</p>
      )}
      <label>
        Condicionantes
        <textarea
          rows={2}
          value={s.conditions}
          onChange={(e) =>
            edit((x) => {
              x.conditions = e.target.value;
            })
          }
        />
      </label>
      {!s.gm && <p>Registre sucessos nos objetivos. Passe o turno ao Assimilador para rolar.</p>}
      <Instrument gm={s.gm} extra={extra} a={s.actors[0]} change={(fn) => edit((x) => fn(x.actors[0]))} />
      {[false, true].map((sec) => (
        <div key={String(sec)}>
          <h4>{sec ? "Secundários" : "Objetivos principais"}</h4>
          {s.goals.map(
            (g, i) =>
              g.secondary === sec && (
                <div key={i} className="as-row">
                  <Track
                    title={g.name}
                    n={g.progress}
                    max={g.target}
                    set={(n) =>
                      edit((x) => {
                        x.goals[i].progress = n;
                      })
                    }
                  />
                  <button aria-label={"Remover " + g.name} onClick={() => edit((x) => x.goals.splice(i, 1))}>
                    ×
                  </button>
                </div>
              ),
          )}
        </div>
      ))}
      {s.goals.some((g) => !g.secondary && g.progress === g.target) && (
        <strong role="status">Objetivo principal atingido. Encerre a cena em Narrativa fluida.</strong>
      )}
      <h4>Ameaças autônomas</h4>
      {s.actors.map(
        (a, i) =>
          i > 0 && (
            <details key={i}>
              <summary>
                {a.name} · {a.progress}/{a.target}{" "}
                {pending(a) ? "· saldo pendente" : a.progress === a.target ? "· neutralizada" : ""}
              </summary>
              <Instrument gm={s.gm} extra={extra} a={a} change={(fn) => edit((x) => fn(x.actors[i]))} />
              <button disabled={pending(a)} onClick={() => edit((x) => x.actors.splice(i, 1))}>
                Remover ameaça
              </button>
            </details>
          ),
      )}
      <form
        className="as-row"
        onSubmit={(e) => {
          e.preventDefault();
          edit((x) => {
            if (kind === "Ameaça")
              x.actors.push(actor(name, [3, 0, 0], [action("Revés", 2), action("Brecha", 0, 2)], target));
            else x.goals.push({ name, target, secondary: kind === "Secundário", progress: 0 });
          });
          title("");
        }}
      >
        <select aria-label="Tipo de registro" value={kind} onChange={(e) => select(e.target.value)}>
          {["Principal", "Secundário", "Ameaça"].map((k) => (
            <option key={k}>{k}</option>
          ))}
        </select>
        <input
          placeholder="Nome"
          aria-label="Nome do objetivo ou ameaça"
          value={name}
          onChange={(e) => title(e.target.value)}
        />
        <Counter label="Meta" min={1} value={target} set={cost} />
        <button disabled={!name.trim()}>Adicionar</button>
      </form>
    </>
  );
}
