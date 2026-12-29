import { useState, useEffect } from "react";
import { subscribeCampaignCharacters } from "@/lib/firebase/characters";
import { safeUuid } from "@/lib/utils";
import type { CharacterData } from "@/lib/v5/types";
import type { Sheet } from "./GammaPanel";
import { readOrdemDossier } from "./ordemDossierData";
import { loss, rollFace, mentorEligible, vocationEffect, type Offer } from "./gamma";

// Each actor writes only their own sheet. A transaction checks the other revision on every handoff.
export function GammaHelp({ sheet }: { sheet: Sheet }) {
  const { cid, id, g, m, busy, save, pdLimit } = sheet;
  const [watch, toggle] = useState(false);
  const [rows, set] = useState<CharacterData[]>([]);
  const [target, pick] = useState("");
  const [index, select] = useState(0);
  const [failed, fail] = useState(false);
  useEffect(
    () =>
      watch
        ? subscribeCampaignCharacters(cid, set, () => {
            fail(true);
            set([]);
          })
        : undefined,
    [cid, watch],
  );
  const peers = rows
    .filter((c) => c.id !== id && !c.isPrivate && c.systemData?.ordemEdition === "vigilia")
    .map((c) => {
      const { gamma } = readOrdemDossier(c, "vigilia");
      return { id: c.id, name: c.name, g: gamma, rev: gamma.rev };
    });
  const { offer: o, receipt: r, pending: p } = g;
  const recipient = peers.find((c) => c.id === (o?.target ?? target));
  const response = recipient?.g.receipt;
  const source = peers.find((c) => c.id === r?.source);
  const active = source?.g.offer;
  const matches = active && active.target === id && active.id === r?.id;
  const waiting = r?.status === "aceita";
  const ready = m.identity.role === "Vigilante" && !g.readyUsed && m.pd + g.tempPD >= 2;
  const recovery = vocationEffect(g,m.level).mentor;
  const mentor =
    g.vocation === "Mentor" &&
    g.last && mentorEligible(g.last) &&
    !g.last.claimed && g.last.id !== g.mentorTest;
  function offer(kind: Offer["kind"], bond = "") {
    if (!recipient) return;
    const send = () => save(
      {
        offer: {
          id: safeUuid(),
          target: recipient.id,
          test: kind === "Motivação" ? "" : (recipient.g.pending?.id ?? ""),
          kind,
          bond,
          index: 0,
          amount: 0,
          delivered: false,
        },
      },
      {},
      undefined,
      { id: recipient.id, rev: recipient.rev },
    );
    if (kind === "Prontidão") {
      sheet.ask({ title: "Oferecer Prontidão?", message: "O alvo está em alcance curto?", action: "Oferecer", accept: send });
    } else if (kind === "Motivação") {
      sheet.ask({
        title: "Oferecer Motivação?",
        message: "Descreva a ajuda à mesa. O texto não será enviado.",
        reason: "Como este vínculo ajuda?",
        action: "Oferecer",
        accept: send,
      });
    } else send();
  }
  function deliver() {
    if (!o || !recipient || o.delivered || response?.id !== o.id || response.status !== "aceita") return;
    const index = response.index;
    const other = recipient.g.pending;
    if (o.kind !== "Motivação" && (!other || other.id !== o.test || !other.faces[index])) return;
    const peer = { id: recipient.id, rev: recipient.rev };
    const delivery = { ...o, index, delivered: true };
    if (o.kind === "Prontidão" && ready && other && other.rolls[index] > 1) {
      const cost = loss(m.pd, g.tempPD, 2);
      save(
        { offer: { ...delivery, amount: rollFace(other.faces[index]) }, readyUsed: true, tempPD: cost.temp },
        { "meters.pd": cost.current },
        undefined,
        peer,
      );
    } else if (o.kind === "Mentor" && mentor && g.last) {
      save({ offer: { ...delivery, amount: g.last.high }, mentorTest: g.last.id }, {}, undefined, peer);
    } else if (o.kind === "Motivação") {
      const b = g.bonds.find((b) => b.id === o.bond && !b.used && b.degree >= 2);
      if (!b) return;
      const d = b.degree === 2 ? 4 : 8;
      save(
        {
          offer: { ...delivery, amount: rollFace(d) + rollFace(d) },
          bonds: g.bonds.map((x) => (x === b ? { ...x, used: true } : x)),
        },
        {},
        undefined,
        peer,
      );
    }
  }
  function apply() {
    if (!source || !matches || !active.delivered || !waiting || !r) return;
    const receipt = { ...r, status: "aplicada" as const },
      peer = { id: source.id, rev: source.rev };
    const warn = active.kind + " · " + source.name + " · " + active.amount;
    if (active.kind === "Motivação")
      save({ receipt, warn }, { "meters.pd": Math.min(pdLimit, m.pd + active.amount) }, undefined, peer);
    else if (p && p.id === active.test)
      save(
        {
          receipt,
          warn,
          pending: { ...p, sources:[...(p.sources??[]),active.kind], rolls: p.rolls.map((v, i) => (i === active.index ? active.amount : v)) },
        },
        {},
        undefined,
        peer,
      );
  }
  return (
    <details onToggle={(e) => toggle(e.currentTarget.open)}>
      <summary>Ajuda entre agentes{waiting || o ? " · em curso" : ""}</summary>
      {watch && (
        <fieldset disabled={busy}>
          {failed && <p>Não foi possível consultar a equipe.</p>}
          {waiting &&
            r &&
            (matches ? (
              <p>
                {active.kind} ·{" "}
                {active.delivered ? (
                  <button onClick={apply}>Aplicar {active.amount}</button>
                ) : (
                  "Aguardando confirmação"
                )}
              </p>
            ) : (
              <p>
                Reação indisponível. <button onClick={() => save({ receipt: null })}>Liberar teste</button>
              </p>
            ))}
          {!waiting &&
            peers.map((c) => {
              const a = c.g.offer;
              if (!a || a.delivered || a.target !== id || a.id === r?.id || (a.test && p?.id !== a.test))
                return null;
              const respond = (accept: boolean) =>
                save(
                  { receipt: { id: a.id, source: c.id, index, status: accept ? "aceita" : "recusada" } },
                  {},
                  undefined,
                  { id: c.id, rev: c.rev },
                );
              return (
                <article key={a.id}>
                  {c.name} · {a.kind}
                  {a.test && p && (
                    <select value={index} aria-label="Dado da ajuda" onChange={(e) => select(+e.target.value)}>
                      {p.rolls.map((v, i) => (
                        <option key={i} value={i} disabled={a.kind === "Prontidão" && v === 1}>
                          Dado {i + 1} · {v}
                        </option>
                      ))}
                    </select>
                  )}
                  <button
                    disabled={a.kind === "Prontidão" && (!p || !(p.rolls[index] > 1))}
                    onClick={() => respond(true)}
                  >
                    Aceitar
                  </button>
                  <button onClick={() => respond(false)}>Recusar</button>
                </article>
              );
            })}
          {o ? (
            <article>
              {o.kind} · {recipient?.name} · {response?.id === o.id ? response.status : "aguardando"}
              {response?.id === o.id && response.status === "aceita" && !o.delivered && (
                <button onClick={deliver}>
                  Confirmar {o.kind}
                  {o.kind === "Prontidão" ? " · 2 PD" : ""}
                </button>
              )}
              {(!o.delivered || response?.status !== "aceita") && (
                <button onClick={() => save({ offer: null })}>{o.delivered ? "Concluir" : "Cancelar"}</button>
              )}
              {o.kind === "Mentor" &&
                o.delivered &&
                recipient?.g.last?.id === o.test &&
                recipient.g.last.outcome.startsWith("Sucesso") &&
                recovery > 0 && (
                  <button
                    onClick={() => save({ offer: null }, { "meters.pd": Math.min(pdLimit, m.pd + recovery) })}
                  >
                    Sucesso relevante · recuperar {recovery} PD
                  </button>
                )}
            </article>
          ) : (
            <>
              <select aria-label="Ajudar agente" value={target} onChange={(e) => pick(e.target.value)}>
                <option value="">Escolher agente</option>
                {peers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {recipient && (
                <>
                  {ready && recipient.g.pending && (
                    <button onClick={() => offer("Prontidão")}>Oferecer Prontidão</button>
                  )}
                  {mentor && recipient.g.pending && (
                    <button onClick={() => offer("Mentor")}>Oferecer RA {g.last?.high}</button>
                  )}
                  {g.bonds
                    .filter((b) => !b.used && b.degree >= 2)
                    .map((b) => (
                      <button key={b.id} onClick={() => offer("Motivação", b.id)}>
                        Motivar · {b.name}
                      </button>
                    ))}
                </>
              )}
            </>
          )}
          <small>Feche a janela do teste para aceitar ajuda. Só fichas públicas da Gamma aparecem aqui.</small>
        </fieldset>
      )}
    </details>
  );
}
