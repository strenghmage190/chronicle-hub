"use client";
import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import {
  adjustObjectiveProgress,
  type BeyondersConflictObjective as Objective,
} from "@/lib/systems/beyondersArena";
import type { Change, Run } from "./ArenaCombatantCard";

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
  const old = editing === "new" ? undefined : editing;
  const [cost, setCost] = useState<Objective["costType"]>("S");
  return (
    <section className="space-y-2">
      <header className="flex justify-between">
        <h3>Objetivos de conflito</h3>
        <button
          onClick={() => {
            setCost("S");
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
          <button
            onClick={() => {
              setCost(o.costType);
              setEditing(o);
            }}
          >
            {o.name} · {o.type} · {o.completed ? "Concluído" : "Editar"}
          </button>
          <p>{o.description}</p>
          <div className="flex flex-wrap gap-3">
            {(
              [
                ["s", o.currentSuccesses, o.targetSuccesses],
                ["a", o.currentPerformance, o.targetPerformance],
                ["c", o.currentCorruption, o.targetCorruption],
              ] as const
            )
              .filter(([, , target]) => target > 0)
              .map(([k, v, t]) => (
                <span key={k}>
                  {k.toUpperCase()} {v}/{t}{" "}
                  {[-1, 1].map((d) => (
                    <button
                      key={d}
                      disabled={busy || (v === 0 && d < 0)}
                      className="px-2"
                      aria-label={o.name + " " + k + " " + d}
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
        </article>
      ))}
      {editing && (
        <Modal
          open
          title={old ? "Editar objetivo" : "Novo objetivo"}
          onClose={() => setEditing(undefined)}
        >
          <form
            className="grid gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget),
                id = old?.id ?? crypto.randomUUID();
              const fields = {
                name: String(f.get("name")).trim(),
                description: String(f.get("description")),
                type: f.get("type") as Objective["type"],
                costType: cost,
                targetSuccesses: Number(f.get("s")),
                targetPerformance: Number(f.get("a")),
                targetCorruption: Number(f.get("c")),
              };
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
              Custo
              <select
                className="input-dark w-full"
                value={cost}
                onChange={(e) =>
                  setCost(e.target.value as Objective["costType"])
                }
              >
                <option>S</option>
                <option>A</option>
                <option value="hibrido">Híbrido</option>
              </select>
            </label>
            {cost !== "A" && (
              <label>
                Meta S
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
                Meta A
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
              Meta C
              <input
                className="input-dark w-full"
                name="c"
                type="number"
                required
                min={0}
                defaultValue={old?.targetCorruption ?? 0}
              />
            </label>
            <button className="btn-accent" disabled={busy}>
              Salvar objetivo
            </button>
          </form>
        </Modal>
      )}
    </section>
  );
}
