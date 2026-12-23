"use client";

import { useEffect, useState, type ReactNode } from "react";
import { subscribeCampaignCharacters } from "@/lib/firebase/characters";
import { subscribeNpcDirectory } from "@/lib/firebase/wiki";
import { subscribeNpcStatblock } from "@/lib/firebase/npcStatblocks";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { isCampaignStoryteller } from "@/lib/systems/permissions";
import type { CharacterData, NpcEnemyStatblock, NpcPublic } from "@/lib/v5/types";
import { useRollSheet } from "../useRollSheet";
import type { DiceDrawerPanelProps } from "../DiceDrawerPanel";

export interface VampSource {
  destination: "Pública" | "Secreta" | "Local";
  change: (destination: VampSource["destination"]) => void;
  picker: ReactNode;
  npc?: string;
  id: string;
  pools?: NpcEnemyStatblock["standardPools"];
}

export function GlobalVampDiceTray({
  panel,
  initialId,
  openSheetId,
  children,
}: {
  panel: DiceDrawerPanelProps;
  initialId?: string;
  openSheetId?: string;
  children: (sheet: CharacterData | null, source: VampSource, original: boolean) => ReactNode;
}) {
  const { campaign, member } = panel;
  const master = isCampaignStoryteller(campaign, member, member.uid);
  const [destination, change] = useState<VampSource["destination"]>(
    master && panel.rollRequest?.detail.secret ? "Secreta" : "Pública",
  );
  const [sheets, setSheets] = useState<CharacterData[]>();
  const [npcs, setNpcs] = useState<NpcPublic[]>([]);
  const [choice, choose] = useState<string>();
  const [error, fail] = useState("");
  const [attempt, retry] = useState(0);
  const value = choice ?? (initialId ? "pc:" + initialId : "");
  useEffect(() => {
    let live = true;
    const report = (e: Error) => {
      if (live) fail(formatFirebaseError(e));
    };
    const stop = subscribeCampaignCharacters(
      campaign.id,
      (rows) => {
        if (live)
          setSheets(
            rows.filter(
              (row) => (row.system ?? "vtm_v5") === "vtm_v5" && (master || row.userId === member.uid),
            ),
          );
      },
      report,
    );
    const stopNpc = subscribeNpcDirectory(
      campaign.id,
      master,
      (rows) => {
        if (live) setNpcs(rows);
      },
      (e) => {
        if (live) setNpcs([]);
        report(e);
      },
    );
    return () => {
      live = false;
      stop();
      stopNpc();
    };
  }, [campaign.id, master, member.uid, attempt]);
  // Opening a skill on the current sheet does not depend on the roster or NPC directory.
  const direct = initialId && initialId === openSheetId && value === "pc:" + initialId ? initialId : undefined;
  const linked = useRollSheet(campaign.id, direct);
  const sheet = direct
    ? linked && (linked.system ?? "vtm_v5") === "vtm_v5" && !linked.assimilationMemorialAt &&
        (master || linked.userId === member.uid) ? linked : undefined
    : sheets?.find((row) => value === "pc:" + row.id);
  const npc = npcs.find((row) => value === "npc:" + row.id);
  const [stats, setStats] = useState<{ id: string; block: NpcEnemyStatblock | null }>();
  useEffect(() => {
    if (!master || !npc) return;
    let live = true;
    const stop = subscribeNpcStatblock(
      campaign.id,
      npc.id,
      (block) => {
        if (live) setStats({ id: npc.id, block });
      },
      (e) => {
        if (live) {
          setStats(undefined);
          fail(formatFirebaseError(e));
        }
      },
    );
    return () => {
      live = false;
      stop();
    };
  }, [campaign.id, master, npc?.id, attempt]);
  const block = stats?.id === npc?.id ? stats?.block : null;
  const picker = (
    <>
      <select
        aria-label="Origem da rolagem"
        value={value}
        onChange={(event) => {
          setStats(undefined);
          if (event.target.value.startsWith("npc:") && master && destination !== "Local") change("Secreta");
          choose(event.target.value);
        }}
      >
        <option value="">Modo Livre (Manual)</option>
        <optgroup label="Personagem da Mesa (Rápido)">
          {sheet && !sheets?.some(row => row.id === sheet.id) && (
            <option value={"pc:" + sheet.id}>{sheet.name} · {sheet.clan}</option>
          )}
          {sheets?.map((row) => (
            <option key={row.id} value={"pc:" + row.id}>
              {row.name} · {row.clan}
            </option>
          ))}
        </optgroup>
        {npcs.length > 0 && (
          <optgroup label="SPCs da mesa">
            {npcs.map((row) => (
              <option key={row.id} value={"npc:" + row.id}>
                {row.name}
              </option>
            ))}
          </optgroup>
        )}
      </select>
      {error && (
        <button
          type="button"
          onClick={() => {
            fail("");
            retry((n) => n + 1);
          }}
        >
          {error} · Tentar novamente
        </button>
      )}
      {sheet && (
        <small>
          {sheet.clan} · Fome {sheet.hunger} · Vontade{" "}
          {Math.max(0, sheet.willpowerMax - sheet.willpowerSuperficial - sheet.willpowerAggravated)}
        </small>
      )}
      {npc && (
        <small>
          {block
            ? block.archetype + " · Vontade " + block.willpowerCurrent
            : "SPC · ajuste a parada manualmente"}
        </small>
      )}
    </>
  );
  if (value && !sheet && !npc)
    return (
      <div className="v5-access" role="dialog" aria-label="Origem da rolagem">
        <div className="v5-origin">
          {picker}
          <p role="status">{(direct ? linked !== undefined : sheets) ? "Ficha indisponível para rolagem." : "Consultando a mesa…"}</p>
          <button onClick={panel.onClose}>Fechar</button>
        </div>
      </div>
    );
  return children(
    sheet ?? null,
    {
      picker,
      id: value,
      destination,
      change,
      npc: npc?.name,
      pools: block?.enabled && block.system === "vtm_v5" ? block.standardPools : undefined,
    },
    choice === undefined,
  );
}
