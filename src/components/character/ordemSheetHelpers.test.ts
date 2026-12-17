import { describe, expect, it } from "vitest";
import { ORDEM_SKILL_ATTRIBUTE, ORDEM_SKILLS } from "@/lib/systems/ordem";
import {
  computeOrdemVitalStatus,
  filterOrdemSkills,
  getOrdemAffinityKey,
  resolveOrdemSkillFilter,
} from "./ordemSheetHelpers";

describe("ordemSheetHelpers", () => {
  it("normaliza os 5 elementos de afinidade e ignora Nenhum/vazio", () => {
    expect(getOrdemAffinityKey("Sangue")).toBe("sangue");
    expect(getOrdemAffinityKey("Morte")).toBe("morte");
    expect(getOrdemAffinityKey("Conhecimento")).toBe("conhecimento");
    expect(getOrdemAffinityKey("Energia")).toBe("energia");
    expect(getOrdemAffinityKey("Medo")).toBe("medo");
    expect(getOrdemAffinityKey("Nenhum")).toBeUndefined();
    expect(getOrdemAffinityKey("")).toBeUndefined();
    expect(getOrdemAffinityKey(undefined)).toBeUndefined();
  });

  it("calcula corretamente estados físicos e mentais em SAN+PE e em PD", () => {
    expect(
      computeOrdemVitalStatus({
        pvCurrent: 20,
        pvMax: 20,
        sanCurrent: 20,
        sanMax: 20,
        pdCurrent: 20,
        pdMax: 20,
        usePd: false,
      })
    ).toEqual({
      isBloodied: false,
      isDying: false,
      isMaddening: false,
      isDisturbed: false,
      mentalCritical: false,
    });

    expect(
      computeOrdemVitalStatus({
        pvCurrent: 10,
        pvMax: 20,
        sanCurrent: 10,
        sanMax: 20,
        pdCurrent: 0,
        pdMax: 20,
        usePd: false,
      })
    ).toEqual({
      isBloodied: true,
      isDying: false,
      isMaddening: false,
      isDisturbed: true,
      mentalCritical: false,
    });

    expect(
      computeOrdemVitalStatus({
        pvCurrent: 0,
        pvMax: 20,
        sanCurrent: 5,
        sanMax: 20,
        pdCurrent: 0,
        pdMax: 20,
        usePd: false,
      })
    ).toEqual({
      isBloodied: false,
      isDying: true,
      isMaddening: false,
      isDisturbed: true,
      mentalCritical: true,
    });

    expect(
      computeOrdemVitalStatus({
        pvCurrent: 12,
        pvMax: 20,
        sanCurrent: 20,
        sanMax: 20,
        pdCurrent: 0,
        pdMax: 16,
        usePd: true,
      })
    ).toEqual({
      isBloodied: false,
      isDying: false,
      isMaddening: true,
      isDisturbed: false,
      mentalCritical: true,
    });
  });

  it("resolve filtro automático de perícias conforme quantidade treinada", () => {
    expect(resolveOrdemSkillFilter("auto", 5)).toBe("trained");
    expect(resolveOrdemSkillFilter("auto", 0)).toBe("all");
    expect(resolveOrdemSkillFilter("all", 5)).toBe("all");
    expect(resolveOrdemSkillFilter("trained", 0)).toBe("trained");
  });

  it("filtra perícias combinando modo treinadas, atributo e busca textual", () => {
    const skills = {
      Pontaria: 5,
      Ocultismo: 10,
      Investigação: 5,
    };

    expect(
      filterOrdemSkills(ORDEM_SKILLS, skills, ORDEM_SKILL_ATTRIBUTE, {
        mode: "trained",
        attr: "all",
        query: "",
      })
    ).toEqual(["Investigação", "Ocultismo", "Pontaria"]);

    expect(
      filterOrdemSkills(ORDEM_SKILLS, skills, ORDEM_SKILL_ATTRIBUTE, {
        mode: "trained",
        attr: "int",
        query: "ocul",
      })
    ).toEqual(["Ocultismo"]);

    expect(
      filterOrdemSkills(ORDEM_SKILLS, skills, ORDEM_SKILL_ATTRIBUTE, {
        mode: "all",
        attr: "agi",
        query: "pont",
      })
    ).toEqual(["Pontaria"]);
  });
});
