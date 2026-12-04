import { beforeEach, describe, expect, it, vi } from "vitest";
import { createBeyondersAgent } from "../../../packages/beyonders-sheet/model";
import { runSimulation } from "../../../packages/beyonders-sheet/balance";
import { createPlayerStateFromReal } from "../../../packages/beyonders-sheet/balance/stressTest/profiles";
import { getStressTestAbilitiesAllSeqs } from "../../../packages/beyonders-sheet/balance/pathwayAbilityBridge";
import {
  loadCampaignBeyondersAgents,
  toStressTestPlayerPayload,
} from "../firebase/beyondersParty";
import { createEmptyBeyondersEnemy } from "./beyondersEnemy";
import type { CharacterData } from "../v5/types";

const { getDoc } = vi.hoisted(() => ({ getDoc: vi.fn() }));
vi.mock("firebase/firestore", () => ({
  doc: (_: unknown, ...path: string[]) => path.join("/"),
  getDoc,
}));
vi.mock("../firebase/config", () => ({ requireFirebaseDb: () => ({}) }));
const path = "CAMINHO DO IMPERADOR NEGRO";
const node = getStressTestAbilitiesAllSeqs(path, 8).find((a) => a.id)!;
function sheet() {
  const agent = createBeyondersAgent("Lia", "Mestre");
  return {
    ...agent,
    character: {
      ...(agent.character as object),
      name: "Lia",
      pathway: [path],
      pathways: { primary: path },
      sequence: 8,
      isMundane: false,
      customMaxVitality: 32,
      vitality: 18,
      customMaxSpirituality: 12,
      spirituality: 0,
      skillTreeUnlocked: [node.id],
    },
    attributes: {
      ...(agent.attributes as object),
      forca: 5,
      vigor: 4,
      raciocinio: 3,
    },
    habilidades: {
      gerais: [{ name: "Briga", points: 2 }],
      investigativas: [],
      sociais: [],
    },
    habilidadesBeyonder: [],
    inventory: [
      {
        category: "Arma",
        equippedInCombat: true,
        weaponData: {
          attribute: "Força",
          skill: "Briga",
          damageFormula: "3d6",
          bonusAttack: 1,
        },
      },
    ],
    protections: [{ isEquipped: true, armorBonus: 3 }],
    attacks: [{ damageFormula: "1d4" }],
  };
}
describe("Fichas de campanha no simulador", () => {
  beforeEach(() => {
    getDoc.mockReset();
  });
  it("preserva recursos atuais, equipamento e apenas os poderes adquiridos", () => {
    const payload = toStressTestPlayerPayload(
      { id: "lia", name: "Nome de diretório" },
      sheet(),
    );
    const state = createPlayerStateFromReal(payload, 0);
    expect(state).toMatchObject({
      label: "Lia",
      pathway: path,
      sequence: 8,
      hp: 18,
      maxHp: 32,
      pe: 0,
      absorptionPool: 7,
      attackPool: 8,
      damageFormula: "3d6",
    });
    expect(state.abilities.map((a) => a.name)).toEqual([node.name]);
    const r = runSimulation({
      creature: createEmptyBeyondersEnemy(),
      realPlayers: [payload],
      iterations: 10,
      playerCount: 1,
      playerSequence: 8,
    });
    expect(r.iterations).toBe(10);
    expect(r.diagnosis.groupSummary).toEqual([
      expect.objectContaining({ label: "Lia", pathway: path, avgPeSpent: 0 }),
    ]);
  });
  it("carrega somente Beyonders e mantém o grupo quando há fichas ausentes ou restritas", async () => {
    const roster = ["lia", "ausente", "restrita", "outro"].map(
      (id) =>
        ({
          id,
          name: id,
          system: id === "outro" ? "generic" : "beyonders",
        }) as CharacterData,
    );
    getDoc.mockImplementation(async (ref: string) => {
      if (ref.includes("/restrita/"))
        throw Object.assign(new Error(), { code: "permission-denied" });
      return { exists: () => !ref.includes("/ausente/"), get: () => sheet() };
    });
    const party = await loadCampaignBeyondersAgents("mesa", roster);
    expect(getDoc).toHaveBeenCalledTimes(3);
    expect(getDoc).toHaveBeenCalledWith(
      "campaigns/mesa/characters/lia/beyonders/sheet",
    );
    expect(party.agents.map((p) => p.id)).toEqual(["lia"]);
    expect(party.skippedCount).toBe(2);
  });
});
