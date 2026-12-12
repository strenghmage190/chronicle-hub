"use client";
import { useState } from "react";
import type { Campaign, CharacterData } from "@/lib/v5/types";
import { normalizeEtmos, etmosSummary } from "@/lib/systems/etmos";
import { effects, pair, variants, type Effect } from "@/lib/systems/etmosScene";
import { applyEtmosPair } from "@/lib/firebase/etmos";
import { updateCampaignSettings } from "@/lib/firebase/campaigns";
import { formatFirebaseError } from "@/lib/firebase/auth";

export default function EtmosScene({
  campaign,
  characters,
  owner,
}: {
  campaign: Campaign;
  characters: CharacterData[];
  owner: boolean;
}) {
  const [actor, setActor] = useState(""),
    [target, setTarget] = useState(""),
    [effect, setEffect] = useState<Effect>("Inspirar"),
    [amount, setAmount] = useState(1),
    [busy, setBusy] = useState(false),
    [message, setMessage] = useState("");
  const [lineages, setLineages] = useState<string | null>(null);
  const roster = characters.filter((c) => c.system === "etmos");
  const from = roster.find((c) => c.id === actor),
    to = roster.find((c) => c.id === target);
  const a = normalizeEtmos(from?.systemData),
    b = normalizeEtmos(to?.systemData);
  const canStrike = campaign.etmosFamiliar || effect !== "Golpe do familiar";
  function preview() {
    if (!from || !to || !canStrike) return null;
    try {
      return pair(a, b, effect, amount, target, !!campaign.etmosProezas);
    } catch (e) {
      return e instanceof Error ? e.message : "Confira os participantes.";
    }
  }
  const next = preview();
  async function save(fn: () => Promise<unknown>, text: string) {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      await fn();
      setMessage(text);
    } catch (e) {
      setMessage(e instanceof Error && !("code" in e) ? e.message : formatFirebaseError(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <details className="et-print">
        <summary>Variantes de cenário</summary>
        <fieldset disabled={!owner || busy}>
          {(Object.keys(variants) as (keyof typeof variants)[]).map((k) => (
            <label key={k}>
              <input
                type="checkbox"
                checked={!!campaign[k]}
                onChange={(e) => {
                  const enabled = e.target.checked;
                  void save(
                    () => updateCampaignSettings(campaign.id, { [k]: enabled }),
                    "Cenário atualizado.",
                  );
                }}
              />{" "}
              {variants[k]}
            </label>
          ))}
          <label>
            Origens de linhagem · uma por linha
            <textarea
              maxLength={1200}
              rows={3}
              placeholder="Maré · Respirar na água"
              value={lineages ?? campaign.etmosLineages ?? ""}
              onChange={(e) => setLineages(e.target.value)}
            />
          </label>
          <p>
            As opções entram na criação e edição. Cada uma ocupa uma origem. Deixe em branco para
            desativar.
          </p>
          <button
            disabled={lineages === null}
            onClick={() =>
              void save(async () => {
                await updateCampaignSettings(campaign.id, { etmosLineages: lineages ?? "" });
                setLineages(null);
              }, "Origens atualizadas.")
            }
          >
            Salvar linhagens
          </button>
        </fieldset>
      </details>
      <details className="et-print">
        <summary>Efeito entre oradores</summary>
        {roster.length < 2 ? (
          <p>A mesa precisa de dois oradores.</p>
        ) : (
          <fieldset disabled={busy} onChange={() => setMessage("")}>
            <label>
              Origem
              <select
                value={actor}
                onChange={(e) => {
                  setActor(e.target.value);
                  if (target === e.target.value) setTarget("");
                }}
              >
                <option value="">Escolher orador</option>
                {roster.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} · {c.playerName}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Efeito
              <select value={effect} onChange={(e) => setEffect(e.target.value as Effect)}>
                {effects
                  .filter((x) => campaign.etmosFamiliar || x !== "Golpe do familiar")
                  .map((x) => (
                    <option key={x}>{x}</option>
                  ))}
              </select>
            </label>
            <label>
              Destino
              <select value={target} onChange={(e) => setTarget(e.target.value)}>
                <option value="">Escolher alvo</option>
                {roster
                  .filter((c) => c.id !== actor)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} · {c.playerName}
                    </option>
                  ))}
              </select>
            </label>
            {effect === "Apresentação" && <p>Após 10 minutos de apresentação, aplique a cada espectador. Cada um recupera até 3 de Estresse uma vez por dia.</p>}
            {effect === "Partilhar" && (
              <label>
                Estresse da última magia recebido pelo aliado
                <select value={amount} onChange={(e) => setAmount(+e.target.value)}>
                  <option>1</option>
                  <option>2</option>
                </select>
              </label>
            )}
            {typeof next === "string" ? (
              <p>{next}</p>
            ) : (
              next && (
                <>
                  <strong>Após aplicar</strong>
                  <p>
                    {from?.name} · {etmosSummary(next.actor,campaign.etmosProezas)}
                    {next.actor.interaction && !a.interaction ? " · interação usada" : ""}
                    {next.actor.items !== a.items ? " · −1 carga" : ""}
                  </p>
                  <p>
                    {to?.name} · {etmosSummary(next.target,campaign.etmosProezas)}
                    {next.target.meal ? " · refeição " + next.target.meal : ""}
                    {next.target.dead ? " · morte" : ""}
                  </p>
                  <button
                    className="et-mark"
                    onClick={() =>
                      void save(
                        () => applyEtmosPair(campaign.id, actor, target, effect, amount, [a, b]),
                        effect + " · " + from?.name + " → " + to?.name,
                      )
                    }
                  >
                    Aplicar efeito
                  </button>
                </>
              )
            )}
          </fieldset>
        )}
      </details>
      <p role="status">{message}</p>
    </>
  );
}
