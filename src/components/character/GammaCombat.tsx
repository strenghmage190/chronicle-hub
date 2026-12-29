import {actionsLeft} from "./gammaProfiles";
import { Dices, Flag } from "lucide-react";
import { useEffect, useState } from "react";
import { advance, skills } from "./gamma";
import { GammaTest, useGamma } from "./GammaPanel";

const actions = {
  "Defender-se": "Acrobacia + d6 contra o ataque. Contra corpo a corpo, também vale Luta.",
  Ajudar: "Escolha a perícia que descreve sua ajuda. Para ajudar com uma relação, abra Caso.",
  Fintar:
    "Enganação contra Intuição. Se vencer, +2 passos no próximo ataque contra esse alvo até o fim da próxima rodada.",
  Mirar: "Escolha um alvo visível ao alcance. Na próxima rodada, adicione d6 ao ataque à distância contra ele.",
  Manobras: "Ataque oposto a Acrobacia ou Luta. Se o alvo também atacar você, compare os ataques.",
};
type Action = keyof typeof actions;
type Check = { action: string; skill: string; extraDie?: number };

export function GammaCombat() {
  const { g, save, busy, scene, value } = useGamma()!;
  const [resume, setResume] = useState(false);
  const [phase, select] = useState("Geral");
  const remaining = actionsLeft(g);
  const [action, choose] = useState<Action>();
  const [test, setTest] = useState<Check>();
  function roll(check: Check) {
    setTest(check);
    setResume(!!g.pending);
  }
  function close() {
    setTest(undefined);
    setResume(false);
  }
  const [aim, target] = useState({ round: 0, name: "" });
  useEffect(() => {
    select("Geral");
    choose(undefined);
  }, [g.round]);
  const [helpSkill, setHelpSkill] = useState("");
  const [maneuver, pick] = useState("Agarrar");
  const blocked = busy || !!g.pending;
  return (
    <section className="gx gx-round" aria-label="Rodada de combate">
      <div className="gx-turn">
        <strong>
          <small>Cena {g.scene}</small>Rodada {g.round}
        </strong>
        <button title={remaining ? "Marcar uma ação como gasta" : "Restaurar uma ação"} disabled={busy} aria-pressed={!remaining} onClick={() => save({actionsUsed: g.actionsUsed + (remaining ? 1 : -1)})}>
          Ação · {remaining === 2 ? "2 disponíveis" : remaining ? "Disponível" : "Gasta"}
        </button>
        <button
          disabled={blocked}
          title="Avançar a rodada e renovar Prontidão"
          onClick={() => save(advance(g, "rodada"))}
        >
          Fim da rodada
        </button>
        <button className="gx-end" disabled={blocked} onClick={() => scene(false)}>
          <Flag size={15} aria-hidden /> Encerrar cena
        </button>
      </div>
      {g.pending && (
        <div className="gx-interrupted">
          <p>Teste de {g.pending.name} pendente. Escolha a próxima rolagem ou retome o teste.</p>
          <button disabled={busy} onClick={() => setResume(true)}>
            <Dices size={17} aria-hidden /> Retomar teste
          </button>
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
          disabled={busy}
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
              <button key={skill} disabled={busy} onClick={() => roll({ action, skill, extraDie: 6 })}>
                <Dices size={16} aria-hidden /> {skill} + d6
              </button>
            ))}
          {action === "Fintar" && (
            <button disabled={busy} onClick={() => roll({ action, skill: "Enganação" })}>
              <Dices size={16} aria-hidden /> Rolar Enganação
            </button>
          )}
          {action === "Ajudar" &&
            g.vocation !== "Mentor" &&
            ["Enganação", "Intimidar", "Pontaria"].map((skill) => (
              <button key={skill} disabled={busy} onClick={() => roll({ action, skill })}>
                <Dices size={16} aria-hidden /> {skill}
              </button>
            ))}
          {action === "Ajudar" && g.vocation === "Mentor" && (
            <label>
              Mentor · perícia usada na ajuda
              <select value={helpSkill} onChange={(e) => setHelpSkill(e.target.value)}>
                <option value="">Escolher perícia treinada</option>
                {skills
                  .filter((s) => value(s.name) >= 6)
                  .map((s) => (
                    <option key={s.name} value={s.name}>
                      {s.name} · d{value(s.name)}
                    </option>
                  ))}
              </select>
              <button
                disabled={busy || !helpSkill || value(helpSkill) < 6}
                onClick={() => roll({ action, skill: helpSkill })}
              >
                Testar ajuda · DT 7
              </button>
            </label>
          )}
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
              <button disabled={busy} onClick={() => roll({ action: maneuver, skill: "Luta" })}>
                <Dices size={16} aria-hidden /> Rolar Luta
              </button>
            </>
          )}
        </div>
      )}
      {resume && g.pending ? (
        <GammaTest
          key={g.pending.id}
          nextSkill={test?.skill}
          close={close}
          onResolved={() => setResume(false)}
        />
      ) : (
        test && (
          <GammaTest
            {...test}
            action={test.action + " · " + test.skill}
            attribute={skills.find((s) => s.name === test.skill)?.attr ?? "fis"}
            close={close}
          />
        )
      )}
    </section>
  );
}
