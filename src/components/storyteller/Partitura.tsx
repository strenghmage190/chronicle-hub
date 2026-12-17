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
const effects: Record<string, string> = {
  Disparo: "Causa 3♦ de dano a um alvo.",
  "Corpo a corpo": "Causa 1♦ de dano a um alvo.",
  Afeição: "Cancela o próximo disparo.",
  Desarmar: "O alvo solta um equipamento.",
  Render: "Encerra o conflito com cobrança ou prisão.",
  "Fui pego!": "Remove a Pressão investida nas ativações do conflito.",
  Furto: "Retira um equipamento do grupo.",
  Advertência: "Causa 1♦ de dano a um alvo.",
  "Rajada das torres": "Causa 4♦ de dano. Agrava-se durante corrida ou escalada.",
  "Fogo cruzado": "Causa 2♦ a dois alvos ou 4♦ a um.",
  "Contra-ataque": "Retira 2 sucessos de um objetivo principal.",
  Avanço: "Concede 1 sucesso extra na travessia por uma rodada.",
  Pane: "Interrompe o sistema automático e as torres por duas rodadas.",
  Desabamento: "Abre uma entrada e aumenta a meta de fuga em 1.",
  "Névoa tóxica": "Causa 2♦ aos Infectados.",
  Vedação: "Reduz em 3 a meta de conter o vazamento.",
  "Porta de contenção": "Interdita o acesso a um setor.",
  Mordida: "Causa 3♦ a um alvo.",
  Garras: "Causa 2♦. Cada Adaptação extra inclui mais um alvo.",
  Fadiga: "Retira 1d12 até o repouso. Sem d12, a criatura foge.",
  Detritos: "Causa 1♦ a um alvo.",
  Submersão: "Recupere o fôlego na próxima ação ou sofra dano e penalidade.",
  Vazamento: "Acrescenta 1d6 à pilha até o fim da cena.",
  "Saída livre": "Reduz a meta de fuga em 1.",
  Rachadura: "Soma uma Pressão por rolagem a partir da próxima rodada.",
  Torrente: "Separa um Infectado do grupo. Próximo turno sofre 2♦, reduzidos por Adaptação.",
  "Rompimento parcial": "A água sobe. Agir exige Adaptação. Use uma vez.",
  Mecanismo: "Soma 2 sucessos para conter a represa.",
  Ativação: "Aumenta em uma Pressão o custo do rompimento total.",
  "Rompimento total": "Encerra o conflito e causa 6⬟ a todos na área.",
};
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
    <label data-die-type={["d6", "d10", "d12"].includes(label) ? label : undefined}>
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
            <span>
              {item.name}
              {Object.hasOwn(effects, item.name) && <small className="as-effect">{effects[item.name]}</small>}
            </span>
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
    [renaming, rename] = useState(false),
    [page, go] = useState(0),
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
      <div className="as-row as-score-title">
        {renaming ? (
          <input
            autoFocus
            aria-label="Título da partitura"
            value={s.name}
            onChange={(e) =>
              edit((x) => {
                x.name = e.target.value;
              })
            }
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === "Escape") rename(false);
            }}
          />
        ) : (
          <select
            aria-label="Exemplos de conflito"
            title={s.name}
            value=""
            onChange={(e) => {
              const index = Number(e.target.value);
              if (
                confirm("Carregar " + scenarios[index] + " para " + players + " em cena e zerar a rodada?")
              ) {
                save(score(index, players));
                go(0);
              }
            }}
          >
            <option value="" disabled hidden>
              {s.name || "Cena livre"}
            </option>
            {scenarios.map((v, i) => (
              <option key={v} value={i}>
                {v}
              </option>
            ))}
          </select>
        )}
        <button
          aria-label={renaming ? "Confirmar título" : "Editar título"}
          onClick={() => rename(!renaming)}
        >
          {renaming ? "✓" : "✎"}
        </button>
        <Counter label="Em cena" value={players} min={1} set={size} />
        <b className="font-mono-num" key={s.round}>Rodada {s.round}</b>
        <button data-side={s.gm ? "gm" : "players"} disabled={blocked} onClick={() => edit(advanceTurn)}>
          <span key={s.gm ? "gm" : "players"}><span className="as-turn-label">Turno · </span>{s.gm ? "Assimilador" : "Infectados"} →</span>
        </button>
      </div>
      <nav className="as-score-tabs" aria-label="Partes do conflito">
        {[
          "Tudo",
          "Ativações (" + s.actors[0].actions.length + ")",
          "Objetivos (" + s.goals.length + ")",
          "Ameaças (" + (s.actors.length - 1) + ")",
        ].map((t, i) => (
          <button
            key={i}
            aria-pressed={i === page}
            onClick={() => {
              go(i);
              if (i > 1) select(i === 3 ? "Ameaça" : "Principal");
            }}
          >
            {t}
          </button>
        ))}
      </nav>
      {blocked && (
        <p role="status">Confirme os descartes e invista toda Pressão e todo Sucesso para avançar.</p>
      )}
      <div hidden={page > 1} className="as-page">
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
      </div>
      <div className="as-page" hidden={page !== 0 && page !== 2}>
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
                    <button
                      aria-label={"Remover " + g.name}
                      onClick={() => edit((x) => x.goals.splice(i, 1))}
                    >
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
      </div>
      <div className="as-page" hidden={page !== 0 && page !== 3}>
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
      </div>
      <form
        hidden={page === 1}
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
          {(page === 3
            ? ["Ameaça"]
            : page === 2
              ? ["Principal", "Secundário"]
              : ["Principal", "Secundário", "Ameaça"]
          ).map((k) => (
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
