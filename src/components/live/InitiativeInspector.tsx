"use client";
import { profile } from "@/lib/systems/etmosDesk";
import { BeastPortrait, BeastStats, BeastAbilities } from "../storyteller/BeastCard";
import { Stamp } from "../character/etmos/Stamp";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { getClanSymbolSrc } from "@/lib/v5/wodAssets";
import { Activity, Check, ChevronDown, Dices, Lock, Orbit, Sparkles, Swords } from "lucide-react";
import { getOrdemElementSymbolSrc } from "@/lib/systems/ordemAssets";
import { SceneFavors } from "@/components/session/SceneFavors";
import { InspectorTabs } from "./CombatRoster";
import { AssimilationThreatInspector } from "./AssimilationThreatInspector";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { sheetRollOptions } from "@/lib/dice/sheetOptions";
import { normalizeGenericData } from "@/lib/systems/generic";
import { normalizeOrdemData } from "@/lib/systems/ordem";
import { ordemAgent } from "../character/ordemAgent";
import { OrdemInitiativeShortcuts } from "./OrdemInitiativeShortcuts";
import { Mycelium } from "../character/AssimFieldTheme";
import { OrdemInspector } from "./OrdemInspector";
import { AssimilationInspector } from "./AssimilationInspector";
import { normalizeAssimilacaoData } from "@/lib/systems/assimilacao";
import { subscribeNpcStatblock } from "@/lib/firebase/npcStatblocks";
import { EnemyInitiativeBadge } from "@/components/wiki/studio/NpcEnemyStatblockPanel";
import type { CampaignSystem } from "@/lib/systems/types";
import type { CharacterData, InitiativeEntry, NpcEnemyStatblock } from "@/lib/v5/types";

export function InitiativeInspector({
  entry,
  char,
  portrait,
  system,
  campaignId,
  renderSheet,
  conditions,
  ordemControls, sceneReserves, sceneName, duration, toggle,
}: {
  entry: InitiativeEntry;
  char?: CharacterData;
  portrait?: string | null;
  system: CampaignSystem;
  campaignId: string;
  renderSheet?: (c: CharacterData) => ReactNode;
  conditions: string[];
  sceneName:string;
  ordemControls?: ReactNode;
  sceneReserves?:ReactNode;
  duration?:ReactNode;
  toggle(label: string): void;
}) {
  const [tab, select] = useState("Combate");
  const threat = system === "assimilacao" && !char && !!entry.npcId;
  const [retry, reload] = useState(0);
  const scope = JSON.stringify([campaignId,entry.npcId,retry]);
  const [snapshot, receive] = useState<{scope:string;block: NpcEnemyStatblock | null;error?:string}>();
  const current = snapshot?.scope === scope ? snapshot : undefined;
  const block = current?.block;
  useEffect(() => {
    if (!entry.npcId) return;
    let active = true;
    const stop = subscribeNpcStatblock(campaignId, entry.npcId,
      value => { if (active) receive({scope, block:value}); },
      error => { if (active) receive({scope, block:null, error:formatFirebaseError(error)}); });
    return () => { active=false; stop(); };
  }, [campaignId, entry.npcId, scope]);
  const beast = system === "etmos" ? profile(entry) : undefined;
  const ordem = char && system === "ordem_paranormal" && ordemAgent(char);
  const assim = char && system === "assimilacao" && normalizeAssimilacaoData(char.systemData);
  const identity = ordem ? ordem.identity : assim ? assim.geracao
    : char && system === "generic" ? normalizeGenericData(char.systemData).archetype
    : char?.clan || block?.archetype;
  const attrs = char && !assim && !ordem ? (sheetRollOptions(system, char)?.attrs ?? []) : [];
  const powers = ordem
    ? []
    : char && system === "generic"
        ? normalizeGenericData(char.systemData).abilities.map((a) => a.name)
        : (char?.disciplines?.flatMap((d) => [d.name, ...d.powers.map((p) => p.name)]) ??
          block?.disciplinesOrPowers ??
          []);
  const avatar = char?.avatarUrl || portrait;
  const symbol =
    char && system.startsWith("vtm") ? getClanSymbolSrc(char.clan) : getOrdemElementSymbolSrc(ordem ? ordem.affinity : block?.element);
  return (
    <article className="encounter-inspector space-y-3" data-beast={beast ? true : undefined}>
      <header className="flex items-center gap-3">
        {assim && <Mycelium level={assim.assimilationLevel} />}
        {avatar ? (
          <img src={avatar} alt="" className="size-[72px] rounded-lg object-cover" />
        ) : beast ? <BeastPortrait beast={beast} /> : (
          <span className="grid size-[72px] shrink-0 place-items-center rounded-lg bg-[var(--accent-soft)] font-display text-2xl">
            {entry.name[0]}
          </span>
        )}
        <div className="min-w-0">
          {beast && <div className="br-bestiary-label">Bestiário · Iniciativa {entry.initiative}</div>}
          <h3 className="font-display text-lg tracking-wide">{entry.name}</h3>
          {identity && identity !== "—" && <p className="text-xs text-[var(--text-secondary)]">{identity}</p>}
          {char && (
            <Link
              className="text-xs text-[var(--accent-muted)]"
              href={`/c/${campaignId}/characters/${char.id}`}
            >
              ↗ Ficha completa
            </Link>
          )}
        </div>
        {symbol && <img src={symbol} alt="" className="ml-auto size-7 object-contain" />}
      </header>
      {ordem && ordem.edition === "arquivo" ? (
        <nav className="op-tabs" aria-label="Ficha de combate">
          {Object.entries({ Combate: Swords, Perícias: Dices, Rituais: Orbit, Poderes: Sparkles }).map(([name, Icon]) =>
            <button key={name} type="button" aria-pressed={tab === name} onClick={() => select(name)}>
              <Icon size={16} aria-hidden />{name}
            </button>
          )}
        </nav>
      ) : <InspectorTabs etmos={system === "etmos"} tab={tab} select={select} attributeLabel={assim || threat ? "Instintos" : "Atributos"}
        powerLabel={beast ? "Aptidões" : system.startsWith("vtm") ? "Disciplinas" : system === "assimilacao" ? "Mutações" : system === "generic" ? "Habilidades" : "Poderes / Rituais"} />}
      {threat && entry.npcId && (
        !current ? <p role="status">Carregando ameaça…</p> :
        current.error ? <div role="alert">{current.error} <button type="button" className="btn-ghost-glass" onClick={()=>reload(n=>n+1)}>Tentar novamente</button></div> :
        block && block.system !== system ? <p>Ficha de outro sistema.</p> :
        <AssimilationThreatInspector key={scope} campaign={campaignId} npc={entry.npcId} name={entry.name} tab={tab} block={block ?? null}/>
      )}
      {(ordem || tab === "Combate") && (sceneReserves ?? (char && renderSheet && <div className="encounter-resources">{renderSheet(char)}</div>))}
      {ordem && ordem.edition === "arquivo" && char && <OrdemInspector key={JSON.stringify([campaignId, char.id])} char={char} data={normalizeOrdemData(char.systemData)} tab={tab} />}
      {assim && char && <AssimilationInspector key={char.id} char={char} data={assim} tab={tab}/>}
      {tab === "Combate" && (
        <>
          {entry.npcId && system.startsWith("vtm") && <SceneFavors campaign={campaignId} system={system} npcId={entry.npcId} name={entry.name} scene={sceneName}/>}
          {entry.kind === "pc" && ordemControls}
          {system === "ordem_paranormal" && block?.fearEnigma?.trim() && (
            <details className="combat-conditions">
              <summary><Lock size={16}/> Enigma de Medo · Privado</summary>
              <p className="my-2 whitespace-pre-wrap text-sm">{block.fearEnigma}</p>
              {ordemControls}
            </details>
          )}
          {!threat && !char && !entry.npcId && !beast && !sceneReserves && (
            <div className="encounter-empty-enemy">
              <strong>Participante de cena · Iniciativa {entry.initiative}</strong>
              <p>
                {entry.notes?.trim()
                  ? entry.notes
                  : "Combatente avulso sem ficha vinculada. Use a rolagem abaixo ou vincule um NPC na Wiki."}
              </p>
            </div>
          )}
          {!threat && entry.npcId && (
            !current ? <p role="status">Carregando ficha…</p> :
            current.error ? <p role="alert">{current.error} <button type="button" onClick={() => reload(n => n + 1)}>Tentar novamente</button></p> :
            block && <EnemyInitiativeBadge campaign={campaignId} npc={entry.npcId} name={entry.name}
              block={block} ordemDesk={system === "ordem_paranormal" && block.system === system} />
          )}
          {!threat && !ordem && (
            <div className="encounter-inspector-actions">
              <button
                type="button"
                className="btn-accent rounded-[var(--radius-control)] px-3 py-2 text-xs font-semibold"
                onClick={() =>
                  requestDiceRoll({
                    label: "Teste de combate",
                    characterId: char?.id,
                    characterName: entry.name,
                    npcRoll: !char,
                  })
                }
              >
                {system === "etmos" && <Stamp kind="dado" />}Rolar teste
              </button>
            </div>
          )}
          <details className="combat-conditions">
            <summary>
              <Activity size={16} aria-hidden="true" />
              <span>Condições{entry.conditions.length ? " · " + entry.conditions.join(", ") : ""}</span>
              <ChevronDown size={16} aria-hidden="true" />
            </summary>
            <div className="mt-2 flex flex-wrap gap-2">
              {conditions.map((s) => (
                <button
                  key={s}
                  aria-pressed={entry.conditions.includes(s)}
                  className="btn-ghost-glass rounded px-2 py-1 text-xs aria-pressed:text-amber-300"
                  onClick={() => toggle(s)}
                >
                  {entry.conditions.includes(s) && <Check size={14} aria-hidden="true" />}{s}
                </button>
              ))}
            </div>
            {duration}
          </details>
        </>
      )}
      {!assim && !threat && tab === "Atributos" && (ordem && char ? <OrdemInitiativeShortcuts character={char} section="tests"/> :
        <div className="flex flex-wrap gap-2">
          {attrs.map((a) => (
            <button
              key={a.key}
              className="btn-ghost-glass rounded px-2 py-1 text-sm"
              onClick={() =>
                requestDiceRoll({
                  label: a.label,
                  characterName: entry.name,
                  characterId: char?.id,
                  attributeKey: a.key,
                })
              }
            >
              {system === "vtm_v5" && a.key === "resolve" ? "Perseverança" : a.label} · {a.display}
            </button>
          ))}
          {beast && <div className="br-attribute-tests">
            <h4>Testar atributo</h4>
            <p>Escolha um atributo para abrir a bandeja com o bônus da criatura.</p>
            <BeastStats beast={beast} roller={entry.name} />
          </div>}
          {!beast && !attrs.length && (
            block?.attributes ? (
              <div className="enemy-info-box w-full">
                <h4>Atributos</h4>
                {(() => {
                  const parts = block.attributes.split(/[;,]/).map((s) => s.trim()).filter(Boolean);
                  const pairs = parts.map((p) => p.split(/[:·]/).map((x) => x.trim()));
                  if (pairs.length > 1 && pairs.every((kv) => kv.length === 2 && kv[0] && kv[1])) {
                    return (
                      <div className="enemy-stat-strip">
                        {pairs.map(([k, v]) => (
                          <div className="enemy-stat" key={k}>
                            <span className="enemy-stat-label">{k}</span>
                            <span className="enemy-stat-value">{v}</span>
                          </div>
                        ))}
                      </div>
                    );
                  }
                  return <p>{block.attributes}</p>;
                })()}
              </div>
            ) : (
              <p className="enemy-info-empty w-full">Sem atributos registrados para este participante.</p>
            )
          )}
        </div>
      )}
      {!assim && !threat && tab === "Poderes / Rituais" && (ordem && char ? <OrdemInitiativeShortcuts character={char} section="powers"/> :
        <div className="space-y-3 text-sm">
          {powers.length > 0 && (
            <div className="enemy-chips">
              {powers.map((p, i) => (
                system === "ordem_paranormal" && block?.system === system ? (
                  <button key={i} type="button" className="btn-ghost-glass px-3"
                    onClick={() => requestDiceRoll({ label:p, characterName:entry.name, npcRoll:true, secret:true })}>
                    Preparar teste · {p}
                  </button>
                ) : <span className="enemy-chip" key={`${p}-${i}`}>{p}</span>
              ))}
            </div>
          )}
          {block?.tactics && (
            <div className="enemy-info-box">
              <h4>Táticas</h4>
              <p>{block.tactics}</p>
            </div>
          )}
          {beast && <BeastAbilities beast={beast} entry={entry} combat={() => select("Combate")} />}
          {!beast && !powers.length && !block?.tactics && (
            <p className="enemy-info-empty">Sem poderes ou táticas registrados.</p>
          )}
        </div>
      )}
    </article>
  );
}
