import { etmosSummary,normalizeEtmos } from "@/lib/systems/etmos";
import { remainingGroupHealth } from "@/lib/systems/groupSheet";
import Link from "next/link";
import { RpgPanel } from "@/components/rpg";
import { WodSymbol } from "@/components/rpg/WodSymbol";
import { getClanSymbolSrc } from "@/lib/v5/wodAssets";
import { normalizeGenericData } from "@/lib/systems/generic";
import { normalizeV20Data } from "@/lib/systems/v20";
import { normalizeOrdemData } from "@/lib/systems/ordem";
import { getTotalHealthMax, normalizeAssimilacaoData } from "@/lib/systems/assimilacao";
import type { CampaignSystem } from "@/lib/systems/types";
import type { CharacterData } from "@/lib/v5/types";

function memberDetails(character: CharacterData, system: CampaignSystem, proezas=false) {
  if (system === "ordem_paranormal") {
    const data = normalizeOrdemData(character.systemData);
    return { detail: data.classe, state: `NEX ${data.nex}% · PV ${data.pvCurrent}/${data.pvMax}` };
  }
  if (system === "assimilacao") {
    const data = normalizeAssimilacaoData(character.systemData);
    const max = getTotalHealthMax(data.instincts.potencia, data.instincts.resolucao);
    return { detail: data.geracao, state: `Saúde ${remainingGroupHealth(max, data.healthDamage)}/${max}` };
  }
  if (system === "etmos") { const d=normalizeEtmos(character.systemData); return {detail:d.world+" · Nível "+d.level,state:etmosSummary(d,proezas)}; }
  if (system === "beyonders") {
    return { detail: character.concept || "Integrante da organização", state: character.playerName };
  }
  if (system === "generic") {
    const data = normalizeGenericData(character.systemData);
    const resource = data.resources[0];
    return {
      detail: data.archetype || character.concept || data.levelLabel,
      state: resource ? `${resource.label} ${resource.current}/${resource.max}` : data.levelLabel,
    };
  }
  const blood = system === "vtm_v20" ? normalizeV20Data(character.systemData, character.generation) : null;
  return {
    detail: character.clan || "Sem clã",
    symbol: getClanSymbolSrc(character.clan),
    state: blood ? `Sangue ${blood.bloodPoolCurrent}/${blood.bloodPoolMax}` : `Fome ${character.hunger}`,
  };
}

export function GroupMembers({ characters, campaignId, system, proezas }: {
  proezas?: boolean;
  characters: CharacterData[];
  campaignId: string;
  system: CampaignSystem;
}) {
  return (
    <RpgPanel as="section" className="space-y-4 p-5">
      <h2 className="font-display text-lg font-bold">Membros ({characters.length})</h2>
      {!characters.length && <p className="text-sm text-[var(--text-muted)]">Nenhum membro nesta ficha.</p>}
      <div className="group-members">
        {characters.map((character) => {
          const { detail, symbol, state } = memberDetails(character, system, proezas);
          return (
            <Link className="group-member" key={character.id} href={`/c/${campaignId}/characters/${character.id}`}>
              <span className="group-portrait" aria-hidden="true">
                {character.avatarUrl ? <img src={character.avatarUrl} alt="" /> : symbol ?
                  <WodSymbol src={symbol} className="size-9" /> : character.name.slice(0, 1)}
              </span>
              <span className="min-w-0">
                <strong className="block truncate">{character.name}</strong>
                <span className="flex items-center gap-1.5 text-sm">{character.avatarUrl && <WodSymbol src={symbol} className="size-5" />}{detail}</span>
                <small className="text-[var(--text-muted)]">{state}</small>
              </span>
            </Link>
          );
        })}
      </div>
    </RpgPanel>
  );
}
