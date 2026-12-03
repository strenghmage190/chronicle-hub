import { describe, expect, it } from "vitest";
import { combatResources } from "../../../packages/beyonders-sheet/combat";
import { beyonderProfile, cleanSheetValue, decodeAgent, initialBeyondersSheet } from "./beyonders";

describe("fichas Beyonders", () => {
  it("cria um humano mundano com a vitalidade inicial do wizard", () => {
    const { agent } = initialBeyondersSheet("Helena", "Luna");
    expect(agent).toMatchObject({
      character: { name: "Helena", player: "Luna", isMundane: true, vitality: 6, maxVitality: 6, sanity: 10 },
      attributes: { vigor: 1, espiritualidade: 0 },
    });
  });

  it("publica somente o retrato e o caminho principal das fichas antigas", () => {
    expect(beyonderProfile({ character: { pathway: ["Porta", "Erro"], avatarUrl: "/retrato.webp", notes: "privado" } }))
      .toEqual({ pathway: "Porta", avatarUrl: "/retrato.webp" });
    expect(beyonderProfile({ character: { pathways: { primary: "Sol" }, pathway: "Lua" } }).pathway).toBe("Sol");
  });

  it("preserva o progresso importado, inclusive zero e dados ilimitados", () => {
    const source = { character: { name: "Agente", vitality: 0, assimilationDice: Infinity }, artifacts: [{ charges: 0 }] };
    const encoded = initialBeyondersSheet("Outro", "Outro", source).agent as typeof source;
    expect(decodeAgent(encoded)).toEqual(source);
    expect(cleanSheetValue({ value: undefined, charges: 0 })).toEqual({ charges: 0 });
  });

  it("reconhece caminhos antigos ao abrir e preserva os nomes de origem no arquivo", () => {
    const source = { character: { pathway: "MUNDANO", pathways: { primary: "AEON", secondary: ["NONE", "Lua"] } } };
    expect(decodeAgent(source)).toEqual({ character: { pathway: "", pathways: { primary: "CAMINHO DO ÉON ETERNO", secondary: ["", "Lua"] } } });
    expect(source.character.pathways.primary).toBe("AEON");
  });
});

it("usa os limites personalizados da ficha e preserva recursos zerados no escudo", () => {
  const stats = combatResources({ character: {
    pathway: "MUNDANO", vitality: 0, maxVitality: 8, customMaxVitality: 12,
    spirituality: 9, customMaxSpirituality: 5, sanity: 0, maxSanity: 10,
  } });
  expect(stats).toMatchObject({ primaryPathway: "", vitality: { current: 0, max: 12 },
    spirituality: { current: 5, max: 5 }, sanity: { current: 0, max: 10 } });
});
