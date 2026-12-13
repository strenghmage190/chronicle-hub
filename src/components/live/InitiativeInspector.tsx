"use client";
import { profile } from "@/lib/systems/etmosDesk";
import { BeastPortrait, BeastStats, BeastAbilities } from "../storyteller/BeastCard";
import { Stamp } from "../character/etmos/Stamp";
import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { getClanSymbolSrc } from "@/lib/v5/wodAssets";
import { Lock, Unlock } from "lucide-react";
import { getOrdemElementSymbolSrc } from "@/lib/systems/ordemAssets";
import { SceneFavors } from "@/components/session/SceneFavors";
import { InspectorTabs } from "./CombatRoster";
import { AssimilationRuleText } from "@/components/dice/AssimilationGlyph";
import { mutationByCode } from "@/lib/compendium/assimilacao";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { sheetRollOptions } from "@/lib/dice/sheetOptions";
import { normalizeGenericData } from "@/lib/systems/generic";
import { normalizeOrdemData } from "@/lib/systems/ordem";
import { normalizeAssimilacaoData, type AssimilacaoInstinctKey } from "@/lib/systems/assimilacao";
import { subscribeNpcStatblock } from "@/lib/firebase/npcStatblocks";
import { AssimilationThreatMutations } from "@/components/wiki/studio/AssimilationThreatMutations";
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
  sceneReserves, sceneName, duration, toggle,
}: {
  entry: InitiativeEntry;
  char?: CharacterData;
  portrait?: string | null;
  system: CampaignSystem;
  campaignId: string;
  renderSheet?: (c: CharacterData) => ReactNode;
  conditions: string[];
  sceneName:string;
  sceneReserves?:ReactNode;
  duration?:ReactNode;
  toggle(label: string): void;
}) {
  const [tab, select] = useState("Combate");
  const [block, setBlock] = useState<NpcEnemyStatblock | null>(null);
  useEffect(
    () =>
      entry.npcId
        ? subscribeNpcStatblock(campaignId, entry.npcId, setBlock, () => setBlock(null))
        : undefined,
    [campaignId, entry.npcId],
  );
  const beast = system === "etmos" ? profile(entry) : undefined;
  const ordem = char && system === "ordem_paranormal" && normalizeOrdemData(char.systemData);
  const assim = char && system === "assimilacao" && normalizeAssimilacaoData(char.systemData);
  const identity = ordem ? `${ordem.classe} · NEX ${ordem.nex}%` : assim ? assim.geracao
    : char && system === "generic" ? normalizeGenericData(char.systemData).archetype
    : char?.clan || block?.archetype;
  const attrs = assim
    ? Object.entries(assim.instincts).map(([key, value]) => ({ key, label: key, display: String(value) }))
    : char
      ? (sheetRollOptions(system, char)?.attrs ?? [])
      : [];
  const powers = ordem
    ? [...ordem.rituals, ...ordem.abilities].map((a) => a.name)
    : assim
      ? assim.mutations.map((m) => m.name)
      : char && system === "generic"
        ? normalizeGenericData(char.systemData).abilities.map((a) => a.name)
        : (char?.disciplines?.flatMap((d) => [d.name, ...d.powers.map((p) => p.name)]) ??
          block?.disciplinesOrPowers ??
          []);
  const mutations = block?.system === "assimilacao"
    ? (block.assimilationMutationCodes ?? []).flatMap((code) => {
        const card = mutationByCode.get(code);
        return card ? [card] : [];
      })
    : [];
  const acquiredMutations = block?.assimilationMutations ?? [];
  const otherPowers = powers.filter((power) =>
    !mutations.some((card) => card.name === power) && !acquiredMutations.some((card) => card.name === power),
  );
  const avatar = char?.avatarUrl || portrait;
  const symbol =
    char && system.startsWith("vtm") ? getClanSymbolSrc(char.clan) : getOrdemElementSymbolSrc(block?.element);
  return (
    <article className="encounter-inspector space-y-3" data-beast={beast ? true : undefined}>
      <header className="flex items-center gap-3">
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
      <InspectorTabs etmos={system === "etmos"} tab={tab} select={select} attributeLabel={assim ? "Instintos" : "Atributos"}
        powerLabel={beast ? "Aptidões" : system.startsWith("vtm") ? "Disciplinas" : system === "assimilacao" ? "Mutações" : system === "generic" ? "Habilidades" : "Poderes / Rituais"} />
      {tab === "Combate" && (
        <>
          {sceneReserves ?? (char && renderSheet && <div className="encounter-resources">{renderSheet(char)}</div>)}
          {entry.npcId && system.startsWith("vtm") && <SceneFavors campaign={campaignId} system={system} npcId={entry.npcId} name={entry.name} scene={sceneName}/>}
          {system === "ordem_paranormal" && block?.fearEnigma?.trim() && (
            <div className="rounded-lg border border-[var(--border)] bg-black/25 p-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-200">
                  {entry.conditions.includes("Enigma de Medo resolvido") ? (
                    <Unlock className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Lock className="h-3.5 w-3.5 text-rose-400" />
                  )}
                  Enigma de Medo
                </span>
                <button
                  type="button"
                  className="btn-ghost-glass min-h-10 rounded px-2.5 text-xs font-semibold"
                  aria-pressed={entry.conditions.includes("Enigma de Medo resolvido")}
                  onClick={() => toggle("Enigma de Medo resolvido")}
                >
                  {entry.conditions.includes("Enigma de Medo resolvido") ? "Restaurar selo" : "Destrancar enigma"}
                </button>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm text-[var(--text-secondary)]">{block.fearEnigma}</p>
            </div>
          )}
          {entry.npcId && <EnemyInitiativeBadge campaign={campaignId} npc={entry.npcId} name={entry.name} />}
          <button
            className="btn-accent rounded-lg px-3 py-2 text-xs"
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
          <details>
            <summary className="cursor-pointer text-xs">
              Condições{entry.conditions.length ? " · " + entry.conditions.join(", ") : ""}
            </summary>
            <div className="mt-2 flex flex-wrap gap-2">
              {conditions.map((s) => (
                <button
                  key={s}
                  aria-pressed={entry.conditions.includes(s)}
                  className="btn-ghost-glass rounded px-2 py-1 text-xs aria-pressed:text-amber-300"
                  onClick={() => toggle(s)}
                >
                  {s}
                </button>
              ))}
            </div>
            {duration}
          </details>
        </>
      )}
      {tab === "Atributos" && (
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
                  ...(assim && { assimInstinct: a.key as AssimilacaoInstinctKey }),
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
          {!beast && !attrs.length && <p className="text-sm">{block?.attributes || "Sem atributos registrados."}</p>}
        </div>
      )}
      {tab === "Poderes / Rituais" && (
        <div className="space-y-1 text-sm">
          <AssimilationThreatMutations mutations={acquiredMutations} />
          {mutations.map((card) => (
            <details key={card.cardCode} className="rounded-[var(--radius-control)] border border-[var(--border)] px-2.5">
              <summary className="min-h-11 cursor-pointer content-center font-medium">{card.cardCode} · {card.name}</summary>
              <p className="pb-2 text-[var(--text-secondary)]"><AssimilationRuleText text={card.levelOne} /></p>
            </details>
          ))}
          {otherPowers.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          {block?.tactics && <p>{block.tactics}</p>}
          {beast && <BeastAbilities beast={beast} entry={entry} combat={() => select("Combate")} />}
          {!beast && !mutations.length && !acquiredMutations.length && !otherPowers.length && !block?.tactics && "Sem poderes registrados."}
        </div>
      )}
    </article>
  );
}
