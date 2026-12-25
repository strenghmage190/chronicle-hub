"use client";
import { useState, useEffect, type ReactNode } from "react";
import { useCampaign } from "../providers/CampaignProvider";
import { useInitiative } from "../live/useInitiative";
import { SafetyControls } from "./TableSafety";
import dynamic from "next/dynamic";
import { LoadingRows } from "@/components/layout/SectionLoading";
import { MasqueradeTension } from "../storyteller/MasqueradeTension";
import { SecretNotesView } from "../character/SecretNotesPanel";
import { saveStorytellerSecret, subscribeStorytellerSecret } from "@/lib/firebase/characters";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { publishWorldClock, subscribeWorldClock } from "@/lib/firebase/live";
import { createNpc } from "@/lib/firebase/wiki";
import { enemyPreset } from "@/lib/wiki/enemies";
import { adjustNpcEnemyHp, subscribeNpcStatblock } from "@/lib/firebase/npcStatblocks";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { forceRouseCheck } from "@/lib/firebase/dice";
import { NightRoster } from "./NightRoster";
import { NightClock } from "./NightClock";
import { Dices, Moon, Radio } from "lucide-react";
import { BLOOD_POTENCY_TABLE } from "@/lib/v5/constants";
import type { CampaignWorldClock, CharacterData, NpcPublic, NpcEnemyStatblock } from "@/lib/v5/types";
import { spcs, urbanPrey } from "@/lib/v5/nightScene";
import { navigateShieldTabs, ShieldActions } from "../storyteller/ShieldActions";
import "./night-board.css";
import "./night-support.css";

const SessionRollFeed = dynamic(() => import("../storyteller/SessionRollFeed").then((m) => m.SessionRollFeed), {
  loading: () => <LoadingRows label="Carregando rolagens…" />,
});

function Cheat() {
  const [tab, choose] = useState(0);
  return (
    <>
      <div className="nb-tools">
        {["Dificuldades", "Frenesi", "Potência", "Compulsões", "Combate"].map((s, i) => (
          <button key={s} aria-pressed={i === tab} onClick={() => choose(i)}>
            {s}
          </button>
        ))}
      </div>
      {tab === 2 ? (
        BLOOD_POTENCY_TABLE.map((l) => (
          <details key={l.level}>
            <summary>
              PB {l.level} · Impulso {l.bloodSurge}
            </summary>
            Cura {l.mending} · Poder {l.powerBonus} · Rouse {l.rouseReroll} · Severidade {l.baneSeverity} ·{" "}
            {l.feedingPenalty}
          </details>
        ))
      ) : (
        <p>
          {
            [
              "2 simples · 3 moderada · 4 desafiadora · 5 difícil · 6 muito difícil · 7 ou mais quase impossível. Cada par de 10 vale quatro sucessos.",
              "Vontade disponível + um terço da Humanidade, arredondado para baixo. Sem dados de Fome. Defina a dificuldade conforme o gatilho.",
              "",
              "Fome, Domínio, Dano, Paranoia ou Clã. Aplique −2 às ações afetadas até resolver a compulsão.",
              "Após três rodadas, reavalie a vantagem. Dano da arma + margem. Registre Superficial ou Agravado conforme o ataque e a vítima.",
            ][tab]
          }
        </p>
      )}
    </>
  );
}

function Enemy({ cid, npc }: { cid: string; npc: NpcPublic }) {
  const [block, set] = useState<NpcEnemyStatblock | null>(null);
  const [error, fail] = useState("");
  useEffect(
    () => subscribeNpcStatblock(cid, npc.id, set, (e) => fail(formatFirebaseError(e))),
    [cid, npc.id],
  );
  return (
    <article className="ns-enemy">
      <h3>{npc.name}</h3>
      {block && (
        <>
          <p>
            {block.archetype} · Vitalidade {block.hpMax} · Vontade {block.willpowerCurrent}/
            {block.willpowerMax}
          </p>
          <div className="nb-tools">
            {(["physical", "social", "mental"] as const).map((key, i) => (
              <button
                key={key}
                onClick={() =>
                  requestDiceRoll({
                    npcRoll: true,
                    secret: true,
                    label: npc.name + " · " + key,
                    v5Pool: block.standardPools[key],
                    v5Hunger: 0,
                  })
                }
              >
                {["Físico", "Social", "Mental"][i]} {block.standardPools[key]}
              </button>
            ))}
          </div>
          {(["sup", "agr"] as const).map((t) => (
            <div key={t} className="ns-wound">
              {t === "sup" ? "Superficial " + block.hpSuperficial : "Agravado " + block.hpAggravated}{" "}
              {[-1, 1].map((d) => (
                <button
                  key={d}
                  aria-label={`${d > 0 ? "Marcar" : "Remover"} dano ${t === "sup" ? "superficial" : "agravado"} de ${npc.name}`}
                  onClick={() =>
                    void adjustNpcEnemyHp(cid, npc.id, t, d).catch((e) => fail(formatFirebaseError(e)))
                  }
                >
                  {d > 0 ? "Marcar" : "Remover"}
                </button>
              ))}
            </div>
          ))}
        </>
      )}
      {error && <p role="alert">{error}</p>}
    </article>
  );
}

export default function NightShield({
  characters,
  npcs,
  actions,
  combat,
  cards,
  loading,
  messages,
  unread,
  generator,
}: {
  characters: CharacterData[];
  npcs: NpcPublic[];
  actions: ReactNode;
  combat: ReactNode;
  cards: (pc: CharacterData) => ReactNode;
  loading: boolean;
  messages: ReactNode;
  unread: number;
  generator: ReactNode;
}) {
  const { campaign, member } = useCampaign(),
    cid = campaign.id;
  const { scene, saving } = useInitiative(cid);
  const activeNpcIds = new Set(scene?.entries.map(entry => entry.npcId));
  const active = npcs.filter(npc => activeNpcIds.has(npc.id));
  const [tab, choose] = useState(0),
    [side, panel] = useState(0);
  const [supportOpen, setSupportOpen] = useState(false);
  const [clock, time] = useState<CampaignWorldClock | null>();
  const [draft, edit] = useState<string>();
  const [live, toggle] = useState(true);
  const [prey, generate] = useState<string[]>();
  const [notes, read] = useState<string>(),
    [manual, write] = useState<string>();
  const [busy, lock] = useState(false),
    [error, fail] = useState(""),
    [report, say] = useState("");
  useEffect(() => {
    const onError = (e: Error) => fail(formatFirebaseError(e));
    const stop = subscribeWorldClock(cid, time, onError);
    const stopNotes = subscribeStorytellerSecret(
      cid,
      "campaign",
      "shield",
      (s) => read(s?.content ?? ""),
      onError,
    );
    try {
      toggle(localStorage.getItem("v5-beast-effects") !== "off");
    } catch {}
    return () => {
      stop();
      stopNotes();
    };
  }, [cid]);
  async function run(task: () => Promise<unknown>) {
    if (busy) return;
    lock(true);
    fail("");
    say("");
    try {
      await task();
    } catch (e) {
      fail(formatFirebaseError(e));
    } finally {
      lock(false);
    }
  }
  async function save(extra = "") {
    if (notes === undefined) return;
    const content = [manual ?? notes, extra].filter(Boolean).join("\n\n");
    if (content.length > 20000) throw Error("As notas ultrapassam 20 mil caracteres.");
    await saveStorytellerSecret({
      campaignId: cid,
      entityType: "campaign",
      entityId: "shield",
      content,
      updatedBy: member.uid,
    });
    write((prev) => (prev === manual ? undefined : prev));
    panel(2);
    setSupportOpen(true);
  }
  return (
    <div className="night-shield" data-street={live ? "on" : "off"}>
      <header>
        <div className="nb-tools ns-controls">
          <h1>Escudo da noite</h1>
          <label className="ns-clock"><NightClock time={draft ?? clock?.clockText ?? "21:00"}/>
          <input
            type="time"
            aria-label="Relógio da noite"
            disabled={busy || clock === undefined}
            value={draft ?? clock?.clockText ?? "21:00"}
            onChange={(e) => edit(e.target.value)}
          />
          </label>
          {draft && (
            <button
              onClick={() =>
                void run(async () => {
                  await publishWorldClock(cid, { ...clock, clockText: draft });
                  edit(undefined);
                })
              }
            >
              Acertar relógio
            </button>
          )}
          <button onClick={() => requestDiceRoll({ label: "Mesa" })} className="ns-roll"><Dices size={17}/>Dados V5</button>
          <ShieldActions label="Ferramentas da mesa">
            <div className="nb-tools ns-preparation">
              <button
                disabled={busy || !characters.length}
                onClick={() =>
                  void run(async () => {
                    for (const [index, c] of characters.entries()) {
                      say("Despertar · " + (index + 1) + "/" + characters.length + " · " + c.name);
                      await forceRouseCheck(cid, c.id, member.uid);
                      if (index + 1 < characters.length) await new Promise((r) => setTimeout(r, 400));
                    }
                    say("Despertar registrado · " + characters.length);
                  })
                }
              >
                <Moon size={16}/>Despertar coterie
              </button>
              <button
                aria-pressed={live}
                onClick={() => {
                  toggle(!live);
                  try {
                    localStorage.setItem("v5-beast-effects", live ? "off" : "on");
                  } catch {}
                  window.dispatchEvent(new CustomEvent("v5-street", { detail: !live }));
                }}
              >
                <Radio size={15}/>Rua Viva
              </button>
            </div>
            {actions}
            <details><summary>Gerador de cenas</summary>{generator}</details>
          </ShieldActions>
          <SafetyControls />
        </div>
        <MasqueradeTension campaignId={cid} characters={characters} uid={member.uid} />
        {error && <p role="alert">{error}</p>}
        {report && <p role="status">{report}</p>}
      </header>
      <div className="ns-desk">
        <main>
          <nav onKeyDown={navigateShieldTabs} className="nb-tools ns-tabs" aria-label="Cena">
            {[
              "Coterie · " + characters.length,
              "Caça · 3h",
              "Combate",
            ].map((t, i) => (
              <button key={i} aria-pressed={tab === i} onClick={() => choose(i)}>
                {t}
              </button>
            ))}
          </nav>
          {tab === 0 && (
            <>
              {loading ? (
                <p role="status">Consultando a mesa…</p>
              ) : !characters.length ? (
                <a href={"/c/" + cid + "/characters"}>Nenhuma ficha na noite ainda · Abrir arquivo</a>
              ) : (
                <NightRoster characters={characters} cards={cards} cid={cid}/>
              )}
            </>
          )}
          {tab === 1 && (
            <article className="ns-prey">
              <small>03:00 / Presas urbanas</small>
              {prey && (
                <>
                  <h2>{prey[0]}</h2>
                  <p>{prey[1]}</p>
                  <strong>{prey[2]}</strong>
                  <p>Máscara · {prey[3]}</p>
                </>
              )}
              <div className="nb-tools">
                <button onClick={() => generate(urbanPrey())}>{prey ? "Gerar outra" : "Gerar vítima"}</button>
                {prey && (
                  <button
                    disabled={busy || notes === undefined}
                    onClick={() => void run(() => save(prey.join(" · ")))}
                  >
                    Salvar nas notas
                  </button>
                )}
              </div>
            </article>
          )}
          {tab === 2 && (
            <>
              <h2>Três rodadas e fora · {scene?.round ?? 1}/3</h2>
              <div className="nb-tools">
                {spcs.map((name, i) => (
                  <button
                    key={name}
                    disabled={busy || saving}
                    onClick={() =>
                      void run(() =>
                        createNpc(
                          cid,
                          {
                            name: name + " " + (npcs.length + 1),
                            avatarUrl: null,
                            relationship: "hostile",
                            visibilityState: "hidden",
                            roleTitle: name,
                            status: "alive",
                            affiliation: "",
                            factionId: null,
                            locationId: null,
                            publicBio: "",
                          },
                          enemyPreset("vtm_v5", i === 0 ? "minion" : "standard", name),
                          true,
                        ),
                      )
                    }
                  >
                    + {["Mortal", "Carniçal", "Caçador SI", "Vampiro rival"][i]}
                  </button>
                ))}
              </div>
              {combat}
            </>
          )}
          {tab === 0 && active.length > 0 && (
            <>
              <h2>SPCs ativos · {active.length}</h2>
              {active.map((n) => (
                <Enemy key={n.id} cid={cid} npc={n} />
              ))}
            </>
          )}
        </main>
        <aside data-open={supportOpen}>
          <button type="button" className="ns-fold" aria-expanded={supportOpen} onClick={() => setSupportOpen(!supportOpen)}>
            Apoio do Mestre · {unread ? `${unread} bilhete(s)` : "Rolagens e notas"} {supportOpen ? "▴" : "▾"}
          </button>
          <nav onKeyDown={navigateShieldTabs} className="nb-tools ns-tabs" aria-label="Apoio do Mestre">
            {["Rolagens", "Cola V5", manual === undefined ? "Notas" : "Notas •", unread ? "Bilhetes (" + unread + ")" : "Bilhetes"].map((t, i) => (
              <button key={i} aria-pressed={side === i} onClick={() => panel(i)}>
                {t}
              </button>
            ))}
          </nav>
          <div hidden={side !== 0}>
            <SessionRollFeed campaignId={cid} characters={characters} openRoster={() => choose(0)} />
          </div>
          <div hidden={side !== 3}>{messages}</div>
          {side === 1 && <Cheat />}
          {side === 2 && (
            <SecretNotesView
              content={manual ?? notes ?? ""}
              loading={notes === undefined}
              saving={busy}
              isDirty={manual !== undefined}
              onChange={write}
              onSave={() => void run(() => save())}
            />
          )}
        </aside>
      </div>
    </div>
  );
}
