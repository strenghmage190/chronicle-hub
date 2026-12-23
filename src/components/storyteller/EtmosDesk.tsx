"use client";
import { ArrowLeftRight, SkipForward, OctagonPause, Gauge } from "lucide-react";
import { Stamp } from "../character/etmos/Stamp";
import { useState } from "react";

import type { CharacterData } from "@/lib/v5/types";
import { normalizeEtmos, tracks, worlds, adjust } from "@/lib/systems/etmos";

import { trackName, mark } from "@/lib/systems/etmosSchool";
import { bands, encounters, eventRoll, periods, schedule, segments } from "@/lib/systems/etmosDesk";
import type { classQueue } from "./etmosClassQueue";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { useToast } from "@/components/ui/ToastProvider";
import { WallMode } from "../character/etmos/BrasilVerso";
import { EtmosModal } from "../character/etmos/EtmosModal";
import { Reference } from "./EtmosConflict";
import "../character/etmos/bulletin.css";
import "./etmos-desk.css";

const safetyIcons = { Troca: ArrowLeftRight, Pula: SkipForward, Pare: OctagonPause };
const safety = {
  Troca: "Vamos alterar este trecho da cena. Ninguém precisa explicar o motivo.",
  Pula: "Vamos saltar este trecho e retomar depois dele.",
  Pare: "Vamos pausar a sessão. Retomamos quando todos estiverem confortáveis.",
};
function Veil({ light, toggle }: { light: boolean; toggle: () => void }) {
  const [world, choose] = useState(worlds[1]),
    [rank, setRank] = useState(0),
    [high, setHigh] = useState(false),
    [notice, show] = useState("");
  return (
    <header className="br-veil" data-world={world} data-high={high}>
      <div className="br-line">
        <h2>Painel do Véu</h2>
        <WallMode light={light} toggle={toggle} />
        <div className="veil-worlds" role="group" aria-label="Mundo da cena">
          {worlds.map((w) => (
            <button key={w} aria-pressed={w === world} onClick={() => choose(w)}>
              <Stamp kind={w === "Mundano" ? "sol" : "lua"} />
              {w}
            </button>
          ))}
        </div>
        {world === worlds[0] && (
          <label>
            Rank{" "}
            <select
              aria-label="Rank de Santuário ou Totem"
              value={rank}
              onChange={(e) => setRank(+e.target.value)}
            >
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <option key={i}>{i}</option>
              ))}
            </select>
          </label>
        )}
        <button aria-pressed={high} onClick={() => setHigh(!high)}>
          <Gauge size={17} aria-hidden /> Tensão {high ? "alta" : "baixa"}
        </button>
        <div className="veil-safety" role="group" aria-label="Segurança da mesa">
          {(Object.keys(safety) as (keyof typeof safety)[]).map((label) => {
            const Icon = safetyIcons[label];
            return (
              <button key={label} onClick={() => show(safety[label])} title={safety[label]}>
                <Icon size={16} aria-hidden /> {label}
              </button>
            );
          })}
        </div>
      </div>
      <p>
        {world === worlds[0]
          ? "Santuário / Totem · +" + rank + " de Estresse em magia não trivial. Cuidado com testemunhas."
          : "Magia livre · Fenômenos fantásticos ativos."}{" "}
        {high ? "Falhas têm consequências." : "Testes opcionais."}
      </p>
      {notice && (
        <div role="status">
          {notice} <button onClick={() => show("")}>Fechar aviso</button>
        </div>
      )}
    </header>
  );
}
type Props = {
  change: ReturnType<typeof classQueue>["add"];
  chars: CharacterData[];
  proezas: boolean;
};
function ClassList({ chars, change, single }: Props & { single?: boolean }) {
  const { pushToast } = useToast();
  const [student, select] = useState(""),
    [track, choose] = useState<(typeof tracks)[number]>("Físico"),
    [label, setLabel] = useState("");
  async function run(fn: () => Promise<unknown>) {
    try {
      await fn();
    } catch (e) {
      pushToast({
        title: "A turma não foi atualizada",
        description: e instanceof Error && !("code" in e) ? e.message : formatFirebaseError(e),
        variant: "error",
      });
    }
  }
  return (
    <>
      {!single && (
        <>
          <button
            disabled={!chars.length}
            onClick={() =>
              run(() =>
                change(
                  chars.map((c) => c.id),
                  (v) => adjust(v, "effort", 1),
                  "effort",
                ),
              )
            }
          >
            +1 Empenho para todos ({chars.length})
          </button>
          {!chars.length && <p>A turma ainda não tem oradores.</p>}
        </>
      )}
      {single &&
        chars.map((c) => {
          const d = normalizeEtmos(c.systemData);
          return (
            <div className="br-line" key={c.id}>
              <button onClick={() => run(() => change([c.id], (v) => adjust(v, "effort", 1), "effort"))}>
                +1 Empenho
              </button>
              <button
                disabled={d.level >= 6 || tracks.every((k) => d[k] >= 25)}
                onClick={() => {
                  choose(tracks.find((k) => d[k] < 25) ?? "Físico");
                  setLabel("");
                  select(c.id);
                }}
              >
                +1 Marco
              </button>
            </div>
          );
        })}
      <EtmosModal
        open={!!student}
        title="Marco de desenvolvimento"
        subtitle={chars.find((c) => c.id === student)?.name}
        onClose={() => select("")}
        size="sm"
      >
        <form
          className="br-paper br-line"
          onSubmit={(e) => {
            e.preventDefault();
            void run(async () => {
              const current = chars.find((c) => c.id === student);
              if (!current) throw Error("Orador indisponível.");
              mark(normalizeEtmos(current.systemData), track, label);
              const saving = change([student], (v) => mark(v, track, label));
              select("");
              const saved = await saving;
              if (saved.get(student)?.[track] === 25)
                pushToast({
                  title: "Categoria fechada!",
                  variant: "success",
                  description: "Cada colega recebe um ponto de Desenvolvimento na categoria que escolher.",
                });
            });
          }}
        >
          <select
            aria-label="Categoria"
            value={track}
            onChange={(e) => choose(e.target.value as typeof track)}
          >
            {tracks.map((k) => (
              <option key={k} value={k}>
                {trackName(k)}
              </option>
            ))}
          </select>
          <input
            aria-label="Marco alcançado"
            placeholder="Marco alcançado"
            required
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
          <button className="br-cut" disabled={!label.trim()}>
            Registrar marco
          </button>
        </form>
      </EtmosModal>
    </>
  );
}
function Events() {
  const [count, setCount] = useState("1"),
    [result, set] = useState<ReturnType<typeof eventRoll>>(),
    [index, pick] = useState(0);
  const band = result?.band ?? -1;
  function draw(r: ReturnType<typeof eventRoll>) {
    set(r);
    pick(r.band < 0 ? 0 : Math.floor(Math.random() * encounters[r.band].length));
  }
  return (
    <section className="br-event">
      <h3>
        <Stamp kind="dado" />
        Evento aleatório
      </h3>
      <div className="br-line">
        <label>
          Alunos juntos{" "}
          <input type="number" min="1" max="60" value={count} onChange={(e) => setCount(e.target.value)} />
        </label>
        <button
          className="br-cut"
          disabled={!Number.isInteger(+count) || +count < 1 || +count > 60}
          onClick={() => draw(eventRoll(+count))}
        >
          Rolar 2d6 por aluno
        </button>
        <select
          aria-label="Faixa manual"
          value={band}
          onChange={(e) => draw({ dice: [], matches: 0, band: +e.target.value })}
        >
          <option disabled value="-1">
            Dados físicos
          </option>
          {bands.map((b, i) => (
            <option key={b} value={i}>
              {b} · {i + 2}
              {i === 3 ? "+" : ""} iguais
            </option>
          ))}
        </select>
      </div>
      {result && (
        <div role="status">
          {result.dice.length > 0 && (
            <p>
              {result.dice.map((d) => "[" + d.join(", ") + "]").join(" ")} ·{" "}
              {result.matches > 1 ? result.matches + " iguais" : "Sem repetição"}
            </p>
          )}
          {band < 0 ? (
            "Sem encontro"
          ) : (
            <>
              <p>
                <b>
                  {bands[band]} · {band + 1}.{index + 1}
                </b>{" "}
                {encounters[band][index]}
              </p>
              <button
                onClick={() =>
                  pick(
                    (index + 1 + Math.floor(Math.random() * (encounters[band].length - 1))) %
                      encounters[band].length,
                  )
                }
              >
                Outro da faixa
              </button>
            </>
          )}
        </div>
      )}
    </section>
  );
}
function Agenda({ change, chars }: Props) {
  const [period, choose] = useState("Aulas"),
    [rows, set] = useState(() => schedule("Aulas")),
    [extra, add] = useState(segments[2]),
    [confirm, show] = useState(false),
    [busy, lock] = useState(false),
    [error, fail] = useState(""),
    [day, next] = useState(1);
  async function turn(reset: boolean) {
    lock(true);
    fail("");
    try {
      if (reset)
        await change(
          chars.map((c) => c.id),
          (d) => ({ ...d, effort: 0 }),
        );
      set(rows.map((r) => ({ ...r, done: false })));
      next(day + 1);
      show(false);
    } catch (e) {
      fail(formatFirebaseError(e));
    } finally {
      lock(false);
    }
  }
  return (
    <>
      <div className="br-line">
        <label>
          Período{" "}
          <select
            value={period}
            onChange={(e) => {
              choose(e.target.value);
              set(schedule(e.target.value));
            }}
          >
            {Object.keys(periods).map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <button
          onClick={() => {
            fail("");
            show(true);
          }}
        >
          Virar o dia
        </button>
      </div>
      {period === "Exames" && (
        <p>Duas aulas valem +1 na prova. Estudar no tempo livre vale +1. Máximo de +5 por fonte.</p>
      )}
      {rows.map((row, i) => (
        <div key={i} className="br-line br-segment">
          <label>
            <input
              type="checkbox"
              checked={row.done}
              onChange={() => set(rows.map((r) => (r === row ? { ...r, done: !r.done } : r)))}
            />{" "}
            {i + 1}. {row.name}
          </label>
          <button
            aria-label={"Remover segmento " + (i + 1)}
            onClick={() => set(rows.filter((r) => r !== row))}
          >
            ×
          </button>
        </div>
      ))}
      <div className="br-line">
        <select aria-label="Segmento extra" value={extra} onChange={(e) => add(e.target.value)}>
          {segments.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <button onClick={() => set([...rows, { name: extra, done: false }])}>+ Adicionar segmento</button>
      </div>
      <Events key={day} />
      <EtmosModal open={confirm} title="Virar o dia" size="sm" onClose={() => !busy && show(false)}>
        <p>Desmarcar os segmentos de hoje e zerar os Dados de Empenho de {chars.length} oradores?</p>
        <div className="br-paper br-line">
          <button disabled={busy} onClick={() => turn(false)}>
            Manter Empenho
          </button>
          <button className="br-cut" disabled={busy || !chars.length} onClick={() => turn(true)}>
            Zerar Empenho
          </button>
        </div>
        {error && <p role="alert">{error}</p>}
      </EtmosModal>
    </>
  );
}
export default function EtmosDesk({
  panel,
  ...props
}: Props & {
  panel: "veil" | "class" | "student" | "agenda" | "rules";
}) {
  const [light, setLight] = useState(false);
  return (
    <section className="br-paper br-desk" data-panel={panel} data-light={light}>
      {panel === "veil" && <Veil light={light} toggle={() => setLight(!light)} />}
      {panel === "agenda" && <Agenda {...props} />}
      {panel === "rules" && <Reference proezas={props.proezas} />}
      {(panel === "class" || panel === "student") && <ClassList {...props} single={panel === "student"} />}
    </section>
  );
}
