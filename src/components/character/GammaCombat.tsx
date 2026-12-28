import { Dices, Flag } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { advance } from "./gamma";
import { GammaTest, useGamma } from "./GammaPanel";

const actions = {
  "Defender-se": "Acrobacia + d6 contra o ataque. Contra corpo a corpo, também vale Luta.",
  Ajudar: "Escolha a perícia que descreve sua ajuda. Para ajudar com uma relação, abra Caso.",
  Fintar:
    "Enganação contra Intuição. Se vencer, +2 passos no próximo ataque contra esse alvo até o fim da próxima rodada.",
  Mirar:
    "Escolha um alvo visível ao alcance. Na próxima rodada, adicione d6 ao ataque à distância contra ele.",
  Manobras: "Ataque oposto a Acrobacia ou Luta. Se o alvo também atacar você, compare os ataques.",
};
type Action = keyof typeof actions;
type Check = { action: string; skill: string; extraDie?: number };

export function GammaCombat() {
  const { g, m, save, busy, scene } = useGamma()!;
  const confirmation = useRef<HTMLDialogElement>(null);
  const [resume, setResume] = useState(false);
  const expiring = m.effects.filter((effect) => effect.scene);
  const [phase, select] = useState("Geral");
  const [spent, mark] = useState(false);
  const [action, choose] = useState<Action>();
  const [test, roll] = useState<Check>();
  const [aim, target] = useState({ round: 0, name: "" });
  useEffect(() => {
    select("Geral");
    mark(false);
    choose(undefined);
  }, [g.round]);
  const [maneuver, pick] = useState("Agarrar");
  const blocked = busy || !!g.pending;
  return (
    <section className="gx gx-round" aria-label="Rodada de combate">
      <div className="gx-turn">
        <strong><small>Cena {g.scene}</small>Rodada {g.round}</strong>
        <button title="Marcador local desta rodada" aria-pressed={spent} onClick={() => mark(!spent)}>
          Ação · {spent ? "Gasta" : "Disponível"}
        </button>
        <button
          disabled={blocked}
          title="Avançar a rodada e renovar Prontidão"
          onClick={() => save(advance(g, "rodada"))}
        >
          Fim da rodada
        </button>
        <button className="gx-end" disabled={blocked} onClick={() => confirmation.current?.showModal()}>
          <Flag size={15} aria-hidden /> Encerrar cena
        </button>
      </div>
      <dialog ref={confirmation} className="gx gx-dialog gx-end-scene" aria-label="Encerrar cena">
        <header>Encerrar cena {g.scene}?</header>
        <p>A cena {g.scene + 1} começa na rodada 1. Só esta ficha será alterada.</p>
        <ul>
          {g.impulse > 0 && <li>Ímpeto · {g.impulse} → 0</li>}
          {g.analysis > 0 && <li>Análise · {g.analysis} → 0</li>}
          {g.raised && <li>Fim do aumento de atributo</li>}
          {expiring.map((effect, i) => <li key={i}>Remover · {effect.name}</li>)}
          {m.activePowers.length > 0 && <li>Poderes ativos · {m.activePowers.length} → 0</li>}
          <li>Reiniciar ações e testes de lesão e trauma</li>
        </ul>
        <p>O Pavor e as condições sem prazo de cena permanecem.</p>
        <footer>
          <button onClick={() => confirmation.current?.close()}>Cancelar</button>
          <button className="gx-apply" disabled={blocked} onClick={() => {
            confirmation.current?.close();
            scene(false);
          }}>Confirmar encerramento</button>
        </footer>
      </dialog>
      {g.pending && (
        <div className="gx-interrupted">
          <p>Conclua o teste de {g.pending.name} para rolar de novo ou avançar a rodada.</p>
          <button disabled={busy} onClick={() => setResume(true)}>
            <Dices size={17} aria-hidden /> Retomar teste
          </button>
          {resume && <GammaTest close={() => setResume(false)} />}
        </div>
      )}
      <div className="gx-phases" aria-label="Fases da rodada">
        {["Geral", "Distância", "Corpo a corpo"].map((p) => (
          <button key={p} aria-pressed={phase === p} onClick={() => select(p)}>
            {p}
          </button>
        ))}
      </div>
      <div className="gx-moves">
        {(Object.keys(actions) as Action[]).map((a) => (
          <button key={a} aria-expanded={action === a} onClick={() => choose(action === a ? undefined : a)}>
            {a}
          </button>
        ))}
      </div>
      {aim.round + 1 === g.round && aim.name && (
        <button
          disabled={blocked}
          onClick={() => roll({ action: "Mirar · " + aim.name, skill: "Pontaria", extraDie: 6 })}
        >
          <Dices size={16} aria-hidden /> Pontaria + d6 · {aim.name}
        </button>
      )}
      {action && (
        <div className="gx-tactic">
          <p>{actions[action]}</p>
          {action === "Defender-se" &&
            ["Acrobacia", "Luta"].map((skill) => (
              <button key={skill} disabled={blocked} onClick={() => roll({ action, skill, extraDie: 6 })}>
                <Dices size={16} aria-hidden /> {skill} + d6
              </button>
            ))}
          {action === "Fintar" && (
            <button disabled={blocked} onClick={() => roll({ action, skill: "Enganação" })}>
              <Dices size={16} aria-hidden /> Rolar Enganação
            </button>
          )}
          {action === "Ajudar" &&
            ["Enganação", "Intimidar", "Pontaria"].map((skill) => (
              <button key={skill} disabled={blocked} onClick={() => roll({ action, skill })}>
                <Dices size={16} aria-hidden /> {skill}
              </button>
            ))}
          {action === "Mirar" && (
            <label>
              Alvo da próxima rodada
              <input
                maxLength={60}
                value={aim.round === g.round ? aim.name : ""}
                onChange={(e) => target({ round: g.round, name: e.target.value })}
              />
            </label>
          )}
          {action === "Manobras" && (
            <>
              <select aria-label="Manobra" value={maneuver} onChange={(e) => pick(e.target.value)}>
                {["Agarrar", "Derrubar", "Desarmar", "Empurrar", "Quebrar"].map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
              <button disabled={blocked} onClick={() => roll({ action: maneuver, skill: "Luta" })}>
                <Dices size={16} aria-hidden /> Rolar Luta
              </button>
            </>
          )}
        </div>
      )}
      {test && (
        <GammaTest
          {...test}
          attribute={["Enganação", "Intimidar"].includes(test.skill) ? "emo" : "fis"}
          close={() => roll(undefined)}
        />
      )}
    </section>
  );
}
