import { describe, expect, it } from "vitest";
import { cleanSheetValue, decodeAgent, initialBeyondersSheet } from "./beyonders";

describe("fichas Beyonders", () => {
  it("cria um humano mundano com a vitalidade inicial do wizard", () => {
    const { agent } = initialBeyondersSheet("Helena", "Luna");
    expect(agent).toMatchObject({
      character: { name: "Helena", player: "Luna", isMundane: true, vitality: 6, maxVitality: 6, sanity: 10 },
      attributes: { vigor: 1, espiritualidade: 0 },
    });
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
