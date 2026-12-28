import { expect, it } from "vitest";
import type { CharacterData } from "@/lib/v5/types";
import { ordemAgent } from "./ordemAgent";

function agent(systemData: Record<string, unknown>) {
  return { name: "Ana", systemData } as CharacterData;
}

it("usa nível, identidade, recursos e alertas da Vigília sem preencher zeros com valores clássicos", () => {
  const data = agent({ ordemEdition: "vigilia", classe: "Especialista", nex: 65, ordemDossiers: {
    vigilia: { pdLimit: 9, meters: { profile: { role: "Investigadora", origin: "Arquivo" }, level: 3, pv: 0, pvMax: 18, pd: 0 } },
  } });
  const result = ordemAgent(data);
  expect(result.identity).toBe("Investigadora · Nível 3");
  expect(result.origin).toBe("Arquivo");
  expect(result.summary).toBe("PV 0/18 · PD 0/9");
  expect(result.rows.map(row => row.status)).toEqual(["Verificar lesão", "Verificar origem do dano emocional"]);
  expect(ordemAgent(data)).toBe(result);
});

it("mantém a ficha antiga e alterna para Legado sem trocar o recurso desligado", () => {
  const original = agent({ nex: 0, pvCurrent: 0, peCurrent: 0, optionalRules: { determinationPoints: false } });
  const next = agent({ ordemEdition: "legado", ordemDossiers: { legado: {
    meters: { nex: 45, pv: 3, pvMax: 15, san: 7, sanMax: 20, pe: 0, determination: false }, peLimit: 10,
  } } });
  expect(ordemAgent(original).progress).toBe("NEX 0%");
  expect(ordemAgent(next).summary).toBe("PV 3/15 · SAN 7/20 · PE 0/10");
  expect(ordemAgent(next).progress).toBe("NEX 45%");
  expect(ordemAgent(original).rows[0].value).toBe(0);
});
