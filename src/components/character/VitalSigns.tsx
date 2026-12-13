import {
  ASSIMILACAO_HEALTH_LEVELS,
  getHealthPerLevel,
  getAccumulatedMutationPressures,
  type AssimilacaoSheetData,
} from "@/lib/systems/assimilacao";
import { AssimilationGlyph } from "../dice/AssimilationGlyph";
import "./vital-signs.css";
export function VitalSigns({ data: d }: { data: AssimilacaoSheetData }) {
  const max = getHealthPerLevel(d.instincts.potencia, d.instincts.resolucao),
    index = Math.min(5, Math.floor(d.healthDamage / max)),
    pressure = getAccumulatedMutationPressures(d.mutations);
  return (
    <div className="inf-vitals">
      <div data-band={Math.floor(index / 2)}>
        <svg width="60" height="24" aria-hidden="true">
          <path
            d="M0 13H15l4 -5 4 6 5 -13 5 21 4 -12 4 3H60"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          />
        </svg>
        {ASSIMILACAO_HEALTH_LEVELS[index].label}{" "}
        <b>
          {Math.max(0, max * (index + 1) - d.healthDamage)}/{max}
        </b>
      </div>
      <div>
        Det. {d.determinationLevel}
        <i>
          <span style={{ width: d.determinationLevel * 10 + "%" }} />
        </i>
        {d.assimilationLevel} Assim.
      </div>
      <div>
        <strong data-alert={pressure >= 7}>
          <AssimilationGlyph kind="pressao" />
          Inoportunas {pressure}/10
        </strong>
        <b>{d.xpDisponivel} XP livres</b>
      </div>
    </div>
  );
}
