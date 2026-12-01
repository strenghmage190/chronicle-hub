import { describe, expect, it } from "vitest";
import { executeCompendiumItemRoll } from "./rollItem";
import { createEmptyHomebrewItem } from "./schema";

function seqRng(values: number[]) {
  let i = 0;
  return () => {
    const val = values[i % values.length];
    i += 1;
    return val;
  };
}

describe("Compendium Item Roll Executor", () => {
  it("rolls Ordem attack test, detects critical, and multiplies damage dice (not flat bonus)", () => {
    const item = createEmptyHomebrewItem("ordem_paranormal");
    item.nome = "Katana Ritualística";
    item.rolagem = {
      exigeTeste: true,
      modoRolagem: "ordem_d20",
      atributo: "AGI",
      pericia: "Luta",
      bonusFixo: 5,
      formulaDados: "",
      margemCritico: 19,
      multiplicadorCritico: 2,
      resistencia: {
        habilitado: true,
        atributoOuPericia: "Fortitude",
        dtModo: "fixa",
        dtValorOuFormula: "18",
        efeitoSucesso: "Metade do dano",
        efeitoFalha: "Dano total + Sangrando",
      },
    };
    item.instanciasDanoCura = [
      {
        id: "d1",
        tipoInstancia: "dano",
        formula: "1d10+AGI",
        tipoDano: "Corte",
        ignoraResistencia: false,
        multiplicaCritico: true,
        escalonamento: "",
      },
      {
        id: "d2",
        tipoInstancia: "dano",
        formula: "1d6",
        tipoDano: "Sangue",
        ignoraResistencia: true,
        multiplicaCritico: false,
        escalonamento: "",
      },
    ];
    item.custos = [{ id: "c1", recurso: "PE (Pontos de Esforço)", quantidade: 2, porUsoOuTurno: "uso" }];

    // Attack: AGI=2 -> [19, 4] -> chosen 19 (>=19 => critical!), +5 = 24
    // d1 (multiplies x2 -> 2d10+2): 0.5 -> 6, 0.5 -> 6 => 12 + 2 = 14
    // d2 (does not multiply -> 1d6): 0.5 -> 4
    const report = executeCompendiumItemRoll(item, {
      variables: { AGI: 2 },
      rng: seqRng([0.92, 0.15, 0.5, 0.5, 0.5]),
    });

    expect(report.isCritical).toBe(true);
    expect(report.ordemResult?.total).toBe(24);
    expect(report.instances[0].result.total).toBe(14);
    expect(report.instances[1].result.total).toBe(4);
    expect(report.resistanceSummary).toContain("DT 18");
    expect(report.costsSummary).toContain("2 PE");
  });
});
