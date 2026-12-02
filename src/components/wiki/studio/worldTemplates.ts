import { BookOpen, Building2, Castle, Church, Compass, Crown, Eye, Flag, Flame, Ghost, Handshake, Home, Landmark, Map, MapPin, PawPrint, Shield, Skull, Sparkles, Swords, Tent, UserRound, Users, type LucideIcon } from "lucide-react";
import type { CampaignSystem } from "@/lib/systems/types";
import type { LocationType, NpcRelationship } from "@/lib/v5/types";
import type { Kind } from "./worldData";

export const categories = {
  npc: { label: "NPCs & Personagens", icon: UserRound, action: "Novo NPC" },
  faction: { label: "Facções & Grupos", icon: Flag, action: "Nova Facção" },
  location: { label: "Locais & Atlas", icon: MapPin, action: "Novo Local" },
};

export interface WorldTemplate {
  title: string;
  description: string;
  icon: LucideIcon;
  tags: string[];
  sections: string[];
  relationship?: NpcRelationship;
  locationType?: LocationType;
}

const blank: WorldTemplate = { title: "Padrão / Em branco", description: "Comece apenas com o nome.", icon: BookOpen, tags: [], sections: [] };
function npc(title: string, description: string, icon: LucideIcon, tag: string, relationship: NpcRelationship, ...sections: string[]): WorldTemplate {
  return { title, description, icon, tags: [tag], relationship, sections };
}
function place(title: string, description: string, icon: LucideIcon, tag: string, locationType: LocationType, ...sections: string[]): WorldTemplate {
  return { title, description, icon, tags: [tag], locationType, sections };
}
function faction(title: string, description: string, icon: LucideIcon, tag: string): WorldTemplate {
  return { title, description, icon, tags: [tag], sections: ["philosophy"] };
}

const vampire = {
  npc: [
    npc("Membro / Ancião", "Influência e ambições na corte da Camarilla.", Crown, "Camarilla", "neutral", "motivations"),
    npc("Neófito / Anarquista", "Uma voz entre as disputas da noite.", Flame, "Anarquista", "neutral", "personality"),
    npc("Mortal / Carniçal", "Um contato entre os vivos.", Handshake, "Mortal", "ally", "appearance"),
    npc("Caçador / Ameaça", "Um adversário à espreita da coterie.", Swords, "Caçador", "hostile", "appearance", "quickStats"),
  ],
  location: [
    place("Elísio", "Terreno neutro com regras de hospitalidade.", Landmark, "Elísio", "building", "atmosphere", "rules"),
    place("Refúgio", "Um esconderijo para atravessar o dia.", Home, "Refúgio", "building", "atmosphere"),
    place("Domínio / Distrito", "Fronteiras e costumes de um território.", Map, "Domínio", "district", "rules", "hooks"),
  ],
  faction: [faction("Seita / Facção", "Doutrina e influência na sociedade vampírica.", Shield, "Seita")],
};
const catalog = {
  vtm_v5: vampire, vtm_v20: vampire,
  assimilacao: {
    npc: [
      npc("Sobrevivente / Infectado", "Marcas da infecção e da sobrevivência.", UserRound, "Sobrevivente", "neutral", "appearance"),
      npc("Líder de Refúgio", "Quem decide o destino dos abrigados.", Flag, "Liderança", "ally", "motivations"),
      npc("Criatura / Horda", "Uma ameaça além dos muros.", PawPrint, "Criatura", "hostile", "appearance", "quickStats"),
    ],
    location: [place("Refúgio", "Abrigo e acordos de convivência.", Tent, "Refúgio", "building", "rules"), place("Zona Contaminada", "Ruínas e sinais da infecção.", Skull, "Contaminação", "region", "atmosphere", "hooks")],
    faction: [faction("Comunidade / Bando", "Um grupo unido pela sobrevivência.", Users, "Comunidade")],
  },
  ordem_paranormal: {
    npc: [
      npc("Agente / Aliado", "Um especialista a serviço da investigação.", Shield, "Agente", "ally", "quickStats"),
      npc("Ocultista / Cultista", "Motivos e pactos com o Outro Lado.", Eye, "Ocultista", "unknown", "motivations"),
      npc("Civil / Testemunha", "Alguém que presenciou o inexplicável.", UserRound, "Civil", "neutral", "personality"),
      npc("Criatura Paranormal", "Uma manifestação do Outro Lado.", Ghost, "Criatura", "hostile", "appearance", "quickStats"),
    ],
    location: [place("Base / QG", "Ponto de apoio dos agentes.", Building2, "Base", "building", "rules"), place("Cena / Local Paranormal", "Vestígios para a equipe investigar.", Sparkles, "Paranormal", "landmark", "atmosphere", "hooks")],
    faction: [faction("Organização / Culto", "Crenças e objetivos de uma sociedade.", Church, "Organização")],
  },
  generic: {
    npc: [npc("Personagem / Contato", "Um rosto conhecido da campanha.", Handshake, "Contato", "ally", "personality"), npc("Antagonista / Criatura", "Um oponente e suas capacidades.", Swords, "Antagonista", "hostile", "appearance", "quickStats")],
    location: [place("Cidade / Região", "Território, costumes e rumores.", Compass, "Região", "region", "atmosphere", "hooks"), place("Edifício / Local", "Um ponto de interesse para explorar.", Castle, "Edifício", "building", "atmosphere")],
    faction: [faction("Guilda / Ordem", "Uma aliança com objetivos em comum.", Flag, "Guilda")],
  },
};
export function templatesFor(system: CampaignSystem, kind: Kind): WorldTemplate[] {
  return [...catalog[system][kind], blank];
}
