import { havenId } from "./domainPurchases";
import { havenLayouts } from "./havenRooms";
import type { Advantage } from "./types";

export function havenBenefits(base: number, rows: Advantage[]) {
  const dots = (name:string) => rows.find(r=>r.id===havenId(name))?.dots ?? 0;
  const guards=dots("Guardas"), cell=dots("Cela");
  return [
    ["Vigilância", `+${base} dados para perceber perigo no refúgio.`],
    ["Defesa de invasão", `+${dots("Sistema de segurança")} dados para detectar ou resistir à entrada.`],
    ["Proteção mística", `+${dots("Proteção mística")} dados para resistir à espionagem sobrenatural.`],
    ["Pesquisa", `+${dots("Biblioteca")} dados na especialidade da biblioteca.`],
    ["Laboratório", `+${dots("Laboratório")} dados na especialidade científica ou em Fixatio.`],
    ["Recepção social", `+${dots("Luxo") ? 2 : 0} dados sociais com convidados mortais.`],
    ...(guards ? [["Guarnição", `${4*guards} guardas comuns e ${guards} de chefia.`]] : []),
    ...(cell ? [["Cela", cell===1 ? "2 ocupantes · dificuldade de fuga 5." : `2 ocupantes · dificuldade de fuga 5. Cada um dos ${cell-1} pontos extras dobra a capacidade ou eleva a dificuldade em 1.`]] : []),
    ...(dots("Posto médico") ? [["Posto médico","+2 dados em testes pertinentes, geralmente Medicina."]] : []),
  ];
}

export type HavenResidents = Record<string, Record<string,string>>;
export function havenPeople(rows:Advantage[]) {
  return rows.filter(r=>r.id===havenId("Guardas") || (r.type==="background" && /rebanho|lacaio|carniçal|retentor/i.test(r.name)));
}
export function havenResidentPlaces(site:string, rows:Advantage[]) {
  return [...havenLayouts[site].rooms.map(r=>r.name), ...rows.filter(r=>r.id.startsWith("haven:") && r.havenPlacement?.[site]?.annex).map(r=>r.id)];
}
export function readResidents(value:unknown): HavenResidents {
  if (!value || typeof value!=="object") return {};
  return Object.fromEntries(Object.entries(value).filter(([site,v])=>Object.hasOwn(havenLayouts,site) && v && typeof v==="object")
    .map(([site,v])=>[site,Object.fromEntries(Object.entries(v).filter((entry):entry is [string,string]=>typeof entry[1]==="string"))]));
}
