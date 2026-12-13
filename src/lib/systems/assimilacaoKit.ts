import { ASSIMILACAO_EQUIPMENT_PACKAGES, type AssimilacaoEquipmentItem } from "./assimilacao";

export type ExtraMode = "nenhum" | "comuns" | "artefato";

// Livro Base, p. 90 e 94. A mesa decide a Escassez e exceções ao espaço padrão.
export function startingKit(packageId: string, mode: ExtraMode, extras: string[], carried: number[]) {
  const pack = ASSIMILACAO_EQUIPMENT_PACKAGES.find((p) => p.id === packageId);
  const count = mode === "comuns" ? 3 : mode === "artefato" ? 1 : 0;
  const entries = [
    ...(pack ? pack.items.map((name, slot) => ({ name, slot, source: pack.name })) : []),
    ...extras.slice(0, count).map((name, index) => ({
      name: typeof name === "string" ? name.trim() : "",
      slot: 5 + index,
      source: mode === "artefato" ? "Artefato" : "Extra",
    })),
  ].filter((entry) => entry.name);
  const body = entries.filter((entry) => carried.includes(entry.slot)).length;
  const bag = entries.length - body;
  const equipment: AssimilacaoEquipmentItem[] = entries.map(({ slot, name, source }) => ({
    id: `inicio-${slot}`,
    name,
    quality: "Intacto",
    notes: `${carried.includes(slot) ? "Corpo" : "Mochila"} · ${source}`,
  }));
  return { equipment, entries, body, bag, valid: body <= 3 && bag <= 6 };
}
