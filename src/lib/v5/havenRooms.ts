import type { Advantage } from "./types";
import { havenId } from "./domainPurchases";

export interface HavenRoom {
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  side: "north" | "south";
}

function room(name: string, x: number, y: number, width: number, height: number, side: HavenRoom["side"]): HavenRoom {
  return { name, x, y, width, height, side };
}

// Each selectable area shares a real exterior wall with its possible extension.
export const roomsBySite: Record<string, HavenRoom[]> = {
  oficina: [room("Salão de serviço",88,72,267,250,"north"),room("Depósito",355,72,197,129,"north"),room("Fundos",355,201,197,93,"south")],
  apartamento: [room("Quarto",115,65,175,86,"north"),room("Cozinha",290,65,217,86,"north"),room("Área de serviço",115,231,218,88,"south"),room("Sala",333,231,174,88,"south")],
  sobrado: [room("Alcova",99,69,159,171,"north"),room("Escada",258,69,96,170,"north"),room("Salão",354,110,193,130,"north"),room("Galeria",99,240,448,79,"south")],
  galpao: [room("Nave industrial",65,92,313,196,"north"),room("Oficina",378,92,170,112,"north"),room("Anexo",448,204,100,84,"south")],
  mansao: [room("Ala oeste",102,88,146,116,"north"),room("Átrio",248,88,134,129,"south"),room("Ala leste",382,88,134,116,"north"),room("Saleta",382,204,134,89,"south")],
  bunker: [room("Eclusa",133,75,71,72,"north"),room("Galeria",204,75,163,239,"north"),room("Câmara",367,75,106,159,"north"),room("Abrigo",367,234,114,80,"south")],
};

export const dedicatedRooms = ["Biblioteca", "Arsenal oculto", "Cela", "Laboratório", "Posto médico"];
export function isSpatial(name: string) {
  return !["Localização", "Assombrado", "Comprometido", "Sinistro"].includes(name);
}
export function occupants(rows: Advantage[], site: string, roomName: string) {
  return rows.filter(row => row.id.startsWith("haven:") && row.havenPlacement?.[site]?.room === roomName);
}
export function setHavenPlacement(rows: Advantage[], site: string, name: string, target: string, annex: boolean, offset = 0.5) {
  if (!roomsBySite[site]?.some(room => room.name === target) || !isSpatial(name)) return rows;
  const id = havenId(name);
  if (annex && (!dedicatedRooms.includes(name) || occupants(rows, site, target).some(row => row.id !== id && row.havenPlacement?.[site]?.annex))) return rows;
  return rows.map(row => row.id === id ? { ...row, havenPlacement: { ...row.havenPlacement, [site]: { room: target, annex, offset: Math.max(0, Math.min(1, offset)) } } } : row);
}

export function furnitureSlots(rows: Advantage[], site: string, room: HavenRoom) {
  const columns = Math.max(1, Math.floor((room.width - 12) / 30));
  const taken = new Set<number>();
  return rows.map(row => {
    const offset = row.havenPlacement?.[site]?.offset ?? 0.5;
    const preferred = Math.round(offset * (columns - 1));
    const order = Array.from({length: columns}, (_, index) => index)
      .sort((a, b) => Math.abs(a - preferred) - Math.abs(b - preferred));
    let lane = 0;
    while (order.every(column => taken.has(lane * columns + column))) lane++;
    const column = order.find(column => !taken.has(lane * columns + column))!;
    taken.add(lane * columns + column);
    const x = room.x + (column + 0.5) * room.width / columns;
    const distance = 11 + lane * 19;
    const y = room.side === "north" ? room.y + distance : room.y + room.height - distance;
    return {row, x, y};
  });
}
