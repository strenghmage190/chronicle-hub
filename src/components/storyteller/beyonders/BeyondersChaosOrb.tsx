"use client";
import { useEffect, useState, useRef } from "react";
import { safeUuid } from "@/lib/utils";
import { getOsotArt } from "@/lib/systems/beyondersAssets";
import { Eye, Minus, Plus } from "lucide-react";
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
  const [pending, setPending] = useState<Record<string, number>>({});
  const writes = useRef(Promise.resolve());
  const [choice, setChoice] = useState("0");
  const { pushToast } = useToast();
  useEffect(() => {
    const error = (e: Error) =>
      pushToast({ title: e.message, variant: "error" });
    const off = subscribeChaosPool(
      campaignId,
      (next) => {
        setPool(next);
        setPending((current) =>
          Object.fromEntries(
            Object.entries(current).filter(
              ([id]) => !next.history.some((entry) => entry.id === id),
            ),
          ),
        );
      },
      error,
    );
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
  const points = Math.max(
    0,
    pool.points +
      Object.entries(pending).reduce(
        (sum, [id, delta]) =>
          sum + (pool.history.some((entry) => entry.id === id) ? 0 : delta),
        0,
      ),
  );
  const adjust = (delta: number) => {
    const id = safeUuid("caos");
    setPending((current) => ({ ...current, [id]: delta }));
    writes.current = writes.current.then(async () => {
      try {
        await adjustChaosPool(campaignId, delta, "Ajuste manual", "", id);
      } catch (err) {
        setPending((current) => {
          const next = { ...current };
          delete next[id];
          return next;
        });
        pushToast({ title: String(err), variant: "error" });
      }
    });
  };
  return (
    <section className="lotm-arena-scope">
      <div className="lotm-round-banner">
        <span className="flex items-center gap-2">
          <Eye className="text-rose-400" /> Reserva do Caos{" "}
          <strong aria-live="polite" className="font-mono-num text-xl">
            {points}
          </strong>
        </span>
        <div className="lotm-chip-row">
          <button
            disabled={points <= 0}
            aria-label="Diminuir Caos"
            onClick={() => adjust(-1)}
          >
            <Minus size={16} />
          </button>
          <button aria-label="Aumentar Caos" onClick={() => adjust(1)}>
            <Plus size={16} />
          </button>
          <button onClick={() => setOpen(true)}>Má Fortuna</button>
        </div>
      </div>
      {open && (
        <Modal
          open
          title="Má Fortuna"
          subtitle={points + " pontos de Caos disponíveis"}
          onClose={() => setOpen(false)}
        >
          <form
            className="grid gap-3"
            onSubmit={async (e) => {
              e.preventDefault();
              if (busy) return;
              const f = new FormData(e.currentTarget),
                p = presets[Number(choice)];
              const label = p?.[0] ?? "Má Fortuna";
              const delta = -(p?.[1] ?? Number(f.get("cost")));
              const reason = String(f.get("reason")).trim();
              setBusy(true);
              try {
                await writes.current;
                await adjustChaosPool(campaignId, delta, label, reason);
                setOpen(false);
                if (f.has("publish")) {
                  try {
                    await publishSpotlight(campaignId, {
                      title: label,
                      body: reason,
                      subtitle: Math.abs(delta) + " 👁 Caos",
                      imageUrl: getOsotArt(label),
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
            <fieldset className="lotm-chip-row">
              <legend>Complicação</legend>
              {presets.map(([name, cost], i) => (
                <button
                  type="button"
                  key={name}
                  disabled={cost > points}
                  aria-pressed={choice === String(i)}
                  onClick={() => setChoice(String(i))}
                >
                  {name} · {cost} 👁 Caos
                </button>
              ))}
              <button
                type="button"
                aria-pressed={choice === "spend"}
                onClick={() => setChoice("spend")}
              >
                Gasto personalizado
              </button>
            </fieldset>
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
              Motivo (opcional)
              <input
                className="input-dark w-full"
                name="reason"
                maxLength={200}
              />
            </label>
            <label>
              <input type="checkbox" name="publish" /> Projetar na mesa
            </label>
            <button
              className="lotm-btn-gold"
              disabled={busy || points < (presets[Number(choice)]?.[1] ?? 1)}
            >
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
    </section>
  );
}
