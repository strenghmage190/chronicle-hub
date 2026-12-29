import { Droplet } from "lucide-react";
import { WodSymbol } from "@/components/rpg/WodSymbol";
import { getV20GenerationRules, getV20WoundPenalty, normalizeV20Data } from "@/lib/systems/v20";
import { WOD_LOGOS } from "@/lib/v5/wodAssets";
import type { CharacterData } from "@/lib/v5/types";

export function V20Desk({ characters }: { characters: CharacterData[] }) {
  const coterie = characters
    .filter(char => !char.system || char.system === "vtm_v20")
    .sort((a, b) => a.generation - b.generation);
  if (!coterie.length) return null;

  return (
    <nav aria-label="Reservas da coterie" className="v20-desk">
      <h2 className="font-display">
        <WodSymbol src={WOD_LOGOS.vtmAnkh} className="size-8" />
        Sangue por geração
      </h2>
      {coterie.map(char => {
        const data = normalizeV20Data(char.systemData, char.generation);
        const { bloodPerTurn } = getV20GenerationRules(char.generation);
        const penalty = getV20WoundPenalty(data.healthBoxes);
        return (
          <a key={char.id} href={`#v20-${char.id}`}>
            <span className="font-mono-num">{char.generation}ª</span>
            <strong className="font-display">{char.name}</strong>
            <span className="font-mono-num">
              <Droplet aria-hidden size={15} />{data.bloodPoolCurrent}/{data.bloodPoolMax}
            </span>
            <span>{bloodPerTurn} por turno</span>
            <span>{penalty === null ? "Incapacitado" : penalty ? `${penalty} ${penalty === -1 ? "dado" : "dados"}` : "Sem penalidade"}</span>
          </a>
        );
      })}
    </nav>
  );
}
