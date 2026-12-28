import { GammaInline } from "./GammaInline";
import { useState } from "react";
import { CircleHelp, SlidersHorizontal, Plus, Minus, RotateCcw } from "lucide-react";
import { attributes } from "./gamma";
import { useGamma } from "./GammaPanel";

function Seal({ role }: { role: string }) {
  return (
    <svg className="gp-seal" viewBox="0 0 100 100" fill="none" stroke="currentColor" aria-hidden>
      <circle cx="50" cy="50" r="43" strokeDasharray="2 4" />
      <circle cx="50" cy="50" r="38" strokeWidth=".8" />
      <path d="M50 1 99 50 50 99 1 50Z M16 16 84 84 M84 16 16 84" opacity=".48" />
      <path d="M50 1v17m0 64v17M1 50h17m64 0h17" strokeWidth="2" />
      <g strokeWidth="2.5" strokeLinejoin="round">
        {role === "Analista" ? (
          <>
            <path d="M19 50Q50 10 81 50Q50 90 19 50ZM29 64 50 21 71 64Z" />
            <circle cx="50" cy="50" r="13" />
            <path fill="currentColor" d="m50 43 5 7-5 7-5-7Z" />
          </>
        ) : role === "Executor" ? (
          <path d="M53 16 26 55 47 50 39 84 76 39 54 44 68 20ZM23 69 34 61M71 31 79 24" />
        ) : (
          <>
            <path d="m50 19 24 12v17Q72 66 50 81 28 66 26 48V31Z M33 46Q50 25 67 46 50 67 33 46Z" />
            <circle cx="50" cy="46" r="6" fill="currentColor" />
            <path d="M50 57v13" />
          </>
        )}
      </g>
    </svg>
  );
}
export function GammaProfile() {
  const { m, g, save, busy, values, armImpulse, setImpulse } = useGamma()!;
  const [panel, open] = useState("");
  const [attr, choose] = useState("fis");
  const role = m.identity.role,
    a = role === "Analista",
    x = role === "Executor",
    v = role === "Vigilante";
  if (!a && !x && !v) return <p>Escolha o perfil na identidade para liberar a habilidade.</p>;
  const max = a ? 4 : x ? 3 : 1;
  const available = !g.readyUsed && m.pd + g.tempPD >= 2;
  const count = a ? g.analysis : x ? g.impulse : Number(available);
  const title = a ? "Análise" : x ? "Ímpeto" : "Prontidão";
  const gain = !!g.last?.outcome.startsWith("Falha") && !g.last.claimed;
  const adjust = (n: number) => save(a ? { analysis: n } : { impulse: n });
  const toggle = (s: string) => open(panel === s ? "" : s);
  return (
    <section className="gp" aria-label={title} data-profile={role}>
      <Seal role={role} />
      <div className="gp-heading">
        <small>
          {role} · {v ? "Rodada " + g.round : "Cena " + g.scene}
        </small>
        <h3>{title}</h3>
      </div>
      <div className="gp-tools">
        {!v && (
          <button
            title="Ajustar contador"
            aria-label="Ajustar contador"
            aria-expanded={panel === "edit"}
            onClick={() => toggle("edit")}
          >
            <SlidersHorizontal size={17} />
          </button>
        )}
        <button
          title="Como usar"
          aria-label={"Como usar " + title}
          aria-expanded={panel === "info"}
          onClick={() => toggle("info")}
        >
          <CircleHelp size={19} />
        </button>
      </div>
      <div className="gp-track" aria-live="polite">
        {v ? (
          <i aria-hidden data-lit={available} />
        ) : (
          Array.from({ length: max }, (_, i) => {
            const next = count === i + 1 ? i : i + 1;
            return (
              <button
                key={i}
                aria-label={title + " · ajustar para " + next}
                title={"Ajustar contador para " + next}
                disabled={busy || !!g.pending}
                aria-pressed={i < count}
                onClick={() => adjust(next)}
              >
                <i aria-hidden data-lit={i < count} />
              </button>
            );
          })
        )}
        <b>
          {v ? (g.readyUsed ? "Usada" : available ? "Disponível" : "PD insuficientes") : count + " / " + max}
        </b>
      </div>
      <div className="gp-action">
        {a && (
          <button
            disabled={busy || !!g.pending || count === max}
            onClick={() => adjust(Math.min(max, count + 2))}
          >
            {count === max ? "Análise completa" : "Analisar (+" + Math.min(2, max - count) + ")"}
          </button>
        )}
        {x && (
          <button
            disabled={busy || !!g.pending || (!gain && count < 3)}
            onClick={() =>
              count === 3
                ? toggle("raise")
                : g.last && save({ impulse: count + 1, last: { ...g.last, relevant: true, claimed: true } })
            }
          >
            {count === 3 ? "Gastar 3 · +1 passo" : "+1 Ímpeto (falha)"}
          </button>
        )}
        {v && (
          <span>
            <RotateCcw size={15} /> 2 PD por reação
          </span>
        )}
        <small>{a ? "1 ação" : x ? (count === 3 ? "3 espaços" : "Após falhar") : "Uma vez por rodada"}</small>
      </div>
      <p>
        {a ? (
          "Após rolar, gaste 1 marcador para ajustar uma face em ±1."
        ) : x ? (
          <GammaInline text="Gaste 1 espaço para +d4 no teste ou 3 para elevar um atributo." />
        ) : (
          "Rerrole um dado diferente de 1, seu ou de um aliado em alcance curto."
        )}
      </p>
      {x && count > 0 && (
        <button
          className="gx-arm"
          aria-pressed={armImpulse}
          disabled={busy || !!g.pending}
          onClick={() => setImpulse?.(!armImpulse)}
        >
          {armImpulse ? "Cancelar +d4 no próximo teste" : "Gastar 1 · +d4 no próximo teste"}
        </button>
      )}
      {x && g.raised && <p>{attributes[g.raised as keyof typeof attributes]} +1 passo nesta cena</p>}
      {panel === "info" && (
        <aside>
          {a
            ? "Acumule até quatro marcadores. Use os controles − e + na rolagem antes de publicar. O saldo expira no fim da cena."
            : x
              ? "Cada falha relevante concede um espaço. Marque Ímpeto na preparação do teste para usar o d4. O saldo e o aumento expiram no fim da cena."
              : "Mantenha a nova face mesmo se for menor. Para ajudar outro agente, abra Ajuda entre agentes em Caso."}
        </aside>
      )}
      {panel === "edit" && (
        <aside>
          Ajustar contador{" "}
          <button
            aria-label="Diminuir saldo"
            disabled={busy || !!g.pending || !count}
            onClick={() => adjust(count - 1)}
          >
            <Minus size={16} />
          </button>
          {count}
          <button
            aria-label="Aumentar saldo"
            disabled={busy || !!g.pending || count === max}
            onClick={() => adjust(count + 1)}
          >
            <Plus size={16} />
          </button>
        </aside>
      )}
      {panel === "raise" && count === 3 && (
        <aside>
          <select aria-label="Elevar atributo" value={attr} onChange={(e) => choose(e.target.value)}>
            {Object.entries(attributes).map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </select>
          <button
            disabled={busy || !!g.pending || !!g.raised || (values[attr] ?? 4) >= 12}
            onClick={() => save({ raised: attr, impulse: 0 })}
          >
            Elevar (3)
          </button>
        </aside>
      )}
    </section>
  );
}
