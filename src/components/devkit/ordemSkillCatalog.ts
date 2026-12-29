import { betaList, vigiliaAttributes } from "./ordemVigilia";
import { ORDEM_ATTRIBUTES, ORDEM_SKILLS, ORDEM_SKILL_ATTRIBUTE } from "@/lib/systems/ordem";
import type { Edition } from "./ordemRoll";

const baseList = ORDEM_SKILLS.map(name => ({ name: String(name), attr: ORDEM_SKILL_ATTRIBUTE[name] }));
const legacyList = baseList.flatMap(skill => skill.name === "Pilotagem"
  ? ["Aérea", "Aquática", "Terrestre"].map(type => ({ ...skill, name: "Pilotagem · " + type }))
  : [skill]);

export function skillCatalog(edition: Edition) {
  return {
    attrs: edition === "vigilia" ? vigiliaAttributes : ORDEM_ATTRIBUTES,
    list: edition === "vigilia" ? betaList : edition === "legado" ? legacyList : baseList,
  };
}
