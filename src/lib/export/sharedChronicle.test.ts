import { expect, it } from "vitest";
import { buildChronicleMarkdown } from "./chronicle";
import { sharedChronicle, type SharedRows } from "./sharedChronicle";

const campaign = { id: "mesa", name: "Véu", inviteCode: "privado", memberIds: ["privado"] };
const hidden = { id: "privado", isVisible: false, isPublished: false, visibilityState: "hidden" };
const pin = { id: "p", mapId: "main", isVisible: true, isSecret: false, visibilityMode: "always_visible",
  lat: 10, lng: 20, label: "Praça", createdBy: "privado" };
const rows: SharedRows = {
  characters: [{ id: "privado", name: "privado", isPrivate: true }, { id: "c", name: "Helena", systemData: { info: "privado" }, personalNotes: "privado" }],
  npcs: [hidden, { id: "n", name: "Eva", visibilityState: "revealed", notes: "privado" }],
  factions: [hidden], locations: [hidden], documents: [hidden], timelineEvents: [hidden],
  sessions: [hidden, { id: "s", sessionNumber: 1, title: "Partida", isPublished: true,
    activeQuests: [{ text: "Investigar", completed: false, extra: "privado" }] }],
  mapPins: [pin, { ...pin, isSecret: true, label: "privado" },
    { ...pin, visibilityMode: "fog_dependent", label: "privado" }],
  familyTrees: [hidden, { id: "t", mode: "family", isVisible: true, name: "Família",
    members: [{ id: "m", name: "Lia", parentMemberId: null, parentUnionId: "privado", notes: "privado" }],
    unions: [{ id: "privado", partnerIds: ["m"], status: "secret" }] }],
  homebrewItems: [{ id: "privado", isVisibleToPlayers: false }],
};

it("limita JSON e Markdown compartilhados aos campos destinados à mesa", () => {
  const json = sharedChronicle(campaign, rows);
  for (const result of [JSON.stringify(json), buildChronicleMarkdown(json)]) {
    expect(result).not.toContain("privado");
    for (const label of ["Helena", "Eva", "Investigar", "Praça", "Lia"]) expect(result).toContain(label);
  }
});
it("respeita cartografia dos jogadores e descarta visibilidade ausente", () => {
  const json = sharedChronicle({ ...campaign, playerCartographyMode: true }, {
    ...rows, mapPins: [pin, { ...pin, mapId: "player_map", label: "Acampamento" }],
    documents: [{ id: "d", title: "privado" }],
  });
  expect(json.mapPins.map(item => item.label)).toEqual(["Acampamento"]);
  expect(json.documents).toEqual([]);
});
