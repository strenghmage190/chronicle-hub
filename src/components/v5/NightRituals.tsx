"use client";
import { useRef, useState } from "react";
import { VampModal } from "../character/wizard/V5Poster";
import { huntingPool, resonance } from "@/lib/v5/nightRituals";
import { getV5RemorsePool } from "@/lib/v5/rules";
import { rollV5RouseCheck, rollV5Pool } from "@/lib/dice/engine";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { confirmV5Judgment } from "@/lib/firebase/dice";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { requireFirebaseDb } from "@/lib/firebase/config";
import { doc, runTransaction, serverTimestamp } from "firebase/firestore";
import type { CharacterData, V5ActiveResonance } from "@/lib/v5/types";
import { safeUuid } from "@/lib/utils";

export function NightRituals({ pc, uid }: { pc: CharacterData; uid: string }) {
  const [ritual, open] = useState("");
  const [result, show] = useState("");
  const [error, fail] = useState("");
  const [card, reveal] = useState<V5ActiveResonance>();
  const [fed, feed] = useState(false);
  const [pinned, pin] = useState(false);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const hunt = huntingPool(pc);
  const [pool, setPool] = useState(hunt.pool);
  const [dt, difficulty] = useState(3);
  const remorse = ritual === "Remorso";
  const awakening = ritual === "Despertar";
  const dice = getV5RemorsePool(pc.humanity, pc.stains);
  const disabled = !pc.stains && !pc.humanityImpaired;
  async function work(fn: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    fail("");
    try {
      await fn();
    } catch (e) {
      fail(formatFirebaseError(e));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function roll() {
    const actor = { rollerUid: uid, rollerName: pc.name, system: "vtm_v5" as const };
    if (awakening) {
      const r = rollV5RouseCheck();
      const text = r.passed
        ? "Despertou em paz"
        : pc.hunger >= 5
          ? "Fome 5 — Torpor ou frenesi de fome"
          : "+1 Fome";
      await confirmV5Judgment(
        pc.campaignId,
        false,
        {
          ...actor,
          label: "Despertar da noite",
          rollType: "v5_rouse",
          summary: r.summary,
          details: { die: r.die, passed: r.passed, characterId: pc.id },
          outcome: r.passed ? "success" : "failure",
        },
        pc.id,
        r.passed ? undefined : "hunger",
        safeUuid(),
      );
      show(r.die + " · " + text);
    } else {
      const r = rollV5Pool(dice, 0, 1);
      await confirmV5Judgment(
        pc.campaignId,
        false,
        {
          ...actor,
          label: "Remorso",
          rollType: "v5_pool",
          summary: r.summary,
          details: {
            normalDice: r.normalDice,
            hungerDice: [],
            difficulty: 1,
            modo: "Remorso",
            characterId: pc.id,
          },
          outcome: r.outcome,
        },
        pc.id,
        r.successes ? "remorsePass" : "remorseFail",
        safeUuid(),
      );
      show(
        r.normalDice.join(" · ") +
          (r.successes ? " — Consciência intacta" : " — Humanidade −1. Um passo mais perto da Besta."),
      );
    }
  }
  async function apply(sticker: boolean) {
    const db = requireFirebaseDb();
    const ref = doc(db, "campaigns", pc.campaignId, "characters", pc.id);
    await runTransaction(db, async (tx) => {
      const row = await tx.get(ref);
      if (!row.exists()) throw Error("Ficha indisponível");
      if (!sticker && row.get("hunger") <= 1)
        throw Error("Reduzir a Fome abaixo de 1 exige decisão do Narrador.");
      tx.update(
        ref,
        sticker
          ? { "systemData.activeResonance": card, updatedAt: serverTimestamp() }
          : {
              hunger: row.get("hunger") - 1,
              "systemData.activeResonance": pinned ? card : null,
              updatedAt: serverTimestamp(),
            },
      );
    });
    if (sticker) pin(true);
    else feed(true);
  }
  return (
    <>
      {["Despertar", "Caçar", "Remorso"].map((name) => (
        <button
          type="button"
          key={name}
          className={name === "Caçar" ? "v5-btn-risk" : "v5-btn-secondary"}
          disabled={busy || (name === "Remorso" && disabled)}
          data-stained={(name === "Remorso" && !disabled) || undefined}
          onClick={() => {
            open(name);
            fail("");
            show("");
            reveal(undefined);
            feed(false);
            pin(false);
            setPool(hunt.pool);
          }}
        >
          {name}
        </button>
      ))}
      {ritual && (
        <VampModal
          title={awakening ? "19:00 · Despertar da noite" : remorse ? "Teste de Remorso" : "Caçar na rua"}
          eyebrow={awakening ? "Ritual de Despertar" : remorse ? "Consciência & Besta" : pc.predatorType || "Caçada"}
          variant={remorse ? "dossie" : "sangue"}
          size={remorse || awakening ? "sm" : "md"}
          close={() => open("")}
        >
          <div className="nb-ritual">
            {remorse || awakening ? (
              <>
                {result ? (
                  <strong className={result.includes("−1") ? "nb-loss" : ""}>{result}</strong>
                ) : (
                  <>
                    <div className="nb-ritual-card">
                      <p className="font-mono-num text-xs text-[var(--v5-paper)]">
                        {awakening
                          ? `1d10 · Fome atual ${pc.hunger}/5`
                          : `${dice}d10 sem Fome · ${pc.stains} Mancha(s) · DT 1`}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="v5-btn-primary w-full"
                      disabled={busy || (remorse && disabled)}
                      onClick={() => void work(roll)}
                    >
                      {busy ? "Registrando…" : awakening ? "Rolar Rouse" : "Rolar Remorso"}
                    </button>
                  </>
                )}
              </>
            ) : card ? (
              <>
                <strong>
                  {card.humor} · {card.intensity}
                </strong>
                <div className="nb-ritual-card">
                  <p className="text-sm text-[var(--v5-paper)]">
                    {card.disciplines} · {card.bonus}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="v5-btn-primary flex-1"
                    disabled={busy || fed || pc.hunger <= 1}
                    onClick={() => void work(() => apply(false))}
                  >
                    {fed
                      ? "Fome reduzida"
                      : pc.hunger <= 1
                        ? "Fome mínima · consulte o Narrador"
                        : "Saciar 1 de Fome"}
                  </button>
                  {card.intensity !== "Efêmera" && (
                    <button
                      type="button"
                      className="v5-btn-secondary flex-1"
                      disabled={busy || pinned}
                      onClick={() => void work(() => apply(true))}
                    >
                      {pinned ? "✓ Adesivo ativo" : "Colar adesivo (+1 dado)"}
                    </button>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="nb-ritual-card">
                  <p className="text-sm font-semibold text-[var(--v5-type)]">
                    {pc.predatorType || "Caçador"} · {hunt.label}
                  </p>
                </div>
                <label className="grid gap-1 text-xs font-semibold uppercase tracking-wider text-[var(--v5-paper-muted)]">
                  <span>Parada de dados</span>
                  <input
                    type="number"
                    min={1}
                    max={25}
                    value={pool}
                    onChange={(e) => setPool(Number(e.target.value))}
                    className="font-mono-num"
                  />
                </label>
                <div className="space-y-1.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--v5-paper-muted)]">
                    Território & Dificuldade
                  </span>
                  <div className="nb-ritual-districts" role="group" aria-label="Bairro">
                    {[
                      { value: 2, label: "Beco / Periferia", dtLabel: "DT 2" },
                      { value: 3, label: "Centro / Boemia", dtLabel: "DT 3" },
                      { value: 4, label: "Área vigiada / SI", dtLabel: "DT 4" },
                    ].map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        aria-pressed={dt === opt.value}
                        onClick={() => difficulty(opt.value)}
                      >
                        <span>{opt.label}</span>
                        <span className="font-mono-num text-xs text-[var(--v5-brass-soft)]">{opt.dtLabel}</span>
                      </button>
                    ))}
                  </div>
                </div>
                <button
                  type="button"
                  className="v5-btn-primary w-full"
                  disabled={!Number.isInteger(pool) || pool < 1 || pool > 25}
                  onClick={() => {
                    open("");
                    requestDiceRoll({
                      characterId: pc.id,
                      label: "Caça · " + hunt.label,
                      v5Pool: pool,
                      v5Difficulty: dt,
                      onHunt: () => {
                        reveal(resonance());
                        open("Caçar");
                      },
                    });
                  }}
                >
                  Rolar na bandeja
                </button>
              </>
            )}
            {error && (
              <p role="alert" className="text-xs font-semibold text-[#ffd4d6]">
                {error}
              </p>
            )}
          </div>
        </VampModal>
      )}
    </>
  );
}
