import { describe, expect, it } from "vitest";
import type { OrdemRitual } from "./ordem";
import { calcOrdemRitualDt } from "./ordem";
import { formatOrdemExecution, parseOrdemRitual, rollOrdemDiceFormula } from "./ordemRitualParser";

describe("ordemRitualParser", () => {
  it("normaliza execução e calcula DT do ritual", () => {
    expect(formatOrdemExecution("padrao")).toBe("Padrão");
    expect(formatOrdemExecution("completa")).toBe("Completa");
    expect(formatOrdemExecution("movimento")).toBe("Movimento");
    expect(formatOrdemExecution("reacao")).toBe("Reação");
    expect(formatOrdemExecution("Livre")).toBe("Livre");

    expect(calcOrdemRitualDt(0, 2)).toBe(13);
    expect(calcOrdemRitualDt(5, 2)).toBe(13);
    expect(calcOrdemRitualDt(50, 3)).toBe(23);
    expect(calcOrdemRitualDt(99, 4)).toBe(34);
    expect(calcOrdemRitualDt(0, 2, "Sobrevivente", 3)).toBe(13);
  });

  it("calcula o custo padrão e o adicional de um ritual antigo sem costPe", () => {
    const legacyRitual = {
      id: "eletrocussao",
      name: "Eletrocussão",
      element: "Energia",
      circle: 1,
      execution: "padrao",
      range: "Curto",
      description: "Um raio atinge o alvo.\n\nDiscente (+2 PE): aumenta o dano.",
    } as OrdemRitual;

    expect(parseOrdemRitual(legacyRitual).versions.map((version) => version.costPe)).toEqual([1, 3]);
    expect(parseOrdemRitual({ ...legacyRitual, costPe: 0 }).versions[0].costPe).toBe(0);
  });

  it("limpa prefixo sujo em Decadência e extrai mudanças por versão", () => {
    const decadencia: OrdemRitual = {
      id: "decadencia",
      name: "Decadência",
      element: "Morte",
      circle: 1,
      costPe: 1,
      execution: "padrao",
      range: "Toque",
      duration: "Instantânea",
      description:
        'à metade Espirais de trevas envolvem sua mão e definham o alvo, que sofre 2d8+2 pontos de dano de Morte.\n\nDiscente (+2 PE): muda a resistência para “nenhuma” e o dano para 3d8+3. Como parte da execução do ritual, você transfere as espirais para uma arma e faz um ataque corpo a corpo contra o alvo com esta arma. Se acertar, causa o dano da arma e do ritual, somados.\n\nVerdadeiro (+5 PE): muda o alcance para “pessoal” o alvo para “área: explosão com 6m de raio” e o dano para 8d8+8. As espirais afetam todos os seres na área. Requer 3º círculo.',
    };

    const parsed = parseOrdemRitual(decadencia);
    expect(parsed.cleanBase.startsWith("Espirais de trevas")).toBe(true);
    expect(parsed.cleanBase).not.toContain("Discente");
    expect(parsed.versions).toHaveLength(3);

    const [normal, discente, verdadeira] = parsed.versions;
    expect(normal.costPe).toBe(1);
    expect(normal.execution).toBe("Padrão");
    expect(normal.resistance).toBe("à metade");
    expect(normal.damage).toEqual({ formula: "2d8+2", kind: "dano", label: "Morte" });

    expect(discente.costPe).toBe(3);
    expect(discente.resistance).toBe("nenhuma");
    expect(discente.changedFields).toContain("resistance");
    expect(discente.changedFields).toContain("damage");
    expect(discente.damage).toEqual({ formula: "3d8+3", kind: "dano", label: "Morte" });
    expect(discente.changeText).not.toMatch(/^Discente/i);

    expect(verdadeira.costPe).toBe(6);
    expect(verdadeira.range).toBe("pessoal");
    expect(verdadeira.target).toBe("área: explosão com 6m de raio");
    expect(verdadeira.requirement).toBe("Requer 3º círculo");
    expect(verdadeira.damage).toEqual({ formula: "8d8+8", kind: "dano", label: "Morte" });
  });

  it("identifica cura em Cicatrização", () => {
    const cicatrizacao: OrdemRitual = {
      id: "cicatrizacao",
      name: "Cicatrização",
      element: "Morte",
      circle: 1,
      costPe: 1,
      execution: "Padrão",
      range: "Toque",
      duration: "Instantânea",
      description:
        'Você acelera o tempo ao redor das feridas do alvo, que cicatrizam instantaneamente. O alvo recupera 3d8+3 PV, mas envelhece 1 ano automaticamente.\n\nDiscente (+2 PE): aumenta a cura para 5d8+5 PV. Requer 2º círculo.\n\nVerdadeiro (+9 PE): muda o alcance para “curto”, o alvo para “seres escolhidos” e aumenta a cura para 7d8+7 PV. Requer 4º círculo e afinidade com Morte.',
    };

    const parsed = parseOrdemRitual(cicatrizacao);
    expect(parsed.versions[0].damage).toEqual({ formula: "3d8+3", kind: "cura", label: "Cura (PV)" });
    expect(parsed.versions[1].damage).toEqual({ formula: "5d8+5", kind: "cura", label: "Cura (PV)" });
    expect(parsed.versions[2].damage).toEqual({ formula: "7d8+7", kind: "cura", label: "Cura (PV)" });
    expect(parsed.versions[2].range).toBe("curto");
    expect(parsed.versions[2].target).toBe("seres escolhidos");
    expect(parsed.versions[2].requirement).toBe("Requer 4º círculo e afinidade com Morte");
  });

  it("limpa prefixo 'Alvos: 1 ser' e número de página em Descarnar", () => {
    const descarnar: OrdemRitual = {
      id: "descarnar",
      name: "Descarnar",
      element: "Sangue",
      circle: 2,
      costPe: 3,
      execution: "Padrão",
      range: "Toque",
      description:
        "Alvos: 1 ser Este ritual cruel faz com que lacerações se manifestem na pele e órgãos do alvo, que sofre 6d8 pontos de dano (metade corte, metade Sangue) e fica com uma hemorragia severa.\n\nDiscente (+3 PE): muda o dano direto para 10d8 e o dano da hemorragia para 4d8. Requer 3º círculo. 130",
    };

    const parsed = parseOrdemRitual(descarnar);
    expect(parsed.cleanBase.startsWith("Este ritual cruel")).toBe(true);
    expect(parsed.versions[0].target).toBe("1 ser");
    expect(parsed.versions[0].damage).toEqual({ formula: "6d8", kind: "dano", label: "Sangue" });
    expect(parsed.versions[1].costPe).toBe(6);
    expect(parsed.versions[1].damage?.formula).toBe("10d8");
    expect(parsed.versions[1].changeText).not.toContain("130");
  });

  it("identifica bônus de dano em Amaldiçoar Arma e ausência de dados em Cinerária", () => {
    const amaldicoar: OrdemRitual = {
      id: "amaldicoar",
      name: "Amaldiçoar Arma",
      element: "Sangue",
      circle: 1,
      costPe: 1,
      execution: "Padrão",
      range: "Toque",
      description:
        "Você imbui a arma ou munições com o elemento, fazendo com que causem +1d6 de dano do tipo do elemento.\n\nDiscente (+2 PE): muda o bônus de dano para +2d6. Requer 2º círculo.\n\nVerdadeiro (+5 PE): muda o bônus de dano para +4d6. Requer 3º círculo e afinidade.",
    };
    const parsedA = parseOrdemRitual(amaldicoar);
    expect(parsedA.versions[0].damage).toEqual({ formula: "+1d6", kind: "bonus", label: "Bônus (Sangue)" });
    expect(parsedA.versions[1].damage).toEqual({ formula: "+2d6", kind: "bonus", label: "Bônus (Sangue)" });
    expect(parsedA.versions[2].damage).toEqual({ formula: "+4d6", kind: "bonus", label: "Bônus (Sangue)" });

    const cineraria: OrdemRitual = {
      id: "cineraria",
      name: "Cinerária",
      element: "Medo",
      circle: 1,
      costPe: 1,
      execution: "Padrão",
      range: "Curto",
      description:
        "Você manifesta uma névoa carregada de essência paranormal. Rituais conjurados dentro da névoa têm sua DT aumentada em +5.\n\nDiscente (+2 PE): além do normal, rituais conjurados dentro da névoa custam –2 PE.",
    };
    const parsedC = parseOrdemRitual(cineraria);
    expect(parsedC.versions[0].damage).toBeNull();
    expect(parsedC.versions[1].damage).toBeNull();
  });

  it("suporta custo 'X PE no total' e overrides manuais", () => {
    const bomba: OrdemRitual = {
      id: "bomba",
      name: "Bomba Sanguínea",
      element: "Sangue",
      circle: 1,
      costPe: 1,
      execution: "Padrão",
      range: "Médio",
      description:
        "Um orbe de sangue fervente explode em estilhaços.\n\nDiscente: 3 PE no total, rolagem 6d6+6.\n\nVerdadeiro: 6 PE no total, rolagem 9d6+9.",
      versions: {
        Discente: { damageFormula: "7d6+7", range: "Longo" },
      },
    };

    const parsed = parseOrdemRitual(bomba);
    expect(parsed.versions[1].costPe).toBe(3);
    expect(parsed.versions[1].range).toBe("Longo");
    expect(parsed.versions[1].damage?.formula).toBe("7d6+7");
    expect(parsed.versions[2].costPe).toBe(6);
    expect(parsed.versions[2].damage?.formula).toBe("9d6+9");
  });

  it("rola fórmulas simples e compostas deterministicamente", () => {
    const fixedRng = () => 0.5; // floor(0.5 * sides) + 1
    const r1 = rollOrdemDiceFormula("3d8+3", fixedRng);
    expect(r1.dice).toEqual([5, 5, 5]);
    expect(r1.modifier).toBe(3);
    expect(r1.total).toBe(18);

    const r2 = rollOrdemDiceFormula("2d6+1d4-1", fixedRng);
    expect(r2.dice).toEqual([4, 4, 3]);
    expect(r2.modifier).toBe(-1);
    expect(r2.total).toBe(10);
  });
});
