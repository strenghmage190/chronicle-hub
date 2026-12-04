"use client";
import { useEffect, useState } from "react";
import { Orbit } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import {
  adjustChaosPool,
  subscribeChaosPool,
  subscribeChaosRolls,
  syncChaosFromRolls,
} from "@/lib/firebase/beyondersCombat";
import { publishSpotlight } from "@/lib/firebase/live";
import { emptyChaos } from "@/lib/systems/beyondersArena";

const presets = [
  ["Falha Material", 1],
  ["O Cenário Grita", 2],
  ["Distração Súbita", 1],
  ["Desgaste de Artefato", 3],
  ["Choque Psíquico", 4],
  ["Abertura Tática", 3],
  ["Convergência Menor", 4],
  ["Fogo Amigo Obrigatório", 5],
  ["Despertar do Artefato", 6],
  ["Intrusão do Abismo", 8],
] as const;
export function BeyondersChaosOrb({
  campaignId,
  uid,
}: {
  campaignId: string;
  uid: string;
}) {
  const [pool, setPool] = useState(emptyChaos),
    [open, setOpen] = useState(false),
    [busy, setBusy] = useState(false);
  const [choice, setChoice] = useState("0");
  const { pushToast } = useToast();
  useEffect(() => {
    const error = (e: Error) =>
      pushToast({ title: e.message, variant: "error" });
    const off = subscribeChaosPool(campaignId, setPool, error);
    const rolls = subscribeChaosRolls(
      campaignId,
      (changes) => {
        void syncChaosFromRolls(campaignId, changes).catch(error);
      },
      error,
    );
    return () => {
      off();
      rolls();
    };
  }, [campaignId, pushToast]);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-3"
      >
        <span className="grid size-12 place-items-center rounded-full bg-[var(--bg-surface-elevated)] text-[var(--accent)]">
          <Orbit />
        </span>
        Reserva do Caos <strong>{pool.points}</strong>
      </button>
      {open && (
        <Modal
          open
          title="Má Fortuna"
          subtitle={pool.points + " pontos de Caos disponíveis"}
          onClose={() => setOpen(false)}
        >
          <form
            className="grid gap-3"
            onSubmit={async (e) => {
              e.preventDefault();
              if (busy) return;
              const f = new FormData(e.currentTarget),
                p = presets[Number(choice)];
              const label =
                p?.[0] ?? (choice === "add" ? "Ajuste manual" : "Má Fortuna");
              const delta =
                choice === "add"
                  ? Number(f.get("cost"))
                  : -(p?.[1] ?? Number(f.get("cost")));
              const reason = String(f.get("reason")).trim();
              setBusy(true);
              try {
                await adjustChaosPool(campaignId, delta, label, reason);
                setOpen(false);
                if (f.has("publish")) {
                  try {
                    await publishSpotlight(campaignId, {
                      title: label,
                      body: reason,
                      subtitle: delta + " Caos",
                      kind: "custom",
                      triggeredBy: uid,
                    });
                  } catch {
                    pushToast({
                      title: "Ajuste salvo. A projeção na mesa falhou.",
                      variant: "error",
                    });
                  }
                }
              } catch (err) {
                pushToast({ title: String(err), variant: "error" });
              } finally {
                setBusy(false);
              }
            }}
          >
            <label>
              Complicação
              <select
                className="input-dark w-full"
                value={choice}
                onChange={(e) => setChoice(e.target.value)}
              >
                {presets.map(([name, cost], i) => (
                  <option value={i} key={name}>
                    {name} · {cost} C
                  </option>
                ))}
                <option value="spend">Gasto personalizado</option>
                <option value="add">Adicionar Caos</option>
              </select>
            </label>
            {!presets[Number(choice)] && (
              <label>
                Pontos
                <input
                  className="input-dark w-full"
                  type="number"
                  required
                  min={1}
                  max={10000}
                  name="cost"
                  defaultValue={1}
                />
              </label>
            )}
            <label>
              Motivo
              <input
                className="input-dark w-full"
                name="reason"
                required
                maxLength={200}
              />
            </label>
            <label>
              <input type="checkbox" name="publish" /> Projetar na mesa
            </label>
            <button className="btn-accent" disabled={busy}>
              Confirmar ajuste
            </button>
          </form>
          {pool.history.length > 0 && (
            <ul className="mt-3 text-sm">
              {pool.history
                .slice(-4)
                .reverse()
                .map((e) => (
                  <li key={e.id}>
                    {e.delta} · {e.label} · {e.reason}
                  </li>
                ))}
            </ul>
          )}
        </Modal>
      )}
    </>
  );
}
