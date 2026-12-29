import { expect, it } from "vitest";
import { createDefaultGroupSheet } from "@/lib/systems/groupSheet";
import { editableFields, mergeGroupPatch } from "./groupAutosave";
it("envia somente campos alterados sem publicar permissões ou reservas", () => {
  const before = createDefaultGroupSheet("c", "assimilacao");
  const next = {
    ...before,
    notes: "Luz",
    allowPlayerEdit: !before.allowPlayerEdit,
    memberIds: ["x"],
    assimilacao: { ...before.assimilacao, creationPointsTotal: 33 },
  };
  expect(editableFields(before, next, "assimilacao", false)).toEqual({ notes: "Luz" });
  expect(editableFields(before, next, "assimilacao", true)).toEqual({ notes: "Luz", memberIds: ["x"] });
});
it("mantém a primeira versão para conferir conflitos de favores", () => {
  const a = { fields: { "vampire.boons": [1] }, before: [] };
  const b = { fields: { "vampire.boons": [2], notes: "Texto" }, before: [] };
  const merged = mergeGroupPatch(a, b);
  expect(merged.before).toBe(a.before);
  expect(merged.fields).toEqual(b.fields);
});
it("persiste creditTier, operations e facilities da Base da Ordo em team", () => {
  const before = createDefaultGroupSheet("c-ordem", "ordem_paranormal");
  const next = {
    ...before,
    team: {
      ...before.team,
      creditTier: "Alto (Cat. III)",
      facilities: ["Arquivo Central"],
      operations: [{ id: "op1", title: "Caso Neblina", status: "ativa" as const, notes: "" }],
    },
  };
  expect(editableFields(before, next, "ordem_paranormal", false)).toEqual({
    "team.creditTier": "Alto (Cat. III)",
    "team.facilities": ["Arquivo Central"],
    "team.operations": [{ id: "op1", title: "Caso Neblina", status: "ativa", notes: "" }],
  });
});

it("persiste assentos de Tarô, artefatos selados e atas de Beyonders em team", () => {
  const before = createDefaultGroupSheet("c-bey", "beyonders");
  const next = {
    ...before,
    team: {
      ...before.team,
      headquarters: "Palácio Acima da Névoa Cinzenta",
      tarotSeats: [
        {
          id: "s1",
          codename: "O Louco",
          arcanaId: "fool",
          pathway: "Tolo",
          sequence: "9",
          notes: "Anfitrião",
        },
      ],
      sealedArtifacts: [
        { id: "a1", name: "Dado da Probabilidade", grade: "1" as const, downside: "Azar em sequência", status: "selado" as const },
      ],
      meetingLogs: [{ id: "m1", date: "1349-10-04", summary: "Troca de fórmulas da Seq. 8" }],
    },
  };
  expect(editableFields(before, next, "beyonders", false)).toEqual({
    "team.headquarters": "Palácio Acima da Névoa Cinzenta",
    "team.tarotSeats": next.team.tarotSeats,
    "team.sealedArtifacts": next.team.sealedArtifacts,
    "team.meetingLogs": next.team.meetingLogs,
  });
});

it("persiste portais, encantamentos locais e dados do Santuário de Etmos em team", () => {
  const before = createDefaultGroupSheet("c-etmos", "etmos");
  const next = {
    ...before,
    team: {
      ...before.team,
      sanctuaryRank: "Santuário da Mata",
      sanctuaryWorld: "Fantástico",
      portals: [{ id: "p1", name: "Porta do Beco", destination: "Várzea", condition: "Chave de barro" }],
      localCharms: [{ id: "c1", name: "Fogueira Muda", effect: "Esconde rastros à noite", active: true }],
    },
  };
  expect(editableFields(before, next, "etmos", false)).toEqual({
    "team.sanctuaryRank": "Santuário da Mata",
    "team.sanctuaryWorld": "Fantástico",
    "team.portals": next.team.portals,
    "team.localCharms": next.team.localCharms,
  });
});
