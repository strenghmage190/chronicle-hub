import type { Creature } from "./bestiary_terrestrial";
export type { Creature };
export { TERRESTRIAL_BESTIARY } from "./bestiary_terrestrial";
export { AQUATIC_BESTIARY } from "./bestiary_horrores_profundezas";
export { SPIRIT_BESTIARY } from "./bestiary_espiritos_intrusos";
export { FLORA_BESTIARY } from "./bestiary_flora_extraordinaria";
export declare const habitats: Record<
  "Terrestre" | "Profundezas" | "Espíritos Intrusos" | "Flora Extraordinária",
  Creature[]
>;
