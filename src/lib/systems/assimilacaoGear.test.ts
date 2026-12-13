import { describe, expect, it } from "vitest";
import { normalizeAssimilacaoData, type AssimilacaoEquipmentItem as Item } from "./assimilacao";
import { maxUses, inventory, uses, size } from "./assimilacaoField";
import {
  artifacts,
  consume,
  gearRoll,
  locationOf,
  relocate,
  scarcity,
  storeItem,
  strikeOf,
} from "./assimilacaoGear";

const get = (name: string) => artifacts.find((i) => i.name === name)!;
describe("Equipamentos de Assimilação", () => {
  it("confere Escassez, porte e usos dos modelos", () => {
    expect(artifacts.map(scarcity)).toEqual([1, 1, 3, 3, 0, 1, 3, 3, 2, 2, 2, 3, 1, 3, 4, 4, 4]);
    expect(inventory([get("Mochila de Acampamento")]).capacity).toBe(10);
    expect(size(get("Lanterna"))).toBe(0);
    expect(maxUses(get("Colete Tático"))).toBe(3);
    expect(uses({ ...get("Escudo Tático"), uses: undefined })).toBe(1);
    const kit = consume(get("Kit de Primeiros Socorros"));
    expect(uses(consume(kit))).toBe(0);
    expect(maxUses(kit)).toBe(1);
  });
  it("move sem duplicar, preserva observações e zeros ao reabrir", () => {
    const old: Item = { id: "antigo", name: "Lona", quality: "Quebrado", notes: "Corpo · Abrigo", uses: 0 };
    expect(locationOf(old)).toBe("body");
    const equipment = storeItem([old], relocate(old, "bag"));
    const saved = normalizeAssimilacaoData(JSON.parse(JSON.stringify({ equipment })));
    expect(saved.equipment).toEqual([{ ...old, notes: "Abrigo", size: 1, place: "bag" }]);
    expect(uses(saved.equipment[0])).toBe(0);
  });
  it("respeita a capacidade, incluindo o próprio item e os pesados", () => {
    const heavy = relocate(get("Cota de Malha Longa"), "body");
    const full = [heavy, relocate(get("Katana"), "body")];
    expect(inventory(full).body).toBe(3);
    expect(storeItem(full, relocate(get("Revólver"), "body"))).toBe(full);
    expect(storeItem(full, relocate(heavy, "discrete"))).toBe(full);
    expect(inventory(storeItem(full, relocate(heavy, "bag")))).toMatchObject({ body: 1, bag: 2 });
  });
  it("envia instinto, prática, tags e dano pela bandeja", () => {
    const item = { ...get("Katana"), grade: 4 };
    expect(gearRoll(item, "a", false)).toMatchObject({
      characterId: "a",
      assimAptitude: "armas",
      assimInstinct: "reacao",
      assimGear: { tags: ["Ágil", "Eficiente", "Qualidade 4"] },
    });
    expect(gearRoll(item, "a", true)).toMatchObject({
      autoRoll: true,
      assimDamage: { count: 2, die: "d10" },
    });
    expect(
      strikeOf({ ...item, strike: undefined, perfilArsenal: { arma: { formula: "3d12" } } }),
    ).toMatchObject({ count: 3, die: "d12" });
    expect(gearRoll({ ...item, strike: { ...item.strike!, die: "fixo" } }, "a", true).autoRoll).toBe(false);
  });
});
