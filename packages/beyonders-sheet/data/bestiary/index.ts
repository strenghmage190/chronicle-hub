import { TERRESTRIAL_BESTIARY } from "./bestiary_terrestrial";
import { AQUATIC_BESTIARY } from "./bestiary_horrores_profundezas";
import { SPIRIT_BESTIARY } from "./bestiary_espiritos_intrusos";
import { FLORA_BESTIARY } from "./bestiary_flora_extraordinaria";

export {
  TERRESTRIAL_BESTIARY,
  AQUATIC_BESTIARY,
  SPIRIT_BESTIARY,
  FLORA_BESTIARY,
};
export type { Creature } from "./bestiary_terrestrial";
export const habitats = {
  Terrestre: TERRESTRIAL_BESTIARY,
  Profundezas: AQUATIC_BESTIARY,
  "Espíritos Intrusos": SPIRIT_BESTIARY,
  "Flora Extraordinária": FLORA_BESTIARY,
};
