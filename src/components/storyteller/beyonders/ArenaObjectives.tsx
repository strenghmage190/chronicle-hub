"use client";
import { CrystalMeter } from "./BeyondersShieldOrnaments";
import { safeUuid } from "@/lib/utils";
import { Check, MoreHorizontal, Plus } from "lucide-react";
import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import {
  adjustObjectiveProgress,
  type BeyondersConflictObjective as Objective,
} from "@/lib/systems/beyondersArena";
import type { Change, Run } from "./ArenaCombatantCard";

const goals = {
  s: "Sucessos",
  a: "Atuação",
  c: "Corrupção",
};

export function ArenaObjectives({
  objectives,
  change,
  run,
  busy,
  readOnly,
}: {
  objectives: Objective[];
  change: Change;
  run: Run;
  busy: boolean;
  readOnly: boolean;
}) {
  const [editing, setEditing] = useState<Objective | "new">();
  const [error, setError] = useState("");
  const old = editing === "new" ? undefined : editing;
  const [cost, setCost] = useState<Objective["costType"]>("S");
  return (
    <section className="space-y-2">
      <header className="flex justify-end">
        <button
          type="button"
          className="btn-ghost-glass ws-add"
          disabled={readOnly || busy}
          onClick={() => {
            setCost("S");
            setError("");
            setEditing("new");
          }}
        >
          <Plus size={15} /> Adicionar objetivo
        </button>
      </header>
      {!objectives.length && <p className="text-sm text-[var(--text-secondary)]">Nenhum objetivo nesta cena.</p>}
      {objectives.map((o) => (
        <article
          key={o.id}
          className="ws-objective"
        >
          <header>
            <strong className="truncate" title={o.name}>{o.name}</strong>
            <small className="ws-objective-type">{o.type === "ameaca" ? "Ameaça" : o.type === "secundario" ? "Secundário" : "Principal"}</small>
            {o.completed && <small className="ws-objective-complete"><Check size={14} /> Concluído</small>}
            {!readOnly && <details className="ws-row-menu">
              <summary className="ws-tool" title="Ações do objetivo" aria-label={`Ações de ${o.name}`}><MoreHorizontal size={16} /></summary>
              <div className="ws-inline-actions">
                <button type="button" className="btn-ghost-glass" disabled={busy} onClick={e => {
                  e.currentTarget.closest("details")!.open = false;
                  setCost(o.costType);
                  setError("");
                  setEditing(o);
                }}>Editar</button>
                {!o.completed && <button
                  type="button"
                  className="btn-ghost-glass"
                  disabled={busy}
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
                </button>}
                <button
                  type="button"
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
            </details>}
          </header>
          {o.description && <p className="truncate text-xs text-[var(--text-secondary)]" title={o.description}>{o.description}</p>}
          <div className="ws-objective-goals">
            {(
              [
                ["s", o.currentSuccesses, o.targetSuccesses],
                ["a", o.currentPerformance, o.targetPerformance],
                ["c", o.currentCorruption, o.targetCorruption],
              ] as const
            )
              .filter(([, , target]) => target > 0)
              .map(([k, v, t]) => (
                <span key={k} className="ws-objective-goal">
                  <span title={goals[k]}>{goals[k]}</span>
                  <b className="font-mono-num">{v}/{t}</b>
                  <CrystalMeter label={goals[k]} value={v} max={t}/>
                  {[-1, 1].map((d) => (
                    <button
                      key={d}
                      disabled={readOnly || busy || (v === 0 && d < 0)}
                      type="button"
                      className="btn-ghost-glass font-mono-num"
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
        </article>
      ))}
      {editing && !readOnly && (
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
