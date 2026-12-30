import { useContext, type ReactNode } from "react";
import { OrdemAppearance } from "../storyteller/ordemAppearance";
import type { BonusSource } from "./ordemBonuses";
import { MasterDice, masterElement } from "./OrdemMasterDice";
import { RollStage } from "./OrdemRollModal";
import { useOrdemThrow } from "./OrdemThrow";

export type RecordedRoll = {
  faces: number[]; rolls: number[]; bonus: number; sources: BonusSource[];
  total: number; keptIndex: number | null; outcome?: string; critical?: boolean;
};

// A chave do componente identifica a tentativa, inclusive se dois sorteios forem iguais.
export default function OrdemRecordedRoll({ element, roll, children }: {
  element?: string; roll: RecordedRoll; children: ReactNode;
}) {
  const { focus } = useContext(OrdemAppearance);
  const visual = masterElement("arquivo", element);
  const toss = useOrdemThrow(visual, roll);
  const { faces, rolls, total, keptIndex, bonus } = roll;
  // Fórmulas com subtração de dados e faces sem malha mantêm o recibo original.
  if (!faces.length || faces.length > 20 || faces.some(n => ![4, 6, 8, 10, 12, 20].includes(n)) ||
    (keptIndex == null && rolls.reduce((sum, n) => sum + n, bonus) !== total)) return <>{children}</>;
  return <div className="omd-record" data-fx={focus ? "off" : "on"}>
    <MasterDice element={visual}>
      {toss.stage ?? <RollStage edition="arquivo" attr="" faceted studyElement={visual}
        faces={faces} rolls={rolls} result={roll} sources={toss.sources} onTotal={toss.onTotal} />}
    </MasterDice>
    {toss.skip ?? children}
  </div>;
}
