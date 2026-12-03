import { describe, expect, it } from "vitest";
import { habitats } from "../../../packages/beyonders-sheet/data/bestiary";
import {
  createEmptyBeyondersEnemy,
  sanitizeBeyondersEnemy,
  beyondersEnemyToNpcStatblock,
  npcStatblockToBeyondersEnemy,
  bestiaryCreatureToBeyondersEnemy,
} from "./beyondersEnemy";

describe("Criaturas de Beyonders", () => {
  it("normaliza valores ausentes, não finitos e fora dos limites", () => {
    const e = sanitizeBeyondersEnemy({
      name: undefined,
      healthPoints: -3,
      defense: Infinity,
      absorption: 0,
      initiative: 3.8,
      movement: 100000,
      attributes: { vigor: 0 },
      attacks: [{ name: "Garra", notes: undefined }],
      abilities: null,
    });
    expect(e).toEqual(JSON.parse(JSON.stringify(e)));
    expect(e).toMatchObject({
      healthPoints: 0,
      defense: 3,
      absorption: 0,
      initiative: 3,
      movement: 999,
      attributes: { vigor: 0 },
      abilities: [],
    });
    expect(createEmptyBeyondersEnemy().attacks).toEqual([]);
  });
  it("preserva os campos compartilhados pela ficha rica e pelo bloco da Wiki", () => {
    const e = sanitizeBeyondersEnemy({
      name: "Vigia",
      threatLevel: "Alta",
      healthPoints: 53,
      defense: 7,
      absorption: 4,
      recommendedSequence: "Sequência 6",
      attributes: { forca: 8 },
      notes: "Protege a ponte.",
      weaknesses: ["Luz"],
      vulnerabilities: ["Fogo"],
      abilities: [
        {
          name: "Eco",
          actionType: "Reação",
          description: "Desorienta",
          effects: "Lento",
        },
      ],
      attacks: [
        { name: "Golpe", dicePool: 8, damage: "2d6", notes: "Alcance curto" },
      ],
    });
    const block = beyondersEnemyToNpcStatblock(e);
    expect(block).toMatchObject({
      system: "beyonders",
      hpCurrent: 53,
      hpMax: 53,
      tier: "elite",
      sequence: 6,
    });
    expect(npcStatblockToBeyondersEnemy(e.name, block)).toMatchObject({
      name: e.name,
      healthPoints: 53,
      defense: 7,
      absorption: 4,
      attributes: e.attributes,
      threatLevel: e.threatLevel,
      recommendedSequence: e.recommendedSequence,
      weaknesses: e.weaknesses,
      vulnerabilities: e.vulnerabilities,
      notes: e.notes,
      attacks: e.attacks,
      abilities: e.abilities,
    });
  });
  it.each(Object.entries(habitats))(
    "converte todas as entradas de %s",
    (_, catalog) => {
      expect(catalog.length).toBeGreaterThan(0);
      for (const item of catalog) {
        const e = bestiaryCreatureToBeyondersEnemy(item);
        expect(e.name).toBe(item.name);
        expect(e.healthPoints).toBe(item.attributes?.vitality ?? 20);
        expect(e.attacks.length + e.abilities.length).toBe(
          item.abilities?.length ?? 0,
        );
      }
    },
  );
  it("separa a mordida dos poderes da aranha terrestre", () => {
    const e = bestiaryCreatureToBeyondersEnemy(habitats.Terrestre[0]);
    expect(e.attacks).toEqual([
      expect.objectContaining({
        name: "Mordida Paralisante",
        dicePool: 8,
        damage: "1d8 + Veneno",
      }),
    ]);
    expect(e.abilities.map((a) => a.actionType)).toEqual(["Passivo", "Reação"]);
  });
});
