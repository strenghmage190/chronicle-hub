import { createDiceId } from "@/lib/dice/createDiceId";
import { useEffect, useState } from "react";
import { FreeRoller } from "../../../packages/beyonders-sheet/src/features/narrative-dice/components/FreeRoller";
import {
  calcularResumoNumericoLivre,
  OPCOES_RESOLUCAO_LIVRE,
  type DadoLivreConfig,
  type ResolucaoNumericaLivre,
  type ResultadoLivre,
} from "../../../packages/beyonders-sheet/src/features/narrative-dice/components/types";
import { rolarUmDado, type TipoDado } from "../../../packages/beyonders-sheet/utils/narrativeDiceSystem";
import { evaluateBeyonders, rollBeyondersPool } from "@/lib/dice/engine";
import { saveInitiativeState, subscribeInitiativeState } from "@/lib/firebase/live";
import type { CampaignInitiativeState, InitiativeEntry } from "@/lib/v5/types";

export function Sacola({
  onRoll,
}: {
  onRoll: (results: ResultadoLivre[], numeric: number, bonus: number) => void;
}) {
  const [bag, setBag] = useState<DadoLivreConfig[]>([]);
  const [mode, setMode] = useState<ResolucaoNumericaLivre>("soma");
  const [numeric, setNumeric] = useState(0),
    [bonus, setBonus] = useState(0);
  const count = bag.reduce((n, d) => n + d.qtd, 0);
  function change(d: Omit<DadoLivreConfig, "qtd">, n: number) {
    if (n > 0 && count >= 60) return;
    setBag((prev) => {
      const found = prev.find((v) => v.tipo === d.tipo && v.categoria === d.categoria);
      return found
        ? prev.map((v) => (v === found ? { ...v, qtd: v.qtd + n } : v)).filter((v) => v.qtd > 0)
        : [...prev, { ...d, qtd: n }];
    });
  }
  function roll() {
    const results = bag.flatMap((d) =>
      Array.from({ length: d.qtd }, (_, i): ResultadoLivre => {
        const id = d.categoria + d.tipo + i;
        const die = d.categoria === "narrativo" ? rolarUmDado(d.tipo as TipoDado, id) : null;
        return {
          id,
          tipo: d.tipo,
          categoria: d.categoria,
          valorNumerico: die?.valorNumerico ?? 1 + Math.floor(Math.random() * Number(d.tipo.slice(1))),
          simbolos: die?.simbolos.filter((s) => s !== "null") ?? [],
        };
      }),
    );
    onRoll(results, calcularResumoNumericoLivre(results, mode, numeric).final, bonus);
  }
  return (
    <>
      <FreeRoller
        livreDados={bag}
        livreResolucaoNumerica={mode}
        livreBonusNumerico={numeric}
        livreBonusNarrativo={bonus}
        formulaLivre={bag.map((d) => d.qtd + "× " + d.label).join(" + ")}
        descricaoResolucaoLivre={OPCOES_RESOLUCAO_LIVRE.find((o) => o.valor === mode)!.label}
        onAdicionarDadoLivre={(d) => change(d, 1)}
        onAlterarQtdDadoLivre={(tipo, cat, n) =>
          change(bag.find((d) => d.tipo === tipo && d.categoria === cat)!, n)
        }
        onRemoverDadoLivre={(tipo, cat) => setBag(bag.filter((d) => d.tipo !== tipo || d.categoria !== cat))}
        onMudarResolucaoNumerica={setMode}
        onMudarBonusNumerico={setNumeric}
        onMudarBonusNarrativo={setBonus}
      />
      <button className="loom-primary" disabled={!count} onClick={roll}>
        Rolar dados
      </button>
    </>
  );
}

interface Fighter {
  id: string;
  name: string;
  rac: number;
  per: number;
  characterId?: string;
}
export function OrdemDeIniciativa({
  campaignId,
  gm,
  characterId,
  name,
  rac,
  per,
}: {
  campaignId: string;
  gm: boolean;
  characterId?: string;
  name: string;
  rac: number;
  per: number;
}) {
  const [fighters, setFighters] = useState<Fighter[]>(() => [
    { id: createDiceId(), name, rac, per, characterId },
  ]);
  const [order, setOrder] = useState<InitiativeEntry[]>([]);
  const [tracker, setTracker] = useState<CampaignInitiativeState>();
  const [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  useEffect(() => (gm ? subscribeInitiativeState(campaignId, setTracker) : undefined), [gm, campaignId]);
  function edit(next: Fighter[]) {
    setOrder([]);
    setMessage("");
    setFighters(next);
  }
  function determine() {
    setMessage("");
    setOrder(
      fighters
        .map((f) => {
          const total = evaluateBeyonders(
            rollBeyondersPool(f.rac, 0).map((d) => ({ ...d, selecionado: true })),
          );
          return {
            ...f,
            initiative: total.sucessos,
            kind: f.characterId ? ("pc" as const) : ("npc" as const),
            conditions: [],
            notes: "Percepção " + f.per,
          };
        })
        .sort((a, b) => b.initiative - a.initiative || b.per - a.per),
    );
  }
  async function send() {
    if (!tracker || busy) return;
    setBusy(true);
    try {
      const entries = [...tracker.entries];
      for (const f of order) {
        const i = entries.findIndex(
          (e) => e.id === f.id || (e.characterId && e.characterId === f.characterId),
        );
        if (i >= 0) entries[i] = { ...entries[i], initiative: f.initiative };
        else entries.push(f);
      }
      if (entries.length > 60) throw Error("O tracker comporta até 60 combatentes.");
      const turns = new Map(order.map((e, i) => [e.characterId ?? e.id, i]));
      entries.sort(
        (a, b) =>
          b.initiative - a.initiative ||
          (turns.get(a.characterId ?? a.id) ?? Infinity) - (turns.get(b.characterId ?? b.id) ?? Infinity),
      );
      const activeId = tracker.active ? tracker.entries[tracker.turnIndex]?.id : undefined;
      await saveInitiativeState(
        campaignId,
        {
          ...tracker,
          active: true,
          entries,
          turnIndex: Math.max(
            0,
            entries.findIndex((e) => e.id === activeId),
          ),
        },
        tracker,
      );
      setMessage("Ordem enviada ao tracker.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "Erro ao enviar iniciativa.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="loom-panel space-y-3">
      <h3>Ordem de iniciativa</h3>
      {fighters.map((f) => (
        <div className="loom-fighter" key={f.id}>
          <label>
            Combatente
            <input
              maxLength={80}
              value={f.name}
              onChange={(e) => edit(fighters.map((v) => (v === f ? { ...f, name: e.target.value } : v)))}
            />
          </label>
          {(["rac", "per"] as const).map((k) => (
            <label key={k}>
              {k === "rac" ? "Raciocínio" : "Percepção"}
              <input
                type="number"
                min={0}
                max={30}
                value={f[k]}
                onChange={(e) =>
                  edit(
                    fighters.map((v) =>
                      v === f
                        ? { ...f, [k]: Math.min(30, Math.max(0, Math.trunc(Number(e.target.value)))) }
                        : v,
                    ),
                  )
                }
              />
            </label>
          ))}
          <button
            aria-label={"Remover " + f.name}
            disabled={fighters.length === 1}
            onClick={() => edit(fighters.filter((v) => v !== f))}
          >
            ×
          </button>
        </div>
      ))}
      <button
        disabled={fighters.length >= 60}
        onClick={() => edit([...fighters, { id: createDiceId(), name: "", rac: 2, per: 1 }])}
      >
        + Adicionar combatente
      </button>
      <button className="loom-primary" disabled={fighters.some((f) => !f.name.trim())} onClick={determine}>
        Determinar iniciativa
      </button>
      {order.length > 0 && (
        <>
          <ol>
            {order.map((f, i) => (
              <li key={f.id}>
                {i + 1}. {f.name} · {f.initiative} sucessos · {f.notes}
              </li>
            ))}
          </ol>
          {gm && (
            <button disabled={busy || !tracker} onClick={() => void send()}>
              Enviar para Tracker da Mesa
            </button>
          )}
        </>
      )}
      {message && <p role="status">{message}</p>}
    </section>
  );
}
