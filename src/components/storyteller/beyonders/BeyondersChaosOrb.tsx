"use client";
import { useEffect, useState, useRef } from "react";
import { safeUuid } from "@/lib/utils";
import { getOsotArt } from "@/lib/systems/beyondersAssets";
import { AbyssEyeSeal, OrnamentDivider } from "./BeyondersShieldOrnaments";
import { Eye, ToggleLeft, ToggleRight, LockKeyhole, Minus, Plus } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import {
  adjustChaosPool,
  setAutoChaos,
  subscribeChaosPool,
  subscribeChaosRolls,
  syncChaosFromRolls,
} from "@/lib/firebase/beyondersCombat";
import { publishSpotlight } from "@/lib/firebase/live";
import { emptyChaos } from "@/lib/systems/beyondersArena";

const presets = [
  ["Falha Material", 1, "Arma emperra, corda rompe ou item quebra."],
  ["O Cenário Grita", 2, "Tubo estoura, chão cede, luzes piscam. Cria terreno difícil."],
  ["Distração Súbita", 1, "Ouve sussurros. Sofre -1 Dado na próxima rolagem."],
  ["Desgaste de Artefato", 3, "Condição de arma ou selado cai 1 nível permanente."],
  ["Choque Psíquico", 4, "Perde 1 de Vontade ou sofre 1d6 de Dano Mental direto."],
  ["Abertura Tática", 3, "Fica exposto. Próximo inimigo ganha +2 Dados no ataque."],
  ["Convergência Menor", 4, "Atrai atenção. 1d3 inimigos menores chegam ao local."],
  ["Fogo Amigo Obrigatório", 5, "Ataque acerta, mas um aliado próximo sofre metade do dano."],
  ["Despertar do Artefato", 6, "Um Artefato Selado do grupo se ativa sozinho contra eles."],
  ["Intrusão do Abismo", 8, "Espírito Maligno entra no combate como 3ª facção."],
] as const;
export function BeyondersChaosOrb({
  campaignId,
  uid,
  compact = false,
}: {
  campaignId: string;
  uid: string;
  compact?: boolean;
}) {
  const [pool, setPool] = useState(emptyChaos),
    [open, setOpen] = useState(false),
    [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<Record<string, number>>({});
  const writes = useRef(Promise.resolve());
  const [choice, setChoice] = useState("0");
  const [customCost, setCustomCost] = useState("1");
  const preset = presets[Number(choice)];
  const cost = preset?.[1] ?? Number(customCost);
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
  const AutoIcon = pool.autoEnabled === false ? ToggleLeft : ToggleRight;
  return (
    <section className={compact ? "lotm-arena-scope ws-chaos" : "lotm-arena-scope chaos-bank"}>
      <div className="lotm-round-banner">
        <span className="flex items-center gap-2">
          <AbyssEyeSeal/>
          {compact ? <span title="Reserva do Caos">Caos</span> : "Reserva do Caos"}
          <strong key={points} aria-live="polite" className="font-mono-num text-xl">
            {points}
          </strong>
        </span>
        <div className="lotm-chip-row">
          <button
            className={compact ? "btn-ghost-glass ws-step" : undefined}
            disabled={points <= 0}
            aria-label="Diminuir Caos"
            onClick={() => adjust(-1)}
          >
            <Minus size={16} />
          </button>
          <button className={compact ? "btn-ghost-glass ws-step" : undefined} aria-label="Aumentar Caos" onClick={() => adjust(1)}>
            <Plus size={16} />
          </button>
          <button className={compact ? "btn-ghost-glass ws-auto-chaos" : undefined} type="button" aria-pressed={pool.autoEnabled !== false} disabled={busy} onClick={async () => {
            setBusy(true);
            try { await setAutoChaos(campaignId, pool.autoEnabled === false); }
            catch (err) { pushToast({title:String(err), variant:"error"}); }
            finally { setBusy(false); }
          }}>
            {!compact && <AutoIcon size={20} aria-hidden />}
            Auto Corrupção
            {compact && <span className="ws-switch-indicator" aria-hidden="true" />}
          </button>
          <button className={compact ? "btn-ghost-glass ws-abyss" : undefined}
            title="O Abismo Observa" aria-haspopup="dialog" aria-label="O Abismo Observa" onClick={() => setOpen(true)}>
            <Eye aria-hidden className={compact ? "ws-abyss-icon" : undefined} size={16} />
            <span>O Abismo Observa</span>
          </button>
        </div>
      </div>
      {open && (
        <Modal
          open
          maxWidthClass="max-w-4xl shield-dialog abyss-dialog"
          emblem={<AbyssEyeSeal/>}
          title="O Abismo Observa"
          subtitle={points + " pontos de Caos disponíveis"}
          onClose={() => setOpen(false)}
        >
          <OrnamentDivider/>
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
                      body: [p?.[2], reason].filter(Boolean).join(" · "),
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
            <nav aria-label="Tipo de gasto" className="abyss-mode">
              <button type="button" aria-pressed={choice !== "spend"} onClick={() => setChoice("0")}>Catálogo</button>
              <button type="button" aria-pressed={choice === "spend"} onClick={() => setChoice("spend")}>Gasto personalizado</button>
            </nav>
            <div className="abyss-tiers" hidden={choice === "spend"}>
              {["Distorção Menor · 1–2 C", "Reação do Cosmos · 3–4 C", "Manifestação Mítica · 5+ C"].map((tier, index) =>
                <fieldset key={tier}><legend>{tier}</legend>
                  {presets.map(([name, price, effect], i) => (price <= 2 ? 0 : price <= 4 ? 1 : 2) === index &&
                    <button type="button" key={name} disabled={price > points} aria-pressed={choice === String(i)} onClick={() => setChoice(String(i))}>
                      <strong>{name}</strong><b>{price > points && <LockKeyhole size={12}/>} {price} C</b><small>{effect}</small>
                    </button>)}
                </fieldset>)}
            </div>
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
                  value={customCost} onChange={e => setCustomCost(e.target.value)}
                />
              </label>
            )}
            <div className="abyss-context"><label>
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
            </div>
            <button
              className="lotm-btn-gold"
              disabled={busy || cost < 1 || cost > points}
            >
              {preset ? "Invocar " + preset[0] : "Gasto personalizado"} (−{cost} C)
            </button>
          </form>
          {pool.history.length > 0 && (
            <details className="chaos-register"><summary>Registro do Caos</summary><ul>
              {pool.history
                .slice(-60)
                .reverse()
                .map((e) => (
                  <li key={e.id}>
                    <strong>{e.delta > 0 ? "+" : ""}{e.delta} Caos</strong> · {e.label}{e.reason && " · " + e.reason}
                  </li>
                ))}
            </ul></details>
          )}
        </Modal>
      )}
    </section>
  );
}
