import { useState } from "react";
import { CircleHelp, Eye, Skull } from "lucide-react";
import { GammaInline } from "./GammaInline";
import { criticalEffects, fearPlan, fearState, fearStep, type FearMode } from "./gammaFear";
import type { Attempt } from "./gamma";

type Options = {
  die: number;
  mode: FearMode;
  choose: (next: FearMode) => void;
  balance: number;
  receive?: (die: number) => void;
};
export function FearControl({ die, mode, choose, balance, receive }: Options) {
  const [help, toggle] = useState(false);
  const plan = fearPlan(die, mode);
  if (!die)
    return (
      <div className="fear-empty">
        <Eye size={17} />
        <strong>Pavor</strong>
        {receive && (
          <button onClick={() => receive(6)}>
            + Receber <GammaInline text="d6" />
          </button>
        )}
      </div>
    );
  return (
    <section className="fear-box" data-state={plan.bonus ? "gold" : "live"} aria-label="Pavor">
      <div className="fear-top">
        <GammaInline text={"d" + (plan.bonus || plan.die)} />
        <div>
          <strong>{plan.bonus ? "Pavor · + Bônus" : "Pavor"}</strong>
          <small>
            {mode === "control"
              ? "d" + die + " → d" + plan.die
              : plan.bonus
                ? "d" + die + " no teste"
                : "d" + die + " · Anula menores · 1 encerra"}
          </small>
        </div>
        {receive && (
          <div className="gx-steps">
            <button
              aria-label="Reduzir Pavor sem gastar PD"
              title="Corrigir um passo"
              disabled={die === 4}
              onClick={() => receive(fearStep(die, -1))}
            >
              −
            </button>
            <button aria-label="+ Passo" disabled={die === 20} onClick={() => receive(fearStep(die, 1))}>
              +
            </button>
            <button aria-label="Limpar Pavor" title="Limpar Pavor" onClick={() => receive(0)}>
              ×
            </button>
          </div>
        )}
        <button aria-label="Regra de Pavor" aria-expanded={help} onClick={() => toggle(!help)}>
          <CircleHelp size={17} />
        </button>
      </div>
      <div className="fear-modes">
        {(["control", "embrace"] as const).map((k) => {
          const cost = k === "control" ? 1 : 5;
          return (
            <button
              key={k}
              aria-pressed={mode === k}
              disabled={balance < cost && mode !== k}
              onClick={() => choose(mode === k ? "" : k)}
            >
              {k === "control" ? "Controlar" : "Abraçar"} (−{cost} PD)
            </button>
          );
        })}
      </div>
      {balance < 5 && <small>Abraçar requer 5 PD. {balance < 1 && "Controlar requer 1 PD."}</small>}
      {balance === 1 && <small role="status">Controlar deixa 0 PD. Risco de trauma.</small>}
      {mode && (
        <small role="status">Próximo teste · {plan.cost} PD ao rolar. Toque de novo para cancelar.</small>
      )}
      {help && (
        <aside>
          O Pavor anula faces menores que a dele. Se todas forem anuladas, o teste é uma falha crítica. Um 1
          encerra o Pavor. Controlar reduz um passo e Abraçar transforma o dado em bônus neste teste.
          {receive && <button onClick={() => receive(0)}>Encerrar Pavor</button>}
        </aside>
      )}
    </section>
  );
}
export function FearResult({
  r,
  rolls,
  discard,
  draw,
}: {
  r: Attempt;
  rolls: number[];
  discard: number;
  draw: () => void;
}) {
  const state = fearState(rolls, r.fear, discard);
  if (!r.fear && !r.fearBonus) return null;
  const waiting = rolls.length === 4 && discard < 0;
  const all = state === "all" && !waiting;
  const die = r.fearBonus || r.fearDie;
  const count = rolls.filter((v, i) => v < r.fear && i !== discard).length;
  return (
    <section className="fear-box" data-state={r.fearBonus ? "gold" : state} aria-live="polite">
      <div className="fear-top">
        {die && <GammaInline text={"d" + die} />}
        <div>
          <small>{r.fearBonus ? "Abraçando o Pavor" : "Pavor · face " + r.fear}</small>
          <strong>
            {r.fearBonus ? (
              "+ Bônus"
            ) : state === "won" ? (
              "Pavor vencido"
            ) : waiting ? (
              "Escolha o descarte"
            ) : all ? (
              <>
                <Skull size={17} /> Falha crítica (Pavor)
              </>
            ) : state === "safe" ? (
              "Não anulou nenhum"
            ) : count === 1 ? (
              "Anulou 1 dado"
            ) : (
              "Anulou " + count + " dados"
            )}
          </strong>
        </div>
      </div>
      {all &&
        (r.criticalDie ? (
          <p>
            1d8 · {r.criticalDie} — {criticalEffects[r.criticalDie - 1]}
            <small>Aplique o efeito com o Mestre.</small>
          </p>
        ) : (
          <button onClick={draw}>Rolar tabela 1d8</button>
        ))}
    </section>
  );
}
