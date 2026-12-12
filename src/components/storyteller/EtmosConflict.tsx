"use client";
import { Stamp } from "../character/etmos/Stamp";
import { useEffect, useRef, useState } from "react";
import { safeUuid } from "@/lib/utils";
import type { CharacterData, CampaignInitiativeState, InitiativeEntry } from "@/lib/v5/types";
import { subscribeInitiativeState, saveInitiativeState, readInitiativeState } from "@/lib/firebase/live";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  bestiary,
  complexity,
  creature,
  actions,
  profile,
  rollOrder,
  advanceTurn,
} from "@/lib/systems/etmosDesk";
import { grades, costs, thresholds } from "@/lib/systems/etmos";
import { EtmosModal } from "../character/etmos/EtmosModal";

export function Conflict({ cid, chars }: { cid: string; chars: CharacterData[] }) {
  const [state, set] = useState<CampaignInitiativeState>(),
    [open, show] = useState(false),
    [error, fail] = useState(""),
    [busy, lock] = useState(false);
  const latest = useRef<CampaignInitiativeState | undefined>(undefined);
  useEffect(
    () =>
      subscribeInitiativeState(
        cid,
        (s) => {
          latest.current = s;
          set(s);
        },
        (e) => fail(formatFirebaseError(e)),
      ),
    [cid],
  );
  if (!state) return <p role="status">{error || "Consultando a iniciativa…"}</p>;
  const s = state,
    rows = s.entries,
    current = rows[s.turnIndex];
  async function save(next: CampaignInitiativeState) {
    if (next.entries.length > 60) {
      fail("A cena comporta até 60 participantes.");
      return;
    }
    lock(true);
    fail("");
    set(next);
    try {
      await saveInitiativeState(cid, next, s);
      const fresh = await readInitiativeState(cid);
      latest.current = fresh;
      set(fresh);
    } catch (e) {
      set(latest.current);
      fail(e instanceof Error && !("code" in e) ? e.message : formatFirebaseError(e));
    } finally {
      lock(false);
    }
  }
  function update(entries: InitiativeEntry[]) {
    const index = entries.findIndex((e) => e.id === current?.id);
    return save({
      ...s,
      entries,
      active: !!entries.length,
      turnIndex: index >= 0 ? index : Math.min(s.turnIndex, Math.max(0, entries.length - 1)),
    });
  }
  const absent = chars.filter((c) => !rows.some((e) => e.characterId === c.id));
  return (
    <>
      <fieldset disabled={busy} className="br-line">
        <strong>Rodada {s.round}</strong>
        <button
          disabled={!absent.length}
          onClick={() =>
            update([
              ...rows,
              ...absent.map((c) => ({
                id: safeUuid(),
                characterId: c.id,
                kind: "pc" as const,
                name: c.name,
                initiative: 0,
                conditions: [],
                notes: "",
              })),
            ])
          }
        >
          <Stamp kind="turma" />Puxar turma
        </button>
        <button onClick={() => show(true)}><Stamp kind="saci" />+ Bestiário / NPC</button>
        <button
          disabled={!rows.length}
          onClick={() =>
            save({ ...s, active: true, turnIndex: 0, round: 1, entries: rollOrder(rows, chars) })
          }
        >
          <Stamp kind="dado" />Rolar iniciativa
        </button>
      </fieldset>
      <small>
        Iniciativa compartilhada com a mesa. Rolar inicia a rodada 1. Entradas sem ficha mantêm o valor
        manual.
      </small>
      {error && <p role="alert">{error}</p>}
      {rows.map((e, i) => {
        const b = profile(e),
          active = current === e && s.active;
        const patch = (part: Partial<InitiativeEntry>) =>
          update(rows.map((r) => (r === e ? { ...r, ...part } : r)));
        function move(to: number) {
          const copy = rows.slice();
          copy.splice(i, 1);
          copy.splice(to, 0, e);
          void update(copy);
        }
        function toggle(label: string) {
          return patch({
            conditions: e.conditions.includes(label)
              ? e.conditions.filter((c) => c !== label)
              : [...e.conditions, label],
          });
        }
        return (
          <fieldset disabled={busy} key={e.id} className="br-turn" data-active={active}>
            <div className="br-line">
              <input
                key={e.initiative}
                aria-label={"Iniciativa de " + e.name}
                type="number"
                defaultValue={e.initiative}
                onKeyDown={(ev) => {
                  if (ev.key === "Enter") ev.currentTarget.blur();
                }}
                onBlur={(ev) => {
                  const n = ev.target.valueAsNumber;
                  if (Number.isSafeInteger(n) && n !== e.initiative) void patch({ initiative: n });
                  else ev.target.value = String(e.initiative);
                }}
              />
              <h3>
                {active ? "▶ " : ""}
                {e.name}
              </h3>
              <button aria-label={"Subir " + e.name} disabled={!i} onClick={() => move(i - 1)}>
                ↑
              </button>
              <button
                aria-label={"Descer " + e.name}
                disabled={i === rows.length - 1}
                onClick={() => move(i + 1)}
              >
                ↓
              </button>
              <button aria-label={"Remover " + e.name} onClick={() => update(rows.filter((r) => r !== e))}>
                ×
              </button>
            </div>
            <div className="br-line">
              {actions.map((label, j) => {
                const used = e.conditions.includes(label);
                return (
                  (active || j === 3) && (
                    <button
                      key={label}
                      aria-pressed={used}
                      disabled={!used && e.conditions.length >= 12}
                      onClick={() => toggle(label)}
                    >
                      {j === 3 ? (used ? "Reação usada" : "Reação livre") : label}
                    </button>
                  )
                );
              })}
            </div>
            {e.kind !== "pc" &&
              e.sceneResources
                ?.filter((r) => r.id.startsWith("et-"))
                .map((r) => (
                  <div className="br-line" key={r.id}>
                    {r.label} {r.current}/{r.max}
                    {[-1, 1].map((delta) => (
                      <button
                        key={delta}
                        disabled={!r.current && delta < 0}
                        aria-label={(delta < 0 ? "Diminuir " : "Aumentar ") + r.label + " de " + e.name}
                        onClick={() =>
                          patch({
                            sceneResources: e.sceneResources?.map((x) =>
                              x === r ? { ...x, current: x.current + delta } : x,
                            ),
                          })
                        }
                      >
                        {delta < 0 ? "−" : "+"}
                      </button>
                    ))}
                  </div>
                ))}
            {b && (
              <details>
                <summary>
                  Detalhes · {b.move} m · {complexity(b.mind)}
                </summary>
                <p>
                  Corpo {b.body} · Mente {b.mind} · Alma {b.soul}
                  {b.custom ? " · Variante da mesa" : ""}
                </p>
                <p>{b.details || "Ficha base. Escolha aptidões e ataques para esta cena."}</p>
              </details>
            )}
          </fieldset>
        );
      })}
      {!!rows.length && (
        <button
          className="br-cut"
          disabled={busy}
          onClick={() => save(s.active ? advanceTurn(s) : { ...s, active: true })}
        >
          {s.active ? "Próximo turno »" : "Iniciar combate"}
        </button>
      )}
      <EtmosModal
        open={open}
        title="Bestiário de Brasilis"
        subtitle="Adicionar à iniciativa visível para a mesa"
        onClose={() => show(false)}
        size="lg"
      >
        <div className="br-paper br-beasts">
          {bestiary.map((b) => (
            <button
              key={b.name}
              onClick={() => {
                show(false);
                void update([...rows, creature(b, safeUuid())]);
              }}
            >
              <b>{b.name}</b>
              <small>
                {b.custom ? "Variante da mesa · " : ""}
                {4 + b.body} F · {4 + b.soul} E · {b.move} m
              </small>
            </button>
          ))}
        </div>
      </EtmosModal>
    </>
  );
}

export function Reference({ proezas }: { proezas: boolean }) {
  const [page, choose] = useState(0);
  const tabs = [
    [
      "Dificuldades",
      "132–133",
      [
        "Menos de 6 · Simples",
        ...(proezas
          ? ["6–8 · Fácil", "9–11 · Mediano", "12–16 · Árduo", "17+ · Difícil"]
          : ["6 · Fácil", "7–10 · Mediano", "11–14 · Árduo", "15+ · Difícil"]),
        "Ataque não mágico · DT 6, antes de modificadores.",
        "Bônus extraordinário · +1, +2 ou +3. Não repita um teste falho na mesma cena.",
      ],
    ],
    [
      "Magia",
      "118–120, 141",
      [
        ...grades.map((g, i) => g + " · " + costs[i] + " Estresse · Mente " + thresholds[i] + "+"),
        "Defesa mágica · +1 por grau acima do oponente.",
        "Completa anula. Parcial reduz 1 ou 2 Ferimentos, mínimo 1. Ineficaz mantém o dano.",
      ],
    ],
    [
      "Fadiga",
      "120",
      [
        "Limite base · " + (proezas ? 6 : 4) + " + Alma",
        (proezas ? "+1 a +5" : "+5") + " · Cansado, recebe +1 Ferimento ao sofrer dano.",
        "+6 a +8 · Exausto. Magia não trivial falha se 2d6 superar Corpo + 4.",
        "+9 ou mais · Esgotado. Se 2d6 superar Corpo + 3, morre após conjurar magia não trivial.",
      ],
    ],
    [
      "Ferimentos",
      "146, 155",
      [
        "1 · Superficial",
        "2 · Severo",
        "3 · Possivelmente letal",
        "4 · Letal",
        "Orador · 4 + metade de Corpo, arredondada para baixo. Criatura · 4 + Corpo.",
        "Acima do limite perde a consciência. Ao acordar, +3 Estresse.",
        "Morte ao receber outro ferimento inconsciente ou alcançar 4 acima do limite.",
      ],
    ],
    [
      "Descanso",
      "148",
      [
        "Parcial · −1 Ferimento e −3 Estresse.",
        "Completo · −2 Ferimentos e zera Estresse.",
        "Tratamento médico · −2 Ferimentos extras. No limite, sem médico, completo vale parcial e parcial não recupera.",
        "Mundo oposto · completo vale parcial e parcial não recupera.",
        "Mais de 24 h sem descanso completo · +1 Ferimento e +2 Estresse.",
      ],
    ],
    [
      "Provas e encantamentos",
      "171, 184",
      [
        "Prova · 2d6 + aulas e estudo. Passa com 11, gabarita com 16 e recebe +1 Empenho extra por dia.",
        "Cola · Ladinagem e Enganar, DT 8.",
        "Simples · 5 PP, Artesão 1",
        "Sofisticado · 10 PP, Artesão 2",
        "Primoroso · 15 PP, Artesão 3",
        "Totem · até 21 PP",
      ],
    ],
  ] as const;
  return (
    <>
      <div className="br-line br-index">
        {tabs.map(([name], i) => (
          <button key={name} aria-pressed={page === i} onClick={() => choose(i)}>
            {name}
          </button>
        ))}
      </div>
      <div className="br-lines">
        <small>
          {proezas ? "Com Proezas" : "Livro-base"} · pág. {tabs[page][1]}
        </small>
        {tabs[page][2].map((l) => (
          <p key={l}>{l}</p>
        ))}
      </div>
    </>
  );
}
