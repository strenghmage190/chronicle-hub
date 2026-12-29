import {eligibleDie,readiness} from "./gammaProfiles";
import { mentorCredit, helpSteps, reportAid } from "./gammaVocations";
import { useGamma, type Sheet } from "./GammaPanel";
import { useState, useEffect, useRef } from "react";
import { subscribeCampaignCharacters, subscribeCharacter } from "@/lib/firebase/characters";
import { safeUuid } from "@/lib/utils";
import type { CharacterData } from "@/lib/v5/types";
import { readOrdemDossier } from "./ordemDossierData";
import { skills, rollFace, mentorEligible, vocationEffect, type Offer } from "./gamma";

// Each actor writes only their own sheet. A transaction checks the other revision on every handoff.
export function GammaHelp({ sheet }: { sheet: Sheet }) {
  const { cid, id, g, m, busy, save, pdLimit } = sheet;
  const [watch, toggle] = useState(false);
  const [rows, set] = useState<CharacterData[]>([]);
  const [training, setTraining] = useState("");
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
  const accepted =
    !!o?.steps && (recipient?.g.mentorAid?.id === o.id || recipient?.g.pending?.mentorAid?.id === o.id);
  const source = peers.find((c) => c.id === r?.source);
  const active = source?.g.offer;
  const matches = active && active.target === id && active.id === r?.id;
  const waiting = r?.status === "aceita";
  const ready = m.identity.role === "Vigilante" && !g.readyUsed && m.pd + g.tempPD >= 2;
  const recovery = vocationEffect(g, m.level).mentor;
  const mentor =
    g.vocation === "Mentor" &&
    g.last &&
    mentorEligible(g.last) &&
    !g.last.claimed &&
    g.last.id !== g.mentorTest;
  const canAid = g.vocation === "Mentor" && g.last?.helpSteps && !g.last.claimed && g.last.id !== g.mentorTest;
  function offer(kind: Offer["kind"], bond = "", basicSteps = 0) {
    if (!recipient) return;
    const help = !basicSteps && kind === "Mentor" && canAid && g.last ? g.last : null;
    const send = () =>
      save(
        {
          ...(help && { mentorTest: help.id }),
          offer: {
            ...(help && { steps: help.helpSteps }),
            ...(basicSteps ? { steps: basicSteps } : {}),
            id: safeUuid(),
            target: recipient.id,
            test: kind === "Motivação" ? "" : (recipient.g.pending?.id ?? ""),
            kind,
            bond,
            index: 0,
            amount: help && mentor ? help.high : 0,
            delivered: false,
          },
        },
        {},
        undefined,
        { id: recipient.id, rev: recipient.rev },
      );
    if (kind === "Prontidão") {
      sheet.ask({
        title: "Oferecer Prontidão?",
        message: "O alvo está em alcance curto?",
        action: "Oferecer",
        accept: send,
      });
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
    if (o.kind === "Prontidão" && ready && other) {
      const cost = readiness(g,m.pd,other.rolls[index]);
      if (!cost) return;
      save(
        { offer: { ...delivery, amount: rollFace(other.faces[index]) }, readyUsed: cost.readyUsed, tempPD: cost.tempPD },
        { "meters.pd": cost.pd },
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
  const applied = useRef("");
  useEffect(()=>{
    if (!watch || busy || !waiting || !matches || !active.delivered || active.kind!=="Prontidão" || p?.id!==active.test || !source) return;
    const key = [active.id,source.rev,g.rev].join(":");
    if (applied.current===key) return;
    applied.current=key;
    apply();
  });
  function apply() {
    if (!source || !matches || !active.delivered || !waiting || !r) return;
    if(active.kind==="Prontidão" && (!p || p.id!==active.test || r.index!==active.index ||
       !(p.rolls[r.index]>1) || !Number.isInteger(active.amount) || active.amount<1 || active.amount>p.faces[r.index])) return;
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
          pending: {
            ...p,
            sources: [...(p.sources ?? []), active.kind],
            rolls: p.rolls.map((v, i) => (i === active.index ? active.amount : v)),
          },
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
          {g.mentorAid && (
            <p>
              Ajuda recebida. Escolha a distribuição dos passos ao testar.{" "}
              <button
                onClick={() =>
                  save({
                    mentorAid: null,
                    mentorReports: reportAid(g, g.mentorAid!),
                  })
                }
              >
                Dispensar
              </button>
            </p>
          )}
          {!waiting &&
            peers.map((c) => {
              const a = c.g.offer;
              if (!a || a.delivered || a.target !== id || a.id === r?.id || (a.test && p?.id !== a.test))
                return null;
              if (
                a.steps &&
                (![1, 2].includes(a.steps) ||
                  a.kind !== "Mentor" ||
                  !Number.isInteger(a.amount) ||
                  a.amount < 0 ||
                  a.amount > 12)
              )
                return null;
              if (
                a.steps &&
                (g.mentorAid ||
                  p?.mentorAid ||
                  g.mentorReports.some((report) => report.id === a.id) ||
                  (!a.test && p))
              )
                return null;
              const selected = a.kind==="Prontidão" && p ? eligibleDie(p.rolls,index) : index;
              const respond = (accept: boolean) => {
                if (accept && a.steps) {
                  const aid = { id: a.id, source: c.id, steps: a.steps, amount: a.amount };
                  return save(
                    {
                      receipt: { id: a.id, source: c.id, index: 0, status: "aplicada" },
                      ...(p ? { pending: { ...p, mentorAid: aid } } : { mentorAid: aid }),
                    },
                    {},
                    undefined,
                    { id: c.id, rev: c.rev },
                  );
                }
                return save(
                  { receipt: { id: a.id, source: c.id, index:selected, status: accept ? "aceita" : "recusada" } },
                  {},
                  undefined,
                  { id: c.id, rev: c.rev },
                );
              };
              return (
                <article key={a.id}>
                  {c.name} · {a.kind}
                  {a.kind==="Prontidão" && <p>Ao aceitar, a nova face substituirá a anterior mesmo se for menor.</p>}
                  {a.steps ? (
                    <p>
                      {a.test ? "Teste já rolado" : a.steps + " passo(s) no próximo teste"}
                      {a.amount > 0 ? " · RA " + a.amount : ""}
                    </p>
                  ) : (
                    a.test &&
                    p && (
                      <select
                        value={selected}
                        aria-label="Dado da ajuda"
                        onChange={(e) => select(+e.target.value)}
                      >
                        {p.rolls.map((v, i) => (
                          <option key={i} value={i} disabled={a.kind === "Prontidão" && v === 1}>
                            Dado {i + 1} · {v}
                          </option>
                        ))}
                      </select>
                    )
                  )}
                  <button
                    disabled={a.kind === "Prontidão" && (!p || selected<0)}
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
                <button disabled={o.kind==="Prontidão" && (!ready || !recipient?.g.pending || recipient.g.pending.id!==o.test || !(recipient.g.pending.rolls[response.index]>1))} onClick={deliver}>
                  Confirmar {o.kind}
                  {o.kind === "Prontidão" ? " · 2 PD" : ""}
                </button>
              )}
              {accepted && <p>Aguardando resultado do aliado.</p>}
              {!accepted && (!o.delivered || response?.status !== "aceita") && (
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
                  {ready && recipient.g.pending && recipient.g.pending.rolls.some(v=>v>1) && (
                    <button onClick={() => offer("Prontidão")}>Oferecer Prontidão</button>
                  )}
                  {canAid &&
                  g.last &&
                  !recipient.g.mentorAid &&
                  !recipient.g.pending?.mentorAid &&
                  (!recipient.g.pending || mentor) ? (
                    <button onClick={() => offer("Mentor")}>
                      Oferecer ajuda{!recipient.g.pending ? " · " + g.last.helpSteps + " passo(s)" : ""}
                      {mentor ? " · RA " + g.last.high : ""}
                    </button>
                  ) : (
                    !canAid &&
                    mentor &&
                    recipient.g.pending && (
                      <button onClick={() => offer("Mentor")}>Oferecer RA {g.last?.high}</button>
                    )
                  )}
                  {g.vocation === "Mentor" && !recipient.g.pending && !recipient.g.mentorAid && (
                    <label>
                      Ajudar sem teste de RA
                      <select value={training} onChange={(e) => setTraining(e.target.value)}>
                        <option value="">Escolher perícia treinada</option>
                        {skills
                          .filter((s) => sheet.value(s.name) >= 6)
                          .map((s) => (
                            <option value={s.name} key={s.name}>
                              {s.name} · d{sheet.value(s.name)}
                            </option>
                          ))}
                      </select>
                      {training && !!helpSteps(sheet.value(training)) && (
                        <button onClick={() => offer("Mentor", "", helpSteps(sheet.value(training)))}>
                          Oferecer {helpSteps(sheet.value(training))} passo(s)
                        </button>
                      )}
                    </label>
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

// Apenas o dono da ficha credita PD. A mesma oferta é consumida na transação que confere as duas revisões.
export function MentorSettlement() {
  const { cid, id, g, m, save, busy, pdLimit } = useGamma()!;
  const offer = g.offer!;
  const [peer, setPeer] = useState<CharacterData | null>(null);
  const sent = useRef("");
  useEffect(() => subscribeCharacter(cid, offer.target, setPeer, () => setPeer(null)), [cid, offer.target]);
  useEffect(() => {
    if (
      busy ||
      !peer ||
      peer.isPrivate ||
      peer.id !== offer.target ||
      peer.systemData?.ordemEdition !== "vigilia"
    )
      return;
    const other = readOrdemDossier(peer, "vigilia").gamma;
    const report = other.mentorReports.find((r) => r.source === id && r.id === offer.id);
    if (!report) return;
    const key = [offer.id, g.rev, other.rev].join(":");
    if (sent.current === key) return;
    sent.current = key;
    const pd = mentorCredit(offer.id, report, vocationEffect(g, m.level).mentor, m.pd, pdLimit);
    const gained = pd === undefined ? 0 : Math.max(0, pd - m.pd);
    void save(
      { offer: null, warn: gained ? "Mentor · +" + gained + " PD" : "Ajuda concluída" },
      gained ? { "meters.pd": pd } : {},
      undefined,
      { id: peer.id, rev: other.rev },
    );
  }, [busy, peer, offer, id, g, m, pdLimit, save]);
  return null;
}
