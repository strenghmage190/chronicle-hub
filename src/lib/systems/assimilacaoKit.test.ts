import { describe, expect, it } from "vitest";
import { ASSIMILACAO_EQUIPMENT_PACKAGES, normalizeAssimilacaoData } from "./assimilacao";
import { startingKit } from "./assimilacaoKit";

describe("Equipamentos iniciais · Livro Base p. 90 e 94", () => {
  it("preserva a opção de começar sem posses", () => {
    expect(startingKit("", "nenhum", ["ignorado"], [0]).equipment).toEqual([]);
  });
  it.each(ASSIMILACAO_EQUIPMENT_PACKAGES)("distribui $name sem duplicar após reabrir", (pkg) => {
    const kit = startingKit(pkg.id, "comuns", ["A", "B", " C ", "D"], [1, 2, 7]);
    expect(kit.equipment.map((item) => item.name)).toEqual([...pkg.items, "A", "B", "C"]);
    expect(kit.body).toBe(3);
    expect(kit.bag).toBe(5);
    expect(kit.valid).toBe(true);
    expect(normalizeAssimilacaoData({ equipment: kit.equipment }).equipment).toEqual(kit.equipment);
  });
  it("aceita só um artefato e recusa excesso em cada posição", () => {
    const kit = startingKit("nomade", "artefato", ["Relógio", "B"], [0, 1, 2, 3]);
    expect(kit.equipment).toHaveLength(6);
    expect(kit.valid).toBe(false);
    expect(startingKit("nomade", "comuns", ["A", "B"], []).valid).toBe(false);
    expect(startingKit("nomade", "comuns", ["", "B"], [6]).body).toBe(1);
  });
});
