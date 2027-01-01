import { z } from "zod";
import { classNex } from "@/lib/systems/ordemEffort";
import { safeUuid } from "@/lib/utils";
import { ordemElement, ordemRitualFromCompendium } from "@/lib/compendium/ordemElement";
import type { CompendiumItem } from "@/lib/compendium/schema";
import { createDefaultOrdemData, ORDEM_CLASSES, ORDEM_ELEMENTS, ORDEM_ITEM_CATEGORIES, ORDEM_SKILLS,
  type OrdemAbility, type OrdemRitual } from "@/lib/systems/ordem";

const label = z.string().trim().min(1).max(160);
const points = z.int().min(0).max(5000);
const flag = z.boolean();
const power = z.object({
  nome: label, descricao: z.string().max(12000).default(""), marco: z.string().max(100).optional(),
  escolha: z.string().max(500).optional(), elemento: z.enum(ORDEM_ELEMENTS).optional(), origem: flag.optional(),
});
const creation = z.object({
  name: label, classe: z.enum(ORDEM_CLASSES), origem: label, trilha: z.string().max(100), patente: label,
  nex: z.int().min(0).max(99), level: z.int().min(1).max(20).nullable(), stage: z.int().min(1).max(5),
  pd: flag, ammo: flag, affinity: z.enum(["","Sangue","Morte","Conhecimento","Energia"]),
  attributes: z.array(z.int().min(0).max(10)).length(5),
  skills: z.record(z.string(),z.literal([0,5,10,15])), perito: z.array(label).max(2),
  limits: z.object({PV:points,SAN:points.optional(),PE:points.optional(),PD:points.optional()}),
  powers: z.array(power).max(90), rituals:z.array(label).max(100),
  items:z.array(z.object({name:label,spaces:z.number().min(0).max(100),quantity:z.int().positive().max(999999),
    prestigeCategory:z.enum(ORDEM_ITEM_CATEGORIES),notes:z.string().max(4000)})).max(400),
  photo:z.string().max(1600000).regex(/^data:image\/(webp|png|jpeg);base64,[a-zA-Z0-9+/]+=*$/).optional(),
  training:z.record(z.string().regex(/^(15|30|45|50|60|75|90)$/),z.object({power:label,trail:label.optional()})).default({}),
  movement:points.default(0),
  choices:z.record(z.string().max(140),z.string().max(2000)).optional(),
});
const key = (s:string) => s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^a-z0-9]/g,"");

function resolveRitual(name:string, catalog:CompendiumItem[]):OrdemRitual {
  const base = name.replace(/ \((Sangue|Morte|Conhecimento|Energia|Medo)\)$/i,"");
  const wanted = key(name);
  const rows = catalog.filter(i=>i.categoria==="Ritual");
  const match = rows.find(i=>key(i.nome)===wanted) ?? rows.find(i=>
    key(i.nome.split(" (")[0])===key(base) && (base===name || wanted.endsWith(key(ordemElement(i)))));
  if (!match) throw new Error("Confira o ritual "+name+" no compêndio.");
  const ritual = {...ordemRitualFromCompendium(match),name,id:safeUuid()};
  // Parser fields such as resistance may be absent. Firestore rejects undefined.
  for (const field of Object.keys(ritual) as (keyof OrdemRitual)[]) {
    if (ritual[field] === undefined) delete ritual[field];
  }
  return ritual;
}

export function prepareTravessia(raw:unknown, catalog:CompendiumItem[]) {
  const a = creation.parse(raw);
  const [agi,forca,int,pre,vig] = a.attributes;
  const { PV, SAN=0, PE=0, PD=0 } = a.limits;
  const defaults = createDefaultOrdemData();
  const skills = {...defaults.skills};
  for (const skill of ORDEM_SKILLS) skills[skill] = a.skills[skill] ?? 0;
  const abilities:OrdemAbility[] = a.powers.map(p=>({
    id:safeUuid(),name:p.nome,kind:p.origem?"habilidade":"poder",costPe:"—",
    ...(p.elemento && {element:p.elemento}),
    description:[p.marco,p.escolha,p.descricao].filter(Boolean).join("\n"),
  }));
  // The dossier derives these passives at read time. The preview already includes them.
  const has = (name:string) => a.powers.some(p=>p.nome===name);
  const levels = Math.ceil(classNex(a.nex,a.level??undefined)/5);
  const pvBonus = levels * (Number(has("Casca Grossa")) + 2*Number(has("Sangue de Ferro")));
  const potential = a.powers.find(p=>p.nome==="Potencial Aprimorado");
  const peBonus = potential ? levels*(a.nex>=50 && a.affinity===potential.elemento?2:1) : 0;
  return {
    name:a.name, clan:a.classe, concept:a.origem, photo:a.photo,
    initialSystemData:{
      ...defaults, ordemEdition:"arquivo", classe:a.classe, origem:a.origem, trilha:a.trilha, patente:a.patente,
      nex:a.nex, survivorStage:a.stage, affinity:a.affinity, attributes:{agi,for:forca,int,pre,vig}, defense:10+agi,movement:(9+a.movement)+"m",
      optionalRules:{nexAndXp:a.level!==null,determinationPoints:a.pd,ammoTracking:a.ammo},
      pvCurrent:PV+(has("Calejado")?levels:0),pvMax:Math.max(0,PV-pvBonus),sanCurrent:SAN,sanMax:SAN,peCurrent:a.pd?0:PE+(has("Dedicação")?Math.ceil(levels/2):0),peMax:Math.max(0,PE-peBonus),pdCurrent:PD,pdMax:PD,
      skills,abilities,rituals:Array.from(new Set(a.rituals),name=>resolveRitual(name,catalog)),
      ordemInventory:a.items.map(item=>({...item,id:safeUuid()})),
      ordemDossiers:{arquivo:{training:a.training,perito:a.perito,...(a.level!==null && {experienceLevel:a.level})}},
      dossierMeta:{signature:a.name,protocolNumber:safeUuid().slice(0,8).toUpperCase()},
      travessia:{version:1,choices:a.choices??{}},
    },
  };
}
