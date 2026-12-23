import { describe, expect, it } from "vitest";
import type { CharacterData, DiceLogEntry } from "@/lib/v5/types";
import { historyFilter, linkedRollCharacter, rollIdentity } from "./rollHistory";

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

describe("atalhos de rolagem do Mestre", () => {
  it("liga pelo ID da ficha, mesmo quando o Mestre rola pelo jogador", () => {
    const other = { ...pc, id: "outro" };
    expect(linkedRollCharacter({ ...roll, rollerUid: "mestre" }, [other, pc])).toBe(pc);
    expect(linkedRollCharacter({ ...roll, isSecret: true }, [pc])).toBe(pc);
  });

  it("ignora nomes iguais, NPCs e referências de outro sistema ou campanha", () => {
    expect(linkedRollCharacter({ ...roll, details: { characterName: pc.name } }, [pc])).toBeUndefined();
    expect(linkedRollCharacter({ ...roll, details: { ...roll.details, npcId: "npc" } }, [pc])).toBeUndefined();
    expect(linkedRollCharacter({ ...roll, details: { ...roll.details, npcRoll: true } }, [pc])).toBeUndefined();
    expect(linkedRollCharacter(roll, [{ ...pc, campaignId: "outra" }])).toBeUndefined();
    expect(linkedRollCharacter(roll, [{ ...pc, system: "generic" }])).toBeUndefined();
    expect(linkedRollCharacter(roll, [])).toBeUndefined();
  });
});

describe("identidade usada pelo retrato e pelos atalhos", () => {
  it("não usa o retrato ou o nome atual da ficha em testes de NPC", () => {
    const npc = { ...roll, details: { ...roll.details, npcRoll: true } };
    expect(rollIdentity(npc, [pc]).portrait).toBeUndefined();
    expect(historyFilter("lidia", "", [pc])(npc)).toBe(false);
  });

  it("ignora ficha de outra edição também na busca e no retrato", () => {
    const v20: CharacterData = { ...pc, system: "vtm_v20" };
    expect(rollIdentity(roll, [v20]).portrait).toBeUndefined();
    expect(historyFilter("lidia", "", [v20])(roll)).toBe(false);
  });
});
