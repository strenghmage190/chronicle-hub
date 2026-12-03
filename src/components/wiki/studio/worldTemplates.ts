import { BookOpen, Building2, Castle, Church, Compass, Crown, Eye, Flag, Flame, Ghost, Handshake, Home, Landmark, Map, MapPin, PawPrint, Shield, Skull, Sparkles, Swords, Tent, UserRound, Users, type LucideIcon } from "lucide-react";
import type { CampaignSystem } from "@/lib/systems/types";
import type { LocationType, NpcRelationship } from "@/lib/v5/types";
import type { Kind } from "./worldData";

export const categories = {
  npc: { label: "NPCs & Criaturas", icon: UserRound, action: "Novo NPC" },
  faction: { label: "Facções & Organizações", icon: Flag, action: "Nova Facção" },
  location: { label: "Locais & Atlas", icon: MapPin, action: "Novo Local" },
};

type TextKey = "description" | "roleTitle" | "affiliation" | "appearance" | "personality" | "motivations" | "publicBio" | "quickStats" | "district" | "rules" | "atmosphere" | "hooks" | "motto" | "philosophy";
type LinkKey = "leaderNpcId" | "controllerNpcId" | "headquartersLocationId" | "parentLocationId" | "factionId" | "locationId";
export type FieldKey = TextKey | LinkKey | "relationship" | "generation" | "element" | "vd" | "sect";
export interface TemplateField { key: FieldKey; label: string; initial?: string; options?: string[] }
export interface WorldTemplate {
  title: string; description: string; icon: LucideIcon; tags: string[]; fields: TemplateField[];
  sections: string[]; relationship?: NpcRelationship; locationType?: LocationType;
}
const f = (key: FieldKey, label: string, initial?: string, options?: string[]): TemplateField => ({ key, label, initial, options });
const blank: WorldTemplate = { title: "Padrão / Em branco", description: "Comece pelo nome e complete o artigo no Estúdio.", icon: BookOpen, tags: [], fields: [], sections: [] };
function template(title: string, description: string, icon: LucideIcon, tag: string, fields: TemplateField[], extra: Partial<Pick<WorldTemplate, "relationship" | "locationType">> = {}): WorldTemplate {
  return { title, description, icon, tags: [tag], fields, sections: fields.map(field => field.key), ...extra };
}
const factionLink = f("factionId", "Facção");
const home = f("locationId", "Local habitual");
const appearance = f("appearance", "Aparência");
const court = [f("affiliation", "Clã"), f("roleTitle", "Título na corte", "", ["Príncipe", "Primogênito", "Xerife", "Harpia", "Senescal"]), f("generation", "Geração"), factionLink, f("appearance", "Aparência"), f("personality", "Voz e trejeitos"), f("motivations", "Agenda política")];
const contact = [f("roleTitle", "Ocupação"), f("publicBio", "Vínculo / Mestre"), f("relationship", "Relação"), home];
function threat(type: TemplateField, danger: TemplateField, roll: string) {
  return [type, danger, f("quickStats", "Parada rápida de combate", roll), appearance, f("personality", "Comportamento"), f("motivations", "Fraqueza / Tática")];
}
function faction(title: string, description: string, icon: LucideIcon, tag: string, agenda: string, extra: TemplateField[] = []) {
  return template(title, description, icon, tag, [...extra, f("motto", "Lema"), f("leaderNpcId", "Líder"), f("headquartersLocationId", "Sede"), f("philosophy", agenda)]);
}
function place(title: string, description: string, icon: LucideIcon, tag: string, locationType: LocationType, ...details: TemplateField[]) {
  return template(title, description, icon, tag, [f("district", "Distrito / Região"), f("parentLocationId", "Local pai"), f("factionId", "Facção controladora"), ...details], { locationType });
}
const refuge = [f("controllerNpcId", "Dono ou responsável"), f("description", "Ocupantes"), f("rules", "Segurança / Defesa"), f("atmosphere", "Atmosfera")];
const vampire = {
  npc: [
    template("Ancião / Corte", "Poder, etiqueta e ambições na corte.", Crown, "Camarilla", court, {relationship:"neutral"}),
    template("Neófito / Anarquista", "Uma voz nova nas disputas da noite.", Flame, "Anarquista", [f("affiliation","Clã"), f("roleTitle","Baronia / Bando"), f("generation","Geração"), factionLink, appearance, f("personality","Voz e trejeitos"), f("motivations","Causa e aliados")], {relationship:"neutral"}),
    template("Mortal / Carniçal / Contato", "Uma ligação da coterie com os vivos.", Handshake, "Mortal", contact, {relationship:"ally"}),
    template("Caçador / Segunda Inquisição", "Uma força mortal no encalço dos Membros.", Swords, "Caçador", threat(f("affiliation","Organização"), f("roleTitle","Nível de perigo"), "Combate: 5"), {relationship:"hostile"}),
  ],
  faction: [
    faction("Seita Vampírica", "Domínio e doutrina de uma seita.", Shield, "Seita", "Doutrina", [f("sect", "Seita", "", ["Camarilla", "Anarquistas", "Sabá"])]),
    faction("Coterie / Círculo Rival", "Vampiros unidos por um pacto.", Users, "Coterie", "Pacto e rivalidades"),
    faction("Culto de Sangue", "Devotos e ritos em torno da vitae.", Church, "Culto de Sangue", "Ritos e crenças"),
    faction("Organização Mortal / Inquisição", "Estrutura e mandato dos investigadores.", Eye, "Inquisição", "Mandato e operações"),
  ],
  location: [
    place("Elísio", "Terreno neutro sob a proteção do guardião.", Landmark, "Elísio", "building", f("controllerNpcId","Guardião do Elísio"), f("rules","Regras de hospitalidade","Respeite a neutralidade do Elísio. Disputas devem ser levadas ao guardião."), f("atmosphere","Atmosfera","As conversas baixam de tom quando o guardião atravessa o salão.")),
    place("Refúgio", "Abrigo para atravessar o dia.", Home, "Refúgio", "building", ...refuge),
    place("Domínio / Bairro", "Fronteiras e costumes de um território.", Map, "Domínio", "district", f("rules","Direitos de domínio"), f("hooks","Disputas de fronteira")),
    place("Estabelecimento / Ponto de Caça", "Clientela e condições de alimentação.", Building2, "Ponto de caça", "building", f("atmosphere","Clientela e ambiente"), f("rules","Condições de caça")),
  ],
};
const catalog = {
  vtm_v5: vampire, vtm_v20: vampire,
  assimilacao: {
    npc: [
      template("Sobrevivente / Infectado", "Marcas da infecção e da sobrevivência.", UserRound, "Sobrevivente", [f("generation","Geração"), f("roleTitle","Função"), f("locationId","Refúgio"), appearance, f("personality","Sinais de infecção")], {relationship:"neutral"}),
      template("Líder / Comerciante de Refúgio", "Acordos e recursos de um abrigo.", Flag, "Liderança", [f("generation","Geração"), f("roleTitle","Função"), f("locationId","Refúgio"), f("motivations","Acordos e recursos")], {relationship:"ally"}),
      template("Criatura / Ameaça Assimilada", "Uma ameaça além dos muros.", PawPrint, "Criatura", threat(f("affiliation","Tipo de ameaça"), f("roleTitle","Nível de perigo"), "Combate: 2d6+1d10"), {relationship:"hostile"}),
    ],
    faction: [
      faction("Comunidade / Refúgio Aliado", "Acordos para sobreviver em conjunto.", Tent, "Comunidade", "Acordos e recursos"),
      faction("Bando / Saqueadores", "Um grupo que vive dos espólios.", Swords, "Bando", "Alvos e métodos"),
      faction("Culto do Colapso", "Crenças surgidas após a queda.", Flame, "Culto do Colapso", "Crenças e profecias"),
    ],
    location: [
      place("Refúgio", "Defesas e habitantes de um abrigo.", Tent, "Refúgio", "building", ...refuge),
      place("Ruína / Zona de Saque", "Suprimentos entre os escombros.", Building2, "Ruína", "landmark", f("hooks","Recursos e armadilhas")),
      place("Zona Contaminada", "Um território tomado pela infecção.", Skull, "Contaminação", "region", f("rules","Perigo de exposição"), f("atmosphere","Sinais de contaminação")),
      place("Região / Estrada", "Rotas entre comunidades isoladas.", Compass, "Estrada", "region", f("hooks","Encontros na estrada")),
    ],
  },
  ordem_paranormal: {
    npc: [
      template("Agente da Ordem", "Um especialista a serviço da investigação.", Shield, "Agente", [f("roleTitle","Especialidade"), factionLink, f("vd","NEX"), f("quickStats","Parada rápida de combate","Combate: 2d20+5")], {relationship:"ally"}),
      template("Ocultista / Cultista", "Pactos e intenções ligados ao Outro Lado.", Eye, "Ocultista", [f("element","Elemento"), f("affiliation","Culto"), f("motivations","Pacto e intenções")]),
      template("Civil / Testemunha", "Alguém que presenciou o inexplicável.", UserRound, "Civil", [...contact, f("personality","Reação ao incidente")], {relationship:"neutral"}),
      template("Criatura Paranormal", "Uma manifestação do Outro Lado.", Ghost, "Criatura", threat(f("element","Elemento"), f("vd","Valor de Desafio (VD)"), "Combate: 2d20+5"), {relationship:"hostile"}),
    ],
    faction: [
      faction("Divisão / Célula da Ordem", "Uma equipe com uma missão comum.", Shield, "Célula da Ordem", "Missão"),
      faction("Culto Paranormal", "Fiéis e rituais do Outro Lado.", Eye, "Culto", "Ritos e objetivos"),
      faction("Corporação / Governo", "Interesses institucionais em jogo.", Landmark, "Corporação", "Mandato e interesses"),
    ],
    location: [
      place("Base / QG", "Ponto de apoio dos agentes.", Building2, "Base", "building", ...refuge),
      place("Cena / Local Paranormal", "Vestígios de uma ruptura.", Sparkles, "Paranormal", "landmark", f("atmosphere","Estado da Membrana"), f("hooks","Pistas")),
      place("Distrito / Cidade", "Uma região sob investigação.", Map, "Distrito", "district", f("hooks","Ocorrências recentes")),
    ],
  },
  generic: {
    npc: [
      template("Aliado / Contato", "Um rosto conhecido da campanha.", Handshake, "Contato", contact, {relationship:"ally"}),
      template("Antagonista / Vilão", "Um adversário com um objetivo.", Swords, "Antagonista", [f("roleTitle","Posição"), f("motivations","Plano"), f("quickStats","Parada rápida de combate","Combate: 2d6")], {relationship:"hostile"}),
      template("Criatura / Monstro", "Uma ameaça com hábitos próprios.", PawPrint, "Monstro", threat(f("affiliation","Tipo de criatura"), f("roleTitle","Nível de perigo"), "Combate: 2d6"), {relationship:"hostile"}),
      template("Mercador / Nobre", "Fortuna, negócios e influência.", Crown, "Mercador", [f("roleTitle","Ofício ou título"), home, f("motivations","Interesses comerciais")], {relationship:"neutral"}),
    ],
    faction: [
      faction("Guilda / Ordem", "Uma aliança de ofício ou juramento.", Flag, "Guilda", "Juramento"),
      faction("Reino / Casa Nobre", "Uma linhagem e suas reivindicações.", Crown, "Casa Nobre", "Linhagem e pretensões"),
      faction("Facção Secreta / Culto", "Uma sociedade de propósitos velados.", Eye, "Sociedade secreta", "Doutrina e objetivos"),
    ],
    location: [
      place("Região / Reino", "Fronteiras e leis de um território.", Compass, "Região", "region", f("rules","Leis e fronteiras")),
      place("Cidade / Assentamento", "Costumes e rumores de uma povoação.", Castle, "Cidade", "city", f("atmosphere","Costumes"), f("hooks","Rumores")),
      place("Edifício / Taverna", "Um endereço e seus frequentadores.", Home, "Edifício", "building", f("controllerNpcId","Proprietário"), f("atmosphere","Ambiente")),
      place("Masmorra / Ruína", "Um lugar a explorar por sua conta e risco.", Skull, "Masmorra", "landmark", f("rules","Armadilhas"), f("hooks","Tesouros e rumores")),
    ],
  },
};
export function templatesFor(system: CampaignSystem, kind: Kind): WorldTemplate[] {
  if (system === "beyonders" && kind === "npc") return [
    template("Beyonder hostil", "Um rival que já ingeriu a poção.", Swords, "Beyonder", [f("affiliation","Caminho"), f("roleTitle","Sequência"), f("motivations","Objetivo")], {relationship:"hostile"}),
    template("Cultista / Seita secreta", "Um fiel ligado a uma organização oculta.", Eye, "Cultista", [factionLink, f("motivations","Doutrina e ritos")]),
    template("Criatura do Mundo Espiritual", "Uma entidade além do véu.", Ghost, "Criatura espiritual", [f("appearance","Manifestação"), f("quickStats","Poderes")]),
    template("Contato / Informante", "Uma fonte de rumores e pistas.", Handshake, "Informante", contact, {relationship:"ally"}), blank
  ];
  return [...catalog[system === "beyonders" ? "generic" : system][kind], blank];
}
