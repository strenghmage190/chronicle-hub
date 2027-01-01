import { describe, expect, it } from "vitest";
import { legacyOrigins, trailOptions } from "./ordemIdentity";
import { skillCatalog } from "./ordemSkillCatalog";
import { resolve } from "./ordemRoll";
import {
  LEGADO_ORIGINS, LEGADO_TRAILS, secondaryPowers, scenarioSeed, trailIssue, blockedSkills,
  skillVoice,
  skillFace,
  effectiveAttr,
  isSkillBlocked,
  legadoSkillRoll,
  madnessBoostAmount,
  sanityBand,
} from "./legadoPlaytest";

describe("legadoPlaytest", () => {
  it("distribui os quatro pontos iniciais e os ganhos de 45 e 50% nos agentes de exemplo", () => {
    for (const mode of ["Normal", "Texto Longo", "Alerta Crítico"] as const) {
      const { nex, attrs } = scenarioSeed(mode);
      expect(Object.values(attrs).reduce((sum, n) => sum + n, 0)).toBe(9 + Number(nex >= 45) + Number(nex >= 50));
    }
  });

  it("cobre o livro até Boneco (p. 82) e Ventríloquo (p. 168)", () => {
    expect(LEGADO_ORIGINS).toHaveLength(33);
    expect(LEGADO_TRAILS).toHaveLength(25);
    expect(legacyOrigins).toEqual(expect.arrayContaining(LEGADO_ORIGINS.map(o => o.name)));
    expect(trailOptions("legado", "")).toEqual(expect.arrayContaining(LEGADO_TRAILS.map(t => t.name)));
    for (const catalog of [LEGADO_ORIGINS, LEGADO_TRAILS]) {
      expect(new Set(catalog.map(item => item.name)).size).toBe(catalog.length);
      expect(new Set(catalog.map(item => item.id)).size).toBe(catalog.length);
      for (const item of catalog) {
        expect(item.marks.every(m => m.label && m.detail && m.page >= item.page)).toBe(true);
      }
    }
    expect(LEGADO_ORIGINS.find(o => o.name === "Boneco")?.page).toBe(82);
    expect(LEGADO_TRAILS.at(-1)?.marks.at(-1)?.page).toBe(168);
    for (const o of LEGADO_ORIGINS) expect(o.marks.map(m => m.nex)).toEqual([5,25,45,75,95]);
    for (const t of LEGADO_TRAILS) expect(t.marks.map(m => m.nex)).toEqual([10,20,30,40,50,60,70,80,90,99]);
    expect(LEGADO_TRAILS[1].name).toBe("Comandante de Campo");
    expect(LEGADO_TRAILS[1].marks[3].label).toBe("Estrategista");
    expect(LEGADO_ORIGINS[0].marks[0].label).toBe("Faro para Pistas");
  });

  it("confere treinos alternativos e não presume Grau aos 30% (pp. 92, 94, 124, 146–147)", () => {
    const names = skillCatalog("legado").list.map(s => s.name);
    for (const t of LEGADO_TRAILS) {
      expect(names).toContain(t.blockedSkillName);
      for (const required of t.requires) expect(names).toContain(required);
    }
    const negotiator = LEGADO_TRAILS.find(t => t.name === "Negociador")!;
    expect(negotiator.requires).toEqual(["Diplomacia", "Enganação", "Intimidação"]);
    const blade = LEGADO_TRAILS.find(t => t.name === "Lâmina Paranormal")!;
    expect(secondaryPowers(blade, 99, [15,35,55,65,85]).map(m => m.nex)).toEqual([10,20,30,40,60]);
    const books = LEGADO_TRAILS.find(t => t.name === "Bibliotecário")!;
    expect(books.marks.filter(m => m.primaryOnly).map(m => m.nex)).toEqual([30,50,80]);
  });

  it("usa treino real em qualquer alternativa e só veta as trilhas ativas", () => {
    const negotiator = LEGADO_TRAILS.find(t => t.id === "negociador")!;
    const main = LEGADO_TRAILS[0];
    expect(trailIssue(negotiator, () => 0)).toContain("Diplomacia");
    expect(trailIssue(negotiator, name => name === "Enganação" ? 5 : 0)).toBe("");
    expect(blockedSkills(main, negotiator, 10, [15])).toEqual(["Vontade"]);
    expect(blockedSkills(main, negotiator, 15, [15])).toEqual(["Vontade", "Reflexos"]);
    expect(blockedSkills(main, negotiator, 30, [])).toEqual(["Vontade"]);
    expect(blockedSkills(undefined, negotiator, 99, [15])).toEqual([]);
  });

  it("troca apenas os treinamentos escolhidos, pulando grau e atributo (p. 92)", () => {
    const picks = [15,35,55,65,85];
    const powers = (nex: number, choices = picks) => secondaryPowers(LEGADO_TRAILS[1], nex, choices).map(m => m.nex);
    expect(powers(10)).toEqual([]);
    expect(powers(15)).toEqual([10]);
    expect(powers(65, [35,65,85])).toEqual([10,20]);
    expect(powers(99)).toEqual([10,20,40,60,70]);
  });

  it("classifica Sanidade nos limiares exatos de Perturbado (<50%) e Ruptura (<5)", () => {
    expect(sanityBand(20, 40)).toBe("estavel");
    expect(madnessBoostAmount(20, 40)).toBe(0);

    expect(sanityBand(19, 40)).toBe("perturbado");
    expect(madnessBoostAmount(19, 40)).toBe(1);

    expect(sanityBand(5, 40)).toBe("perturbado");
    expect(madnessBoostAmount(5, 40)).toBe(1);

    expect(sanityBand(4, 40)).toBe("ruptura");
    expect(madnessBoostAmount(4, 40)).toBe(2);

    expect(sanityBand(0, 40)).toBe("ruptura");
    expect(sanityBand(0, 0)).toBe("ruptura");
  });

  it("aplica e remove Enlouquecendo por Poder conforme a Sanidade atual", () => {
    expect(effectiveAttr(5, "int", "int", 4, 40)).toBe(6);
    expect(effectiveAttr(3, "int", "int", 19, 40)).toBe(4);
    expect(effectiveAttr(3, "int", "int", 4, 40)).toBe(5);
    expect(effectiveAttr(3, "int", "pre", 4, 40)).toBe(3);
    expect(effectiveAttr(3, "int", "int", 20, 40)).toBe(3);
    expect(effectiveAttr(3, "int", "int", 28, 40)).toBe(3);
  });

  it("reutiliza pool/resolve de ordemRoll com trocas de d20 por +3, Ofício e margem ±10", () => {
    const base = legadoSkillRoll(3, 5, 0, 0);
    expect(base.formula).toBe("3d20 +5");

    const traded = legadoSkillRoll(3, 5, 0, 2);
    expect(traded.formula).toBe("1d20 +11");
    expect(resolve(traded, [11], 12)).toEqual({
      total: 22,
      outcome: "Sucesso crítico",
      keptIndex: 0,
    });

    const withCraft = legadoSkillRoll(3, 5, 5, 2);
    expect(withCraft.formula).toBe("1d20 +16");
    expect(resolve(withCraft, [4], 32)).toEqual({
      total: 20,
      outcome: "Falha crítica",
      keptIndex: 0,
    });

    const zeroAttr = legadoSkillRoll(0, 0, 0, 2);
    expect(zeroAttr.formula).toBe("2d20 ↓ +0");
    expect(zeroAttr.low).toBe(true);
  });

  it("bloqueia a perícia proibida pela Trilha principal e pela Multi-Trilha", () => {
    expect(isSkillBlocked("vontade", "aniquilador", null)).toBe(true);
    expect(isSkillBlocked("ocultismo", "aniquilador", null)).toBe(false);
    expect(isSkillBlocked("fortitude", "comandante", null)).toBe(true);
    expect(isSkillBlocked("fortitude", "aniquilador", "comandante")).toBe(true);
  });
});

describe("vozes da ficha de Legado", () => {
  it("mantém um retrato distinto para cada perícia, mesmo sem treino", () => {
    const skills = skillCatalog("legado").list;
    const faces = skills.map(({ name, attr }) => skillFace(name, attr));
    expect(new Set(faces).size).toBe(skills.length);
  });

  it("dá uma fala diferente a cada perícia em cada estado, inclusive às três pilotagens", () => {
    const lines = skillCatalog("legado").list.flatMap(({ name }) => {
      const voice = skillVoice(name);
      expect(voice, name).toBeDefined();
      return [voice?.repouso, voice?.sacrificio, voice?.perturbado];
    });
    expect(lines.every(line => line?.trim())).toBe(true);
    expect(new Set(lines).size).toBe(lines.length);
  });
});

it("soma o bônus fixo ao treino, ao Ofício e às trocas sem consumir graus", () => {
  expect(legadoSkillRoll(3, 15, 0, 0, 4).formula).toBe("3d20 +19");
  expect(legadoSkillRoll(3, 15, 5, 1, 4).formula).toBe("2d20 +27");
  expect(legadoSkillRoll(0, 0, 0, 0, -4).formula).toBe("2d20 ↓ −4");
});
