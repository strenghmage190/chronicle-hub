import { describe, expect, it } from "vitest";
import {
  createDefaultAssimilacaoData,
  getNaturalRecoveryAmount,
  normalizeAssimilacaoData,
} from "./assimilacao";
import { clarity, advance, inventory, wear, damage, grade, uses } from "./assimilacaoField";

describe("Prontuário de Assimilação", () => {
  const base = createDefaultAssimilacaoData();
  it("consome uma clareza ativa apenas uma vez", () => {
    const d = {
      ...base,
      purposes: [
        {
          id: "a",
          state: "ativo" as const,
          text: "Voltar",
          type: "pessoal" as const,
        },
      ],
      determinationLevel: 7,
      determinationPoints: 2,
      assimilationLevel: 3,
      assimilationPoints: 3,
    };
    const next = clarity(d, "a");
    expect(next).toMatchObject({
      determinationLevel: 8,
      assimilationLevel: 2,
      assimilationPoints: 2,
      determinationPoints: 8,
    });
    expect(clarity(next, "a")).toBe(next);
    const m = {
      id: "m",
      name: "Teste",
      category: "inoportuna" as const,
      cardCode: "",
      pressures: 1,
      rank: 1,
      description: "",
    };
    expect(clarity({ ...d, mutations: [m] }, "a", "m").mutations[0]).toMatchObject({
      pressures: 0,
      neutralized: 1,
    });
    expect(clarity({ ...d, mutations: [{ ...m, pressures: 0 }] }, "a", "m").purposes).toEqual(d.purposes);
  });
  it("só muda o tempo de recuperação até novo dano ou cura", () => {
    const d = {
      ...base,
      healthDamage: 15,
      treatment: 2,
      instincts: { ...base.instincts, potencia: 1, resolucao: 1 },
    };
    expect(getNaturalRecoveryAmount(d, "week")).toBe(2);
    expect(getNaturalRecoveryAmount(d, "rest")).toBe(0);
    expect(damage(d, 16).treatment).toBe(0);
    expect(damage(d, 14).treatment).toBe(2);
    expect(damage(d, 0).treatment).toBe(0);
  });
  it("cobra o nível alcançado e exige mutação para Instinto", () => {
    const d = {
      ...base,
      xpDisponivel: 9,
      instincts: { ...base.instincts, percepcao: 2 },
      knowledges: { ...base.knowledges, medicina: 2 },
    };
    expect(advance(d, "percepcao", false)).toBe(d);
    expect(advance(d, "percepcao", true).xpDisponivel).toBe(0);
    expect(advance(d, "medicina", false).xpDisponivel).toBe(3);
    expect(advance({ ...d, xpDisponivel: 5 }, "medicina", false).xpDisponivel).toBe(5);
  });
  it("mantém itens antigos e zeros, soma os espaços e reduz qualidade", () => {
    const item = {
      id: "a",
      name: "Lona",
      notes: "Corpo · Teste",
      quality: "Intacto" as const,
    };
    expect(grade(item)).toBe(3);
    expect(uses({ ...item, name: "Restaurador" })).toBe(6);
    expect(uses({ ...item, name: "Restaurador", uses: 0 })).toBe(0);
    expect(uses({ ...item, name: "Restaurador", uses: null })).toBeNull();
    expect(
      inventory([item, { ...item, id: "b", place: "bag", size: 2, room: 2 }, { ...item, id: "c", size: 0 }]),
    ).toMatchObject({ body: 1, bag: 2, capacity: 10 });
    const worn = wear({ ...item, wear: 2 });
    expect(grade(worn)).toBe(2);
    expect(worn.wear).toBe(0);
    expect(
      normalizeAssimilacaoData({ equipment: [{ ...item, grade: 0, uses: 0 }] }).equipment[0],
    ).toMatchObject({ grade: 0, uses: 0 });
  });
});
