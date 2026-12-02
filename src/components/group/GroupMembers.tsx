import Link from "next/link";
import { RpgPanel } from "@/components/rpg";
import { WodSymbol } from "@/components/rpg/WodSymbol";
import { getClanSymbolSrc } from "@/lib/v5/wodAssets";
import { normalizeOrdemData } from "@/lib/systems/ordem";
import { getTotalHealthMax, normalizeAssimilacaoData } from "@/lib/systems/assimilacao";
import type { CampaignSystem } from "@/lib/systems/types";
import type { CharacterData } from "@/lib/v5/types";

function memberDetails(character: CharacterData, system: CampaignSystem) {
  if (system === "ordem_paranormal") {
    const data = normalizeOrdemData(character.systemData);
    return { detail: data.classe, state: `NEX ${data.nex}% · PV ${data.pvCurrent}/${data.pvMax}` };
  }
  if (system === "assimilacao") {
    const data = normalizeAssimilacaoData(character.systemData);
    const max = getTotalHealthMax(data.instincts.potencia, data.instincts.resolucao);
    return { detail: data.geracao, state: `Saúde ${Math.max(0, max - data.healthDamage)}/${max}` };
  }
  if (system === "generic") return { detail: character.concept, state: character.playerName };
  return {
    detail: character.clan || "Sem clã",
    symbol: getClanSymbolSrc(character.clan),
    state: system === "vtm_v5" ? `Fome ${character.hunger}` : `${character.generation}ª geração`,
  };
}

export function GroupMembers({ characters, campaignId, system }: {
  characters: CharacterData[];
  campaignId: string;
  system: CampaignSystem;
}) {
  return (
    <RpgPanel as="section" className="space-y-4 p-5">
      <h2 className="font-display text-lg font-bold">Membros ({characters.length})</h2>
      {!characters.length && <p className="text-sm text-[var(--text-muted)]">Nenhuma ficha na campanha.</p>}
      <div className="group-members">
        {characters.map((character) => {
          const { detail, symbol, state } = memberDetails(character, system);
          return (
            <Link className="group-member" key={character.id} href={`/c/${campaignId}/characters/${character.id}`}>
              <span className="group-portrait" aria-hidden="true">
                {character.avatarUrl ? <img src={character.avatarUrl} alt="" /> : character.name.slice(0, 1)}
              </span>
              <span className="min-w-0">
                <strong className="block truncate">{character.name}</strong>
                <span className="flex items-center gap-1.5 text-sm"><WodSymbol src={symbol} className="size-5" />{detail}</span>
                <small className="text-[var(--text-muted)]">{state}</small>
              </span>
            </Link>
          );
        })}
      </div>
    </RpgPanel>
  );
}
