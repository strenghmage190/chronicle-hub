import { describe, expect, it } from "vitest";
import type { CharacterData, DiceLogEntry } from "@/lib/v5/types";
import { historyFilter, rollIdentity } from "./rollHistory";

const roll: DiceLogEntry = {
  id: "roll", campaignId: "a", rollerUid: "1", rollerName: "Lucas", system: "vtm_v5",
  rollType: "v5_pool", label: "Raciocínio + Investigação", summary: "4 sucessos",
  details: { characterId: "pc", characterName: "Íris", difficulty: 3, successes: 4 },
  outcome: "messy_critical",
};
const pc = { id: "pc", campaignId: "a", name: "Lídia", avatarUrl: "/iris.webp" } as CharacterData;

describe("histórico de rolagens", () => {
  it("combina termos sem acento, autoria, nome salvo e nome atual", () => {
    expect(historyFilter(" iris INVESTIGACAO lidia lu ", "", [pc])(roll)).toBe(true);
    expect(historyFilter("iris furtividade", "", [pc])(roll)).toBe(false);
    expect(historyFilter("joao", "", [pc], { "1": "João" })(roll)).toBe(true);
  });
  it("usa retrato apenas com a ficha vinculada na campanha certa", () => {
    expect(rollIdentity(roll, [pc])).toMatchObject({ actor: "Íris", portrait: "/iris.webp" });
    expect(rollIdentity(roll, [{ ...pc, campaignId: "b" }]).portrait).toBeUndefined();
    expect(rollIdentity({ ...roll, details: {} }, [pc])).toMatchObject({ actor: "Lucas", portrait: undefined });
  });
  it("respeita o desfecho do V5 e preserva dificuldade zero", () => {
    expect(historyFilter("", "Críticos")(roll)).toBe(true);
    expect(historyFilter("", "Sucessos")(roll)).toBe(true);
    expect(historyFilter("", "Críticos")({ ...roll, details: { ...roll.details, difficulty: 0 } })).toBe(false);
  });
  it.each(["botch", "bestial_failure", "fumble", "failure"])("inclui %s nas falhas", outcome => {
    expect(historyFilter("", "Falhas")({ ...roll, outcome })).toBe(true);
  });
  it("não classifica resultados livres como falha", () => {
    expect(historyFilter("", "Falhas")({ ...roll, outcome: "normal", system: "generic" })).toBe(false);
  });
});
