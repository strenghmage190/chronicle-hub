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

type RoomSpec = [name: string, x: number, y: number, w: number, h: number, furnishing: string];
type Site = { accent: string; floor: string; rooms: RoomSpec[] };
// Order also translates placements saved by the original generic blueprint.
const sites: Record<string,Site> = {
  galpao: {accent:"#f395cb",floor:"#291b32",rooms:[
    ["Camarim",164,100,145,91,"mirror"],["Cabine do DJ",309,100,174,69,"decks"],
    ["Pista de dança",309,169,174,175,"dance"],["Chapelaria",164,191,145,153,"racks"],
    ["Bar da boate",483,133,126,211,"bar"],
  ]},
  cripta: {accent:"#b1acd7",floor:"#222131",rooms:[
    ["Câmara funerária",302,96,156,93,"tombs"],["Ossuário",159,189,143,90,"niches"],
    ["Nave da cripta",302,189,156,152,"nave"],["Capela lateral",458,189,144,90,"altar"],
  ]},
  oficina: {accent:"#e8b372",floor:"#29231e",rooms:[
    ["Dormitório dos fundos",154,102,142,94,"cot"],["Bancada de mecânica",296,102,162,94,"tools"],
    ["Box do elevador",296,196,294,141,"lift"],["Portão de serviço",154,196,142,141,"shutter"],
  ]},
  apartamento: {accent:"#8fc8ae",floor:"#182825",rooms:[
    ["Alcova subterrânea",167,149,143,99,"cot"],["Casa de máquinas",310,100,144,148,"boiler"],
    ["Galeria de tubulações",310,248,278,84,"pipes"],["Escada de acesso",454,152,134,96,"stairs"],
  ]},
  sobrado: {accent:"#dfab90",floor:"#2b2122",rooms:[
    ["Quarto de persianas",167,103,154,94,"cot"],["Gabinete",321,103,146,94,"desk"],
    ["Escadaria",321,197,146,141,"stairs"],["Vestíbulo",167,197,154,141,"foyer"],
    ["Sala de jantar",467,169,131,169,"dining"],
  ]},
  cobertura: {accent:"#9dd7de",floor:"#172831",rooms:[
    ["Suíte blindada",154,102,153,139,"cot"],["Escritório envidraçado",307,102,177,91,"desk"],
    ["Terraço panorâmico",484,102,114,232,"terrace"],["Elevador privativo",154,241,153,93,"elevator"],
    ["Lounge",307,193,177,141,"lounge"],
  ]},
  mansao: {accent:"#dfc78d",floor:"#28261f",rooms:[
    ["Aposento senhorial",153,102,146,113,"canopy"],["Biblioteca da família",461,102,146,113,"shelves"],
    ["Jardim de inverno",299,148,162,112,"garden"],["Vestíbulo de mármore",299,260,162,78,"foyer"],
    ["Salão de banquetes",153,215,146,123,"dining"],["Cocheira",461,215,146,123,"lift"],
  ]},
  bunker: {accent:"#92bdb3",floor:"#1c2727",rooms:[
    ["Cofre central",350,101,149,134,"vault"],["Central de vigilância",182,101,168,83,"screens"],
    ["Galeria de segurança",182,184,168,70,"gates"],["Eclusa",182,254,168,77,"shutter"],
    ["Arquivo de valores",350,235,149,96,"niches"],["Geradores",499,160,102,171,"boiler"],
  ]},
  complexo: {accent:"#c3a3cc",floor:"#29212e",rooms:[
    ["Coro dos mortos",322,94,123,86,"altar"],["Sacristia",445,180,142,87,"shelves"],
    ["Nave central",322,180,123,161,"nave"],["Pórtico",179,267,143,74,"gates"],
    ["Transepto",179,180,143,87,"tombs"],["Claustro",445,267,142,74,"garden"],
  ]},
};

function layout(plan: typeof havenPlans[number]) {
  const {rooms:specs,accent,floor}=sites[plan.id];
  const rooms: (Space & {furnishing:string})[] = specs.map(([name,x,y,w,h,furnishing])=>({name,x,y,w,h,furnishing}));
  const slots: Space[]=[];
  const labels=["Anexo norte","Anexo leste","Subsolo sul","Rota oeste","Anexo nordeste","Anexo sudeste","Anexo sudoeste"];
  const directions=["N","E","S","W","N","S","W"] as const;
  for(const side of directions.slice(0,plan.base===1?4:plan.base===2?6:7)) {
    const horizontal=side==="N"||side==="S";
    const candidates=rooms.map(r=>{
      const w=horizontal?Math.min(118,r.w-8):104, h=horizontal?60:Math.min(60,r.h-6);
      const x=horizontal?r.x+(r.w-w)/2:side==="W"?r.x-w:r.x+r.w;
      const y=horizontal?(side==="N"?r.y-h:r.y+r.h):r.y+(r.h-h)/2;
      return {name:labels[slots.length],side,x,y,w,h};
    });
    const free=candidates.filter(c=>![...rooms,...slots].some(r=>c.x<r.x+r.w&&c.x+c.w>r.x&&c.y<r.y+r.h&&c.y+c.h>r.y));
    free.sort((a,b)=>horizontal?a.x-b.x:a.y-b.y);
    const slot=free[0];
    if(!slot) throw new Error("Sem encaixe para "+plan.id+" "+side);
    slots.push(slot);
  }
  const doors: {x:number;y:number;vertical:boolean}[]=[];
  rooms.forEach((a,i)=>rooms.slice(i+1).forEach(b=>{
    const top=Math.max(a.y,b.y),bottom=Math.min(a.y+a.h,b.y+b.h);
    const left=Math.max(a.x,b.x),right=Math.min(a.x+a.w,b.x+b.w);
    if((a.x+a.w===b.x||b.x+b.w===a.x)&&bottom-top>=30)
      doors.push({x:Math.max(a.x,b.x),y:top+(bottom-top)*.33,vertical:true});
    if((a.y+a.h===b.y||b.y+b.h===a.y)&&right-left>=30)
      doors.push({x:left+(right-left)*.33,y:Math.max(a.y,b.y),vertical:false});
  }));
  return {rooms,slots,doors,accent,floor};
}
export const havenLayouts = Object.fromEntries(havenPlans.map(plan=>[plan.id,layout(plan)]));
const genericNames=["Câmara de sono diurno","Estudo","Corredor interno","Filtro de entrada","Galeria de recepção","Garagem blindada"];

export function placementTarget(row: Advantage, site: string) {
  const saved = row.havenPlacement?.[site];
  if (!saved) return;
  const {rooms, slots} = havenLayouts[site];
  const spaces = annexTitles[row.id.slice(6)] ? slots : rooms;
  if (spaces.some(space => space.name === saved.room)) return saved.room;
  const generic=genericNames.indexOf(saved.room);
  if(generic>=0) return spaces[generic % spaces.length].name;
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
