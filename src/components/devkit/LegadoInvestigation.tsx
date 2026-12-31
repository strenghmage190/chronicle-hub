import { useState } from "react";
import { Clock3, RotateCcw } from "lucide-react";
import { getOrdemElementCutoutSrc, ORDEM_ELEMENT_INK_SYMBOLS } from "@/lib/systems/ordemAssets";
import { pool, resolve } from "./ordemRoll";
import { useStress } from "./stress";
import "./legado-investigation.css";

function InvestigationDie({ face }: { face?: number }) {
  return <svg viewBox="0 0 90 92" role="img" aria-label={face ? `Face ${face}` : "d20"}>
    <path d="M45 3 83 24V68L45 89 7 68V24Z" strokeWidth="2.5" />
    <path d="M7 24 45 16 83 24 72 67 45 89 18 67Z M7 68 18 67 45 16 72 67H18 M72 67 83 68 M45 3V16" />
    <text x="45" y="58" textAnchor="middle" style={{ fontSize: face ? 25 : 18 }}>{face ?? "d20"}</text>
  </svg>;
}

// Cena local com a regra opcional do PDF, pp. 196–197. A manifestação é uma prova de tinta, sem efeito mecânico.
export function LegadoInvestigation() {
  const [element, reveal] = useState("");
  const stress = useStress();
  const empty = stress === "Vazio";
  const [difficulty, setDifficulty] = useState(stress === "Alerta Crítico" ? "30" : "20");
  const dt = Number(difficulty);
  const valid = difficulty !== "" && Number.isSafeInteger(dt) && dt >= 0 && dt <= 999;
  const training = empty ? 0 : 5;
  const [trades, setTrades] = useState<number[]>([]);
  const [rolls, setRolls] = useState<number[]>([]);
  const dice = pool("legado", empty ? 0 : 3, training, trades.length);
  const result = rolls.length ? resolve(dice, rolls, dt) : null;
  const tone = getOrdemElementCutoutSrc(element, "light");
  const clue = stress === "Texto Longo" ? "Porta da estação de retransmissão abandonada de Santa Clara" : "Porta da estação";
  function reset() {
    setTrades([]);
    setRolls([]);
  }
  return <section className="rl-study" data-reveal={element} aria-label="Renascimento Legado · Investigação">
    <div className="rl-scene">
      <div className="rl-cover">
        <h4 aria-label="Renascimento Legado">
          <span aria-hidden="true">{"RENASCIMENTO".split("").map((letter, i) => <b key={i}>{letter}</b>)}</span>
          <em aria-hidden="true">Legado</em>
        </h4>
        <div className="rl-print">
          <div className="rl-image" aria-hidden="true">
            {tone && <i key={element} style={{ maskImage: `url("${tone}")` }} />}
          </div>
          <span>{clue} · 03h17</span>
        </div>
      </div>
      <div className="rl-test">
        <div className="rl-meta">Intelecto {empty ? 0 : 3} <label>DT
          <input type="number" inputMode="numeric" min={0} max={999} value={difficulty} readOnly={!!result}
            aria-invalid={!valid} onChange={e => setDifficulty(e.target.value)} />
        </label></div>
        <h5 className="font-display">Investigação</h5>
        <p>O relógio parou. Por que ainda dá para ouvir os ponteiros?</p>
        <div className="rl-dice" role="group" aria-label="Dados de Investigação">
          {(empty ? [1, 2] : [1, 2, 3]).map(id => {
            const traded = trades.includes(id);
            const index = id - 1 - trades.filter(n => n < id).length;
            const kept = result?.keptIndex === index;
            const tile = traded ? <strong>+3</strong> : <InvestigationDie face={rolls[index]} />;
            return result || empty || id === 1
              ? <div key={id} data-kept={!traded && kept}>{tile}
                  {traded ? "Trocado" : result ? kept ? "Usado" : "Descartado" : empty ? `Dado ${id}` : "Base"}
                </div>
              : <button type="button" key={id} aria-pressed={traded}
                  aria-label={traded ? `Devolver dado ${id}` : `Sacrificar dado ${id} por +3`}
                  onClick={() => setTrades(traded ? trades.filter(n => n !== id) : [...trades, id])}>
                  {tile}{traded ? "Devolver" : "Trocar +3"}
                </button>;
          })}
        </div>
        <div className="rl-slip" role="status" data-outcome={result?.outcome}>
          <div>{result ? result.outcome : empty ? "Menor dado" : "Maior dado"}
            <small>Perícia +{training} · Trocas +{dice.bonus - training}</small>
          </div>
          <b className="font-mono-num">{result
            ? `${rolls[result.keptIndex ?? 0]} + ${dice.bonus} = ${result.total}` : dice.formula}</b>
        </div>
        <div className="rl-actions">
          <button type="button" className="rl-roll" disabled={!valid} onClick={() => result ? reset()
            : setRolls(dice.faces.map(sides => 1 + Math.floor(Math.random() * sides)))}>
            {!valid ? "Informe a DT de 0 a 999" : result ? "Novo teste" : "Rolar Investigação"}
          </button>
          {!result && <button type="button" aria-label="Desfazer trocas" disabled={!trades.length} onClick={reset}><RotateCcw size={19} /></button>}
        </div>
      </div>
    </div>
    <div className="rl-inks" role="group" aria-label="Aparência da pista">
      {[["", ""], ...Object.entries(ORDEM_ELEMENT_INK_SYMBOLS)].map(([name, src]) =>
        <button type="button" key={name} aria-pressed={name === element} onClick={() => reveal(name)}>
          {src ? <i style={{ maskImage: `url("${src}")` }} /> : <Clock3 size={22} />}
          {name || "Original"}
        </button>)}
    </div>
    <div style={{ display: "flex", justifyContent: "flex-end", padding: "10px 16px", borderTop: "1px solid #2d2b28" }}>
      <a href="#renascimento-legado" style={{ color: "var(--rl-light)", fontWeight: 700, fontSize: 14, textUnderlineOffset: 4 }}>
        Abrir playtest completo
      </a>
    </div>
  </section>;
}
