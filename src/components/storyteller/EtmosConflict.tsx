"use client";
import Link from "next/link";
import { useState } from "react";
import type { CharacterData, InitiativeEntry, NpcPublic } from "@/lib/v5/types";
import { safeUuid } from "@/lib/utils";
import { InspectorTabs } from "../live/CombatRoster";
import { useInitiative } from "../live/useInitiative";
import {
  actions,
  attackTest,
  bestiary,
  compareInitiative,
  complexity,
  creature,
  profile,
  rollOrder,
} from "@/lib/systems/etmosDesk";
import { attributes, grades, costs, thresholds, normalizeEtmos } from "@/lib/systems/etmos";
import { EtmosModal } from "../character/etmos/EtmosModal";
import { AttackLine, BeastAbilities, BeastMeter, BeastPortrait, BeastStats } from "./BeastCard";
import { Stamp } from "../character/etmos/Stamp";

export function SceneCount({ cid, npcs }: { cid: string; npcs: NpcPublic[] }) {
  const { scene } = useInitiative(cid);
  const extra = scene?.entries.filter((e) => e.kind === "npc" && !npcs.some((n) => n.id === e.npcId)) ?? [];
  const total = npcs.length + extra.length;
  return (
    <>
      {total} {total === 1 ? "NPC" : "NPCs"}
    </>
  );
}

export function Bestiary({
  cid,
  npcs,
  close,
  inspect,
}: {
  cid: string;
  npcs: NpcPublic[];
  close(): void;
  inspect(id: string): void;
}) {
  const { scene, save } = useInitiative(cid);
  const [model, selectModel] = useState(bestiary[0]);
  const [stats, setStats] = useState({ body: model.body, mind: model.mind, soul: model.soul, wounds: 4 + model.body });
  const [linked, link] = useState("");
  const [name, rename] = useState("");
  const visible = npcs.filter(
    (n) => n.visibilityState === "revealed" && !scene?.entries.some((e) => e.npcId === n.id),
  );
  const npc = visible.find((n) => n.id === linked);
  return (
    <EtmosModal
      open
      title="Bestiário de Brasilis"
      subtitle="O nome e o modelo entram na iniciativa compartilhada da cena."
      onClose={close}
      size="lg"
    >
      <div className="br-paper br-desk">
        <div className="br-line">
          <label>
            Vínculo{" "}
            <select value={linked} onChange={(e) => link(e.target.value)}>
              <option value="">Criatura da cena</option>
              {visible.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.name}
                </option>
              ))}
            </select>
          </label>
          {!linked && (
            <input
              aria-label="Nome da criatura"
              maxLength={100}
              value={name}
              placeholder="Nome opcional"
              onChange={(e) => rename(e.target.value)}
            />
          )}
        </div>
        <p>
          Escolha um modelo abaixo e ajuste os valores antes de rolar a iniciativa. Para vincular um NPC, revele-o à mesa no{" "}
          <Link className="underline" href={"/c/" + cid + "/npcs"}>
            cadastro de NPCs
          </Link>
          .
        </p>
        {scene && scene.entries.length >= 60 && <p role="alert">A cena já tem 60 participantes.</p>}
        <fieldset>
          <legend className="font-display">{model.name} · Ajustar antes de entrar</legend>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {(["body", "mind", "soul", "wounds"] as const).map(key => (
              <label key={key}>
                {{ body: "Corpo", mind: "Mente", soul: "Alma", wounds: "Ferimentos" }[key]}
                <input type="number" className="input-dark w-full" value={stats[key]}
                  min={key === "wounds" ? 1 : 0} max={99}
                  onChange={e => {
                    const n = Math.max(key === "wounds" ? 1 : 0, Math.min(99, Math.trunc(Number(e.target.value))));
                    setStats({ ...stats, [key]: n, ...(key === "body" && stats.wounds === 4 + stats.body ? { wounds: Math.min(99, 4 + n) } : {}) });
                  }} />
              </label>
            ))}
          </div>
          <button type="button" className="btn-accent mt-3"
            disabled={!scene || scene.entries.length >= 60 || (!!linked && !npc)}
            onClick={() => {
                if (!scene) return;
                const row = creature(model, safeUuid(), Math.random, npc, stats);
                if (!npc && name.trim()) row.name = name.trim();
                const entries = [...scene.entries, row].sort(compareInitiative);
                const current = scene.active && scene.entries[scene.turnIndex];
                save({ ...scene, entries, active: true, turnIndex: current ? entries.indexOf(current) : 0 });
                close();
                inspect(row.id);
            }}>Adicionar à iniciativa · 2d6 + {stats.body}</button>
        </fieldset>
        <div className="br-beasts">
          {bestiary.map((b) => (
            <button
              key={b.name}
              aria-pressed={model.name === b.name}
              disabled={!scene || scene.entries.length >= 60 || (!!linked && !npc)}
              onClick={() => {
                selectModel(b);
                setStats({ body: b.body, mind: b.mind, soul: b.soul, wounds: 4 + b.body });
              }}
            >
              <b>{b.name}</b>
              <small>
                Corpo {b.body} · Mente {b.mind} · Alma {b.soul}
              </small>
              <small>
                {b.custom && "Variante · "}
                {4 + b.body} F · {4 + b.soul} E · {b.move} m · {complexity(b.mind)}
              </small>
            </button>
          ))}
        </div>
      </div>
    </EtmosModal>
  );
}

export function Conflict({ cid, chars, open }: { cid: string; chars: CharacterData[]; open(): void }) {
  const { scene, save } = useInitiative(cid);
  if (!scene) return null;
  const rows = scene.entries;
  const absent = chars.filter((c) => c.system === "etmos" && !rows.some((e) => e.characterId === c.id));
  const current = rows[scene.turnIndex];
  return (
    <div className="br-paper br-desk">
      <div className="br-line">
        <button
          disabled={!absent.length}
          onClick={() => {
            const added = rollOrder(
              absent.map((c) => ({
                id: safeUuid(),
                characterId: c.id,
                kind: "pc",
                name: c.name,
                initiative: 0,
                conditions: [],
                notes: "",
              })),
              absent,
            );
            const entries = [...rows, ...added].sort(compareInitiative);
            save({ ...scene, entries, turnIndex: scene.active && current ? entries.indexOf(current) : 0 });
          }}
        >
          <Stamp kind="turma" />
          Puxar turma
        </button>
        <button onClick={open}>
          <Stamp kind="saci" />+ Bestiário / NPC
        </button>
        <button
          disabled={!rows.length}
          title="Reiniciar na rodada 1 com 2d6 + Corpo"
          onClick={() =>
            save({ ...scene, active: true, round: 1, turnIndex: 0, entries: rollOrder(rows, chars) })
          }
        >
          <Stamp kind="dado" />
          Rolar iniciativa
        </button>
      </div>
      {current && (
        <div className="br-line">
          <strong>Turno</strong>
          {actions.map((label) => {
            const used = current.conditions.includes(label);
            return (
              <button
                key={label}
                aria-pressed={used}
                disabled={!used && current.conditions.length >= 12}
                onClick={() =>
                  save({
                    ...scene,
                    entries: rows.map((row) =>
                      row !== current
                        ? row
                        : {
                            ...row,
                            conditions: used
                              ? row.conditions.filter((x) => x !== label)
                              : [...row.conditions, label],
                          },
                    ),
                  })
                }
              >
                {label === actions[3] && !used ? "Reação livre" : label}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

export function Stats({ entry, char }: { entry: InitiativeEntry; char?: CharacterData }) {
  const b = profile(entry);
  const pc = char && normalizeEtmos(char.systemData);
  const stats = b ?? (pc && { body: pc.Corpo, mind: pc.Mente, soul: pc.Alma, move: 10 });
  if (!stats) return <span>Sem modelo · iniciativa manual</span>;
  return (
    <span className="br-stats">
      Corpo {stats.body} · Mente {stats.mind} · Alma {stats.soul}
      <br />
      {stats.move} m · Máx. {complexity(stats.mind)}
    </span>
  );
}

export function BeastControls({
  entry,
  patch,
}: {
  entry: InitiativeEntry;
  patch(change: Partial<InitiativeEntry>): void;
}) {
  const b = profile(entry);
  const [dt, difficulty] = useState("6");
  const [result, show] = useState("");
  const attribute = entry.etmosCombatant ?? "Corpo";
  if (!b)
    return (
      <label>
        Definir modelo de cena
        <select
          className="input-dark w-full"
          defaultValue=""
          onChange={(ev) => {
            const model = bestiary.find((x) => x.name === ev.target.value);
            if (!model) return;
            const row = creature(model, entry.id);
            patch({
              kind: "npc",
              etmosModel: model.name,
              initiative: row.initiative,
              sceneResources: [
                ...(entry.sceneResources ?? []).filter((r) => !r.id.startsWith("et-")),
                ...row.sceneResources!,
              ],
            });
          }}
        >
          <option value="" disabled>
            Escolher e rolar iniciativa
          </option>
          {bestiary.map((x) => (
            <option key={x.name}>{x.name}</option>
          ))}
        </select>
      </label>
    );
  return (
    <div className="br-fight">
      <BeastStats beast={b} />
      {entry.sceneResources
        ?.filter((r) => r.id.startsWith("et-"))
        .map((r) => (
          <BeastMeter
            key={r.id}
            resource={r}
            name={entry.name}
            adjust={(delta) =>
              patch({
                sceneResources: entry.sceneResources?.map((x) =>
                  x === r ? { ...x, current: x.current + delta } : x,
                ),
              })
            }
          />
        ))}
      <div className="br-hit-config">
        {(b.combatant || b.optionalCombatant) && (
          <fieldset>
            <legend>Combatente</legend>
            <div>
              {b.optionalCombatant && (
                <button
                  type="button"
                  aria-pressed={!b.combatant}
                  onClick={() => {
                    show("");
                    patch({ etmosCombatant: undefined });
                  }}
                >
                  Sem
                  <br />
                  bônus
                </button>
              )}
              {attributes.map((a) => (
                <button
                  type="button"
                  key={a}
                  aria-pressed={b.combatant && attribute === a}
                  onClick={() => {
                    show("");
                    patch({ etmosCombatant: a });
                  }}
                >
                  {a}
                  <br />+{{ Corpo: b.body, Mente: b.mind, Alma: b.soul }[a]}
                </button>
              ))}
            </div>
          </fieldset>
        )}
        <label>
          DT{" "}
          <input
            type="number"
            value={dt}
            onChange={(e) => {
              show("");
              difficulty(e.target.value);
            }}
          />
        </label>
      </div>
      <h4>{b.combatant ? "Ataques" : "Ataque sugerido"} · defesa ineficaz</h4>
      {b.attacks.map((name) => (
        <AttackLine
          key={name}
          name={name}
          disabled={!dt || !Number.isSafeInteger(+dt)}
          roll={() => {
            const test = attackTest(b, name, attribute, +dt);
            if (test)
              show(
                `${name} · ${test.dice.join(" + ")} + ${test.bonus} = ${test.total} · DT ${dt} · ${test.success ? "Sucesso" : "Falha"}`,
              );
          }}
        />
      ))}
      {result && <output role="status">{result}</output>}
    </div>
  );
}

function SceneCreatureCard({
  entry,
  inspect,
  patch,
}: {
  entry: InitiativeEntry;
  inspect(id: string): void;
  patch(change: Partial<InitiativeEntry>): void;
}) {
  const [tab, select] = useState("Combate");
  const beast = profile(entry);
  const extra = entry.sceneResources?.filter((r) => !beast || !r.id.startsWith("et-"));
  return (
    <li className="encounter-inspector" data-beast={beast ? true : undefined}>
      <header>
        <button
          type="button"
          onClick={() => inspect(entry.id)}
          aria-label={`Abrir ${entry.name} no combate · Iniciativa ${entry.initiative}`}
        >
          {beast ? <BeastPortrait beast={beast} /> : <Stamp kind="chama" />}
          <span>
            <span className="br-bestiary-label">Iniciativa {entry.initiative}</span>
            <span className="font-display">{entry.name}</span>
          </span>
          <span aria-hidden="true">↗</span>
        </button>
      </header>
      {!!entry.conditions?.length && <p className="text-sm">{entry.conditions.join(" · ")}</p>}
      {beast && <InspectorTabs etmos tab={tab} select={select} powerLabel="Aptidões" />}
      {!beast || tab === "Combate" ? (
        <>
          <BeastControls entry={entry} patch={patch} />
          {extra?.map((r) => (
            <p key={r.id}>
              {r.label} <b className="font-mono-num">{r.current}/{r.max}</b>
            </p>
          ))}
        </>
      ) : tab === "Atributos" ? (
        <div className="br-attribute-tests">
          <h4>Testar atributo</h4>
          <BeastStats beast={beast} roller={entry.name} />
        </div>
      ) : (
        <BeastAbilities beast={beast} entry={entry} combat={() => select("Combate")} />
      )}
    </li>
  );
}

export function SceneCreatures({ cid, inspect }: { cid: string; inspect(id: string): void }) {
  const { scene, save } = useInitiative(cid);
  if (!scene) return null;
  const rows = scene.entries.filter((e) => e.kind !== "pc");
  return (
    <section className="br-creatures">
      <h2>NPCs e criaturas da cena · {rows.length}</h2>
      {rows.length === 0 ? (
        <p>Use “Ameaça” para adicionar uma criatura à cena.</p>
      ) : (
        <ul>
          {rows.map((entry) => (
            <SceneCreatureCard
              key={cid + ":" + entry.id}
              entry={entry}
              inspect={inspect}
              patch={(change) => {
                const entries = scene.entries.map((e) => e.id === entry.id ? { ...e, ...change } : e);
                if (change.initiative !== undefined) entries.sort(compareInitiative);
                const current = scene.entries[scene.turnIndex];
                const turnIndex = entries.findIndex((e) => e.id === current?.id);
                save({ ...scene, entries, turnIndex: Math.max(0, turnIndex) });
              }}
            />
          ))}
        </ul>
      )}
    </section>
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
