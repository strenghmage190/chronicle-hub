import { describe, expect, it } from "vitest";
import { shieldResourcePatch, shieldStats } from "./beyondersShield";

describe("recursos do Escudo de Beyonders", () => {
  it("inicia reservas ausentes cheias e preserva reservas esgotadas", () => {
    const character = { humanity: 9, divinity: 1, willPoints: 0 };
    expect(shieldStats({ character }).values).toMatchObject({ willpower: 9, whisperPoints: 1 });
    expect(shieldStats({ character: { ...character, willpower: 0, whisperPoints: 0 } }).values)
      .toMatchObject({ willpower: 0, whisperPoints: 0 });
  });
  it("preserva PA legados e inclui pontos já gastos na digestão", () => {
    const agent = { character: { pa: 4, paTotalGasto: 116, sequence: 9 } };
    expect(shieldStats(agent)).toMatchObject({ unit: "PA", digestion: 120, target: 120 });
    expect(shieldResourcePatch(agent, "points", 3)).toEqual({ "agent.character.paDisponivel": 7 });
  });
  it("concede PH na trilha de Bênção sem misturar os saldos", () => {
    const agent = {
      character: {
        pathways: { primary: ["CAMINHO DO PATRIARCA"] },
        paDisponivel: 99,
        boonPaSpent: 3,
        boonPaAvailable: 4,
        boonSequence: 8,
      },
    };
    expect(shieldStats(agent)).toMatchObject({ unit: "PH", digestion: 7, target: 150 });
    expect(shieldResourcePatch(agent, "points", 2)).toEqual({ "agent.character.boonPaAvailable": 6 });
  });
  it("mantém Humanidade, Divindade e reservas compatíveis", () => {
    const agent = { character: { humanity: 3, divinity: 7, willpower: 3, whisperPoints: 7 } };
    expect(shieldResourcePatch(agent, "divinity", 2)).toEqual({
      "agent.character.divinity": 9,
      "agent.character.humanity": 1,
      "agent.character.willpower": 1,
      "agent.character.whisperPoints": 7,
    });
  });
  it("inicia o relógio ao esgotar a Vitalidade", () => {
    const agent = { character: { vitality: 1, customMaxVitality: 10 }, attributes: { vigor: 4 } };
    expect(shieldResourcePatch(agent, "vitality", -5)).toMatchObject({
      "agent.character.vitality": 0,
      "agent.character.inAgonia": true,
      "agent.character.deathClockTicks": 4,
    });
  });
});
