import { vocabulary } from "./etmosLexicon";

// Recortes sugeridos para o nível 1, dentre as opções das pp. 90–97.
export const manuscripts = [
  ["Mandla Ngobo", "Invocador-elementalista", "Ev Et", "Eli Ayu Ora", "Ig Quan Aer Triz"],
  ["Marcela Souza de Almeida", "Curandeira-necromante", "An In", "Ivi Eva Ani", "Phys Necro Hem Bhas"],
  ["Dayana Muñoz", "Guardiã mágica", "Am Em", "Ivi Exa Omu", "Impe Phys Vib Roc"],
  ["Angélica Aguilar", "Sociomante-encantriz", "Et Il", "Imu Ivi Azi", "Bhas Hin Alui Ocul"],
] as const;

export function suggestions(index?: number) {
  const source = index === undefined ? undefined : manuscripts[index];
  if (!source) return {};
  const terms = (group: "actions" | "objects" | "traits", codes: string) =>
    vocabulary[group].filter((term) => codes.split(" ").includes(term.split(" ")[0]));
  return {
    actions: terms("actions", source[2]),
    objects: terms("objects", source[3]),
    traits: terms("traits", source[4]),
  };
}
