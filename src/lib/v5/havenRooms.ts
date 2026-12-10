import { havenId } from "./domainPurchases";
import { havenPlans } from "./havenPlans";
import type { Advantage } from "./types";

export interface Space {
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  side?: "N" | "S" | "E" | "W";
}

export const annexTitles: Record<string, string> = {
  "Biblioteca": "Biblioteca oculta", "Cela": "Contenção", "Laboratório": "Laboratório de sangue",
  "Posto médico": "Enfermaria", "Arsenal oculto": "Cofre oculto", "Passagem secreta": "Túnel de fuga",
};

const previousRooms: Record<string,string[]> = {
  oficina: ["Salão de serviço","Depósito","Fundos"], apartamento: ["Quarto","Cozinha","Área de serviço","Sala"],
  sobrado: ["Alcova","Escada","Salão","Galeria"], galpao: ["Nave industrial","Oficina","Anexo"],
  mansao: ["Ala oeste","Átrio","Ala leste","Saleta"], bunker: ["Eclusa","Galeria","Câmara","Abrigo"],
};

function layout(plan: typeof havenPlans[number], index: number) {
  const left = 152, right = 608, top = 112, bottom = 334;
  const split = [354,394,368][index % 3];
  const rooms: Space[] = [];
  const add = (name: string, x: number, y: number, w: number, h: number) => rooms.push({name,x,y,w,h});
  add("Câmara de sono diurno", left, top, split-left, 96);
  add("Estudo", split, top, right-split, 96);
  add("Corredor interno", left, 208, right-left, 38);
  add("Filtro de entrada",left,246,plan.base === 1 ? right-left : 170,88);
  if (plan.base > 1) {
    add("Galeria de recepção",322,246,plan.base === 3 ? 145 : 286,88);
    if (plan.base === 3) add("Garagem blindada",467,246,141,88);
  }
  const slots: Space[] = [
    {name:"Anexo norte",x:196,y:40,w:135,h:72,side:"N"},
    {name:"Anexo leste",x:right,y:150,w:120,h:78,side:"E"},
    {name:"Subsolo sul",x:226,y:bottom,w:137,h:75,side:"S"},
    {name:"Rota oeste",x:32,y:206,w:120,h:75,side:"W"},
  ];
  if (plan.base >= 2) slots.push({name:"Anexo nordeste",x:430,y:40,w:140,h:72,side:"N"},{name:"Anexo sudeste",x:453,y:bottom,w:126,h:75,side:"S"});
  if (plan.base === 3) slots.push({name:"Anexo sudoeste",x:32,y:286,w:120,h:48,side:"W"});
  return { rooms, slots };
}
export const havenLayouts = Object.fromEntries(havenPlans.map((plan,i) => [plan.id,layout(plan,i)]));

export function placementTarget(row: Advantage, site: string) {
  const saved = row.havenPlacement?.[site];
  if (!saved) return;
  const {rooms, slots} = havenLayouts[site];
  const spaces = annexTitles[row.id.slice(6)] ? slots : rooms;
  if (spaces.some(space => space.name === saved.room)) return saved.room;
  const old = previousRooms[site]?.indexOf(saved.room) ?? -1;
  if (old >= 0) return spaces[old % spaces.length].name;
}

export function setHavenPlacement(rows: Advantage[], site: string, name: string, target: string, annex: boolean, offset = 0.5) {
  const layout = havenLayouts[site];
  if (!layout || annex !== Boolean(annexTitles[name])) return rows;
  if (!(annex ? layout.slots : layout.rooms).some(space => space.name === target)) return rows;
  const id = havenId(name);
  if (annex && rows.some(row => row.id !== id && placementTarget(row,site) === target)) return rows;
  return rows.map(row => row.id === id ? {...row, havenPlacement:{...row.havenPlacement,[site]:{room:target,annex,offset}}} : row);
}
