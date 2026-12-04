"use client";
import { CrystalMeter } from "./BeyondersShieldOrnaments";
import { safeUuid } from "@/lib/utils";
import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import {
  adjustObjectiveProgress,
  type BeyondersConflictObjective as Objective,
} from "@/lib/systems/beyondersArena";
import type { Change, Run } from "./ArenaCombatantCard";

const goals = {
  s: "Meta de ✦ Sucessos",
  a: "Meta de 🎭 Atuação",
  c: "Meta de 👁 Corrupção",
};

export function ArenaObjectives({
  objectives,
  change,
  run,
  busy,
}: {
  objectives: Objective[];
  change: Change;
  run: Run;
  busy: boolean;
}) {
  const [editing, setEditing] = useState<Objective | "new">();
  const [error, setError] = useState("");
  const old = editing === "new" ? undefined : editing;
  const [cost, setCost] = useState<Objective["costType"]>("S");
  return (
    <section className="space-y-2">
      <header className="flex justify-between">
        <h3>Objetivos de conflito</h3>
        <button
          onClick={() => {
            setCost("S");
            setError("");
            setEditing("new");
          }}
        >
          Adicionar objetivo
        </button>
      </header>
      {objectives.map((o) => (
        <article
          key={o.id}
          className="rounded-lg border border-[var(--border)] p-3"
        >
          <header className="plot-heading"><strong>{o.name}</strong><small>{o.type}</small><button
            onClick={() => {
              setCost(o.costType);
              setError("");
              setEditing(o);
            }}
          >
            Editar
          </button></header>
          {o.completed && <small>Concluído</small>}
          <p>{o.description}</p>
          <div className="plot-goals">
            {(
              [
                ["s", o.currentSuccesses, o.targetSuccesses],
                ["a", o.currentPerformance, o.targetPerformance],
                ["c", o.currentCorruption, o.targetCorruption],
              ] as const
            )
              .filter(([, , target]) => target > 0)
              .map(([k, v, t]) => (
                <span key={k} className="plot-goal">
                  <span>{goals[k]} <b>{v}/{t}</b></span>
                  <CrystalMeter label={goals[k]} value={v} max={t}/>
                  {[-1, 1].map((d) => (
                    <button
                      key={d}
                      disabled={busy || (v === 0 && d < 0)}
                      className="px-2"
                      aria-label={o.name + " · " + goals[k] + " " + d}
                      onClick={() =>
                        run(() =>
                          change((s) => ({
                            ...s,
                            objectives: adjustObjectiveProgress(
                              s.objectives,
                              o.id,
                              { [k]: d },
                            ),
                          })),
                        )
                      }
                    >
                      {d > 0 ? "+1" : "−1"}
                    </button>
                  ))}
                </span>
              ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              disabled={busy || o.completed}
              onClick={() =>
                run(() =>
                  change((s) => {
                    const row = s.objectives.find((x) => x.id === o.id);
                    if (!row) return s;
                    return {
                      ...s,
                      objectives: adjustObjectiveProgress(
                        s.objectives,
                        row.id,
                        {
                          s: Math.max(
                            0,
                            row.targetSuccesses - row.currentSuccesses,
                          ),
                          a: Math.max(
                            0,
                            row.targetPerformance - row.currentPerformance,
                          ),
                          c: Math.max(
                            0,
                            row.targetCorruption - row.currentCorruption,
                          ),
                        },
                      ),
                    };
                  }),
                )
              }
            >
              Concluir
            </button>
            <button
              className="lotm-btn-danger"
              disabled={busy}
              onClick={() =>
                run(() =>
                  change((s) => ({
                    ...s,
                    objectives: s.objectives.filter((x) => x.id !== o.id),
                  })),
                )
              }
            >
              Remover objetivo
            </button>
          </div>
        </article>
      ))}
      {editing && (
        <Modal
          open
          title={old ? "Editar objetivo" : "Novo objetivo"}
          onClose={() => setEditing(undefined)}
        >
          <form
            noValidate
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget),
                id = old?.id ?? safeUuid();
              const fields = {
                name: String(f.get("name")).trim(),
                description: String(f.get("description")),
                type: f.get("type") as Objective["type"],
                costType: cost,
                targetSuccesses: Number(f.get("s")),
                targetPerformance: Number(f.get("a")),
                targetCorruption: Number(f.get("c")),
              };
              if (!fields.name) {
                setError("Informe o nome do objetivo.");
                return;
              }
              if (!e.currentTarget.checkValidity()) {
                setError(
                  "Informe metas inteiras dentro dos limites indicados.",
                );
                return;
              }
              run(
                () =>
                  change((s) => {
                    const row = {
                      id,
                      currentSuccesses: 0,
                      currentPerformance: 0,
                      currentCorruption: 0,
                      completed: false,
                      ...s.objectives.find((o) => o.id === id),
                      ...fields,
                    };
                    const next = old
                      ? s.objectives.map((o) => (o.id === id ? row : o))
                      : [...s.objectives, row];
                    return {
                      ...s,
                      objectives: adjustObjectiveProgress(next, id, {}),
                    };
                  }),
                () => setEditing(undefined),
              );
            }}
          >
            <label>
              Nome
              <input
                className="input-dark w-full"
                required
                name="name"
                maxLength={120}
                defaultValue={old?.name}
              />
            </label>
            <label>
              Descrição
              <textarea
                className="input-dark w-full"
                name="description"
                maxLength={600}
                defaultValue={old?.description}
              />
            </label>
            <label>
              Tipo
              <select
                className="input-dark w-full"
                name="type"
                defaultValue={old?.type}
              >
                <option value="principal">Principal</option>
                <option value="secundario">Secundário</option>
                <option value="ameaca">Ameaça</option>
              </select>
            </label>
            <label>
              Tipo de custo
              <select
                className="input-dark w-full"
                value={cost}
                onChange={(e) =>
                  setCost(e.target.value as Objective["costType"])
                }
              >
                <option value="S">✦ Sucessos</option>
                <option value="A">🎭 Atuação</option>
                <option value="hibrido">
                  Híbrido · ✦ Sucessos e 🎭 Atuação
                </option>
              </select>
            </label>
            {cost !== "A" && (
              <label>
                Meta de ✦ Sucessos
                <input
                  className="input-dark w-full"
                  name="s"
                  type="number"
                  required
                  min={1}
                  defaultValue={old?.targetSuccesses || 1}
                />
              </label>
            )}
            {cost !== "S" && (
              <label>
                Meta de 🎭 Atuação
                <input
                  className="input-dark w-full"
                  name="a"
                  type="number"
                  required
                  min={1}
                  defaultValue={old?.targetPerformance || 1}
                />
              </label>
            )}
            <label>
              Meta de 👁 Corrupção
              <input
                className="input-dark w-full"
                name="c"
                type="number"
                required
                min={0}
                defaultValue={old?.targetCorruption ?? 0}
              />
            </label>
            {error && <p role="alert">{error}</p>}
            <button className="lotm-btn-gold" disabled={busy}>
              Salvar objetivo
            </button>
          </form>
        </Modal>
      )}
    </section>
  );
}
