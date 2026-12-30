import type { OrdemMetersData as Values } from "../character/ordemDossierData";
import type { Edition } from "./ordemRoll";
import { computeOrdemVitalStatus } from "../character/ordemSheetHelpers";
import { peMax, pdMax } from "./ordemRest";

type Track = "pv" | "san" | "pe" | "pd";

export function vitalRows(values: Values, edition: Edition, peLimit = peMax, pdLimit = pdMax) {
  const beta = edition === "vigilia";
  const { pvMax } = values;
  const status = computeOrdemVitalStatus({
    pvCurrent: values.pv, pvMax,
    sanCurrent: values.san, sanMax: values.sanMax,
    pdCurrent: values.pd, pdMax: pdLimit,
    usePd: values.determination,
  });
  const alerts: Partial<Record<Track, string>> = {};
  if (beta) {
    if (!values.pv) alerts.pv = "Verificar lesão";
    if (!values.pd && !values.danger.mad) alerts.pd = "Verificar origem do dano emocional";
  } else {
    if (values.danger.dying) alerts.pv = "Morrendo";
    else if (status.isBloodied) alerts.pv = "Machucado";
    if (values.danger.mad) alerts[values.determination ? "pd" : "san"] = "Enlouquecendo";
    else if (values.san < values.sanMax / 2) alerts.san = "Perturbado";
    if (!values.pe) alerts.pe = "Sem esforço";
    if (!values.pd && !values.danger.mad) alerts.pd = "Sem determinação";
  }
  const vital: Track[] = values.determination ? ["pv", "pd"] : ["pv", "san", "pe"];
  return vital.map(id => ({
    id, value: values[id], unit: id.toUpperCase(), status: alerts[id],
    max: id === "pv" ? pvMax : id === "san" ? values.sanMax : id === "pe" ? peLimit : pdLimit + (values.tempPD ?? 0),
  }));
}
