"use client";
import { useState } from "react";
import { Copy, Plus, Trash2 } from "lucide-react";
import {
  ENCOUNTER_MULTIPLIERS,
  PLAYER_SHEETS,
  type SimulationConfig,
  type SimulationResult,
} from "../../../../packages/beyonders-sheet/balance";
import type { Enemy } from "@/lib/systems/beyondersEnemy";
import type { StressTestPlayer } from "@/lib/firebase/beyondersParty";
import { useStressTestRunner } from "./useStressTestRunner";

const terrainLabels = {
  default: "Padrão",
  water: "Água",
  darkness: "Escuridão",
  spirit: "Espiritual",
  closed: "Espaço fechado",
};
const zones = {
  melee: "Corpo a corpo",
  ranged: "À distância",
  sniper: "Atirador",
};
const logs = {
  medianCombatLog: "Combate mediano",
  bestCombatLog: "Melhor caso",
  worstCombatLog: "Pior caso",
} as const;
type Zone = keyof typeof zones;
function Results({ r }: { r: SimulationResult }) {
  const [log, setLog] = useState<keyof typeof logs>("medianCombatLog");
  const drain = r.diagnosis.resourceDrain;
  const metrics = {
    "Rodadas até a derrota da ameaça (TTK)":
      r.ttk.mean +
      " em média · mediana " +
      r.ttk.median +
      " · intervalo " +
      r.ttk.min +
      "–" +
      r.ttk.max,
    "Derrota total do grupo (TPK)": r.tpkRate + "%",
    "Sobrevivência individual": r.survivorRate + "%",
    "Acerto dos jogadores": r.hitRate.playerVsCreature + "%",
    "Acerto das criaturas": r.hitRate.creatureVsPlayer + "%",
    "Dano médio por rodada":
      r.avgDamagePerRound.playersTotal +
      " do grupo · " +
      r.avgDamagePerRound.creature +
      " das criaturas",
    "Dreno médio de PE":
      drain.avgPeAbsolute +
      " PE · " +
      drain.avgPeSpentPct +
      "% da reserva máxima",
    "Desgaste de sanidade":
      drain.avgSanityLostPct + " de corrupção média por personagem",
  };
  return (
    <section className="space-y-4" aria-label="Resultado da simulação">
      <header className="rounded-lg bg-[var(--bg-surface-elevated)] p-4">
        <h3>Veredito · {r.balance.label}</h3>
        <p>{r.balance.description}</p>
        <small>{r.iterations} simulações</small>
      </header>
      <dl className="grid gap-3 sm:grid-cols-2">
        {Object.entries(metrics).map(([k, v]) => (
          <div key={k}>
            <dt className="text-[var(--text-secondary)]">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <section>
        <h4>Distribuição de TTK</h4>
        {r.ttkDistribution.map((b) => (
          <div
            key={b.label}
            className="grid grid-cols-[6rem_1fr_7rem] items-center gap-2"
          >
            <span>{b.label}</span>
            <div
              role="progressbar"
              aria-label={b.label}
              aria-valuenow={b.percentage}
              aria-valuemin={0}
              aria-valuemax={100}
              className="chronicle-progress"
            >
              <span
                className="chronicle-progress-fill"
                style={{ width: `${Math.min(100, Math.max(0, b.percentage))}%` }}
              />
            </div>
            <span>
              {b.percentage}% ({b.count})
            </span>
          </div>
        ))}
      </section>
      <section>
        <h4>Resumo por jogador</h4>
        <div className="overflow-x-auto">
          <table>
            <thead>
              <tr>
                {[
                  "Personagem",
                  "Caminho",
                  "Dano",
                  "Cura",
                  "PE gasto",
                  "PV restantes",
                  "Sobrevivência",
                  "Corrupção",
                ].map((t) => (
                  <th key={t}>{t}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {r.diagnosis.groupSummary?.map((p, i) => (
                <tr key={i}>
                  {[
                    p.label,
                    p.pathway,
                    p.avgDamageDealt,
                    p.avgHealed,
                    p.avgPeSpent ?? 0,
                    p.avgHpRemaining,
                    p.survivalRate + "%",
                    p.avgCorruption,
                  ].map((v, j) => (
                    <td key={j}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section>
        <h4>Causas de morte</h4>
        <ul>
          {Object.entries(r.deathCauseStats ?? {}).map(([cause, n]) => (
            <li key={cause}>
              {cause.toLowerCase().replaceAll("_", " ")} · {n}
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h4>Recomendações</h4>
        <ul>
          {r.diagnosis.recommendations.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ul>
      </section>
      <section>
        <h4>Registro do combate</h4>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(logs) as (keyof typeof logs)[]).map((k) => (
            <button key={k} aria-pressed={log === k} onClick={() => setLog(k)}>
              {logs[k]}
            </button>
          ))}
        </div>
        <ol className="max-h-72 overflow-auto">
          {r[log]?.map((event, i) => (
            <li key={i}>
              <strong>
                R{event.turn} · {event.actor}
              </strong>{" "}
              {event.details}
            </li>
          ))}
        </ol>
      </section>
    </section>
  );
}
export function BeyondersStressTestPanel({
  initialCreatures,
  campaignCreatures,
  party,
}: {
  initialCreatures: Enemy[];
  campaignCreatures: Enemy[];
  party: { agents: StressTestPlayer[]; skippedCount: number };
}) {
  const [creatures, setCreatures] = useState(initialCreatures),
    [addId, setAddId] = useState(campaignCreatures[0]?.id ?? "");
  const [real, setReal] = useState(party.agents.length > 0),
    [selected, setSelected] = useState(party.agents.map((p) => p.id)),
    [positions, setPositions] = useState<Record<string, Zone>>({});
  const [seq, setSeq] = useState<SimulationConfig["playerSequence"]>(9),
    [count, setCount] = useState(4);
  const [encounter, setEncounter] = useState<
    keyof typeof ENCOUNTER_MULTIPLIERS
  >(
    initialCreatures[0]?.threatLevel === "Crítica"
      ? "chefe"
      : initialCreatures[0]?.threatLevel === "Alta"
        ? "elite"
        : initialCreatures[0]?.threatLevel === "Baixa"
          ? "lacaio"
          : "soldado",
  );
  const [terrain, setTerrain] = useState<keyof typeof terrainLabels>("default"),
    [lair, setLair] = useState(false),
    [iterations, setIterations] = useState(300);
  const runner = useStressTestRunner(),
    players = party.agents.filter((p) => selected.includes(p.id));
  function start() {
    const first = creatures[0];
    if (!first || (real && !players.length)) return;
    const realSeq = players[0]?.character.sequence ?? 9;
    // O registro de combate identifica os alvos pelo nome; diferencie os homônimos.
    const group = players.map((p, i) =>
      players.some((other) => other.id !== p.id && other.name === p.name)
        ? {
            ...p,
            character: { ...p.character, name: p.name + " (#" + (i + 1) + ")" },
          }
        : p,
    );
    const enemies = creatures.map((e, i) =>
      creatures.some((other, j) => j !== i && other.name === e.name)
        ? { ...e, name: e.name + " (#" + (i + 1) + ")" }
        : e,
    );
    runner.run({
      creature: enemies[0],
      creatures: enemies,
      encounterType: encounter,
      terrain,
      hasLairActions: lair,
      iterations,
      playerCount: real ? players.length : count,
      playerSequence: real
        ? (Math.min(9, Math.max(1, realSeq)) as typeof seq)
        : seq,
      realPlayers: real ? group : undefined,
      playerZones: real ? positions : undefined,
    });
  }
  return (
    <div className="creature-form stress-panel space-y-4">
      <fieldset
        disabled={runner.running}
        onChange={() => runner.cancel()}
        className="space-y-4"
      >
        <section>
          <h3>Ameaças</h3>
          <ul>
            {creatures.map((e, i) => (
              <li className="flex items-center gap-2" key={i}>
                <span className="flex-1">
                  {e.name} · {e.healthPoints} PV
                </span>
                <button
                  aria-label={"Duplicar " + e.name}
                  onClick={() => {
                    runner.cancel();
                    setCreatures([...creatures, e]);
                  }}
                >
                  <Copy size={16} />
                </button>
                <button
                  aria-label={"Remover " + e.name}
                  onClick={() => {
                    runner.cancel();
                    setCreatures(creatures.filter((_, j) => i !== j));
                  }}
                >
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
          <div className="flex items-end gap-2">
            <label className="flex-1">
              Criatura da campanha
              <select value={addId} onChange={(e) => setAddId(e.target.value)}>
                {!campaignCreatures.length && (
                  <option value="">Nenhuma criatura salva</option>
                )}
                {campaignCreatures.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.name}
                  </option>
                ))}
              </select>
            </label>
            <button
              disabled={!campaignCreatures.some((e) => e.id === addId)}
              onClick={() => {
                const e = campaignCreatures.find((c) => c.id === addId);
                if (e) {
                  runner.cancel();
                  setCreatures([...creatures, e]);
                }
              }}
            >
              <Plus size={16} />
              Adicionar
            </button>
          </div>
        </section>
        <section className="grid gap-3 sm:grid-cols-3">
          <label>
            Tipo de encontro
            <select
              value={encounter}
              onChange={(e) => setEncounter(e.target.value as typeof encounter)}
            >
              {Object.entries(ENCOUNTER_MULTIPLIERS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Terreno
            <select
              value={terrain}
              onChange={(e) => setTerrain(e.target.value as typeof terrain)}
            >
              {Object.entries(terrainLabels).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </select>
          </label>
          <label>
            Iterações
            <select
              value={iterations}
              onChange={(e) => setIterations(Number(e.target.value))}
            >
              {[100, 300, 1000].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <label>
            <input
              type="checkbox"
              checked={lair}
              onChange={(e) => setLair(e.target.checked)}
            />{" "}
            Ações de covil
          </label>
        </section>
        <section>
          <label>
            Grupo
            <select
              value={real ? "real" : "synthetic"}
              onChange={(e) => setReal(e.target.value === "real")}
            >
              <option value="real" disabled={!party.agents.length}>
                Grupo real da campanha
              </option>
              <option value="synthetic">Grupo sintético (benchmark)</option>
            </select>
          </label>
          {party.skippedCount > 0 && (
            <small>Fichas indisponíveis: {party.skippedCount}</small>
          )}
          {real ? (
            party.agents.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2"
              >
                <label>
                  <input
                    type="checkbox"
                    checked={selected.includes(p.id)}
                    onChange={(e) =>
                      setSelected(
                        e.target.checked
                          ? [...selected, p.id]
                          : selected.filter((id) => id !== p.id),
                      )
                    }
                  />{" "}
                  {p.name} · {p.character.pathway} · Seq. {p.character.sequence}
                  <br />
                  {p.character.vitality}/{p.character.maxVitality} PV ·{" "}
                  {p.character.spirituality}/{p.character.maxSpirituality} PE
                </label>
                <select
                  aria-label={"Zona de " + p.name}
                  value={positions[p.id] ?? ""}
                  onChange={(e) => {
                    const next = { ...positions };
                    if (e.target.value) next[p.id] = e.target.value as Zone;
                    else delete next[p.id];
                    setPositions(next);
                  }}
                >
                  <option value="">Zona do caminho</option>
                  {Object.entries(zones).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>
            ))
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <label>
                Jogadores
                <select
                  value={count}
                  onChange={(e) => setCount(Number(e.target.value))}
                >
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              <label>
                Sequência
                <select
                  value={seq}
                  onChange={(e) => setSeq(Number(e.target.value) as typeof seq)}
                >
                  {Object.keys(PLAYER_SHEETS)
                    .reverse()
                    .map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                </select>
              </label>
              <small>{PLAYER_SHEETS[seq].label}</small>
            </div>
          )}
        </section>
      </fieldset>
      {runner.running ? (
        <div role="status" className="grid gap-2">
          <div className="flex items-center gap-2">
            <div
              role="progressbar"
              aria-label="Progresso da simulação"
              aria-valuenow={runner.progress}
              aria-valuemin={0}
              aria-valuemax={100}
              className="chronicle-progress flex-1"
            >
              <span
                className="chronicle-progress-fill"
                style={{ width: `${Math.min(100, Math.max(0, runner.progress))}%` }}
              />
            </div>
            <span>{runner.progress}%</span>
          </div>
          <button onClick={runner.cancel}>Cancelar simulação</button>
        </div>
      ) : (
        <button
          className="btn-accent"
          disabled={!creatures.length || (real && !players.length)}
          onClick={start}
        >
          Simular combate
        </button>
      )}
      {runner.result && <Results r={runner.result} />}
    </div>
  );
}
