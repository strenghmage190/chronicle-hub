import { describe, expect, it } from "vitest";
import { buildChronicleMarkdown, type CampaignExportPayload } from "./chronicle";

describe("Chronicle Markdown Backup Exporter", () => {
  it("formats campaign metadata, sessions, quests, and map pins", () => {
    const payload: CampaignExportPayload = {
      exportedAt: "2026-11-26T22:00:00.000Z",
      campaign: {
        id: "camp-1",
        name: "São Paulo by Night",
        description: "Crônica de intriga na Bela Vista.",
        inviteCode: "AB12CD",
        storytellerId: "uid-1",
        memberIds: ["uid-1", "uid-2"],
        chronicleTenets: ["Nunca trair o Elísio"],
        system: "vtm_v5",
        theme: "crimson-gothic",
        createdAt: null,
      },
      characters: [
        {
          id: "char-1",
          campaignId: "camp-1",
          userId: "uid-2",
          playerName: "Ana",
          avatarUrl: null,
          name: "Helena",
          clan: "Toreador",
          concept: "Curadora de Arte",
          generation: 12,
          sire: "",
          predatorType: "Sereia",
          ambition: "",
          desire: "",
          personalNotes: "",
          attributes: {
            strength: 2,
            dexterity: 3,
            stamina: 2,
            charisma: 4,
            manipulation: 3,
            composure: 3,
            intelligence: 3,
            wits: 2,
            resolve: 2,
          },
          skills: {
            athletics: 1,
            brawl: 0,
            craft: 2,
            drive: 1,
            firearms: 0,
            melee: 0,
            larceny: 0,
            stealth: 2,
            survival: 0,
            animal_ken: 0,
            etiquette: 3,
            insight: 2,
            intimidation: 0,
            leadership: 1,
            performance: 3,
            persuasion: 2,
            streetwise: 1,
            subterfuge: 2,
            academics: 2,
            awareness: 2,
            finance: 1,
            investigation: 1,
            medicine: 0,
            occult: 1,
            politics: 2,
            science: 0,
            technology: 1,
          },
          specialties: [],
          healthMax: 5,
          healthSuperficial: 0,
          healthAggravated: 0,
          willpowerMax: 5,
          willpowerSuperficial: 0,
          willpowerAggravated: 0,
          hunger: 1,
          humanity: 7,
          stains: 0,
          bloodPotency: 1,
          xpCurrent: 0,
          xpTotal: 0,
          disciplines: [],
          advantages: [],
          inventory: [],
          touchstones: [],
          updatedAt: null,
        },
      ],
      npcs: [],
      factions: [],
      locations: [],
      sessions: [
        {
          id: "sess-1",
          campaignId: "camp-1",
          sessionNumber: 1,
          title: "Sangue no MASP",
          inGameDate: "Noite 12",
          realDate: "2026-11-20",
          summary: "> Vocês encontram o bilhete lacrado.",
          activeQuests: [
            { id: "q1", text: "Identificar o remetente", completed: false },
            { id: "q2", text: "Escapar da Vigília", completed: true },
          ],
          isPublished: true,
          createdAt: null,
        },
      ],
      timelineEvents: [],
      documents: [],
      mapPins: [
        {
          id: "pin-1",
          campaignId: "camp-1",
          label: "MASP — Elísio",
          category: "elysium",
          subtitle: "Território neutro",
          description: "",
          color: "#a855f7",
          locationId: null,
          factionId: null,
          npcId: null,
          lat: -23.5614,
          lng: -46.6559,
          isVisible: true,
          createdAt: null,
        },
      ],
      mapZones: [],
    };

    const md = buildChronicleMarkdown(payload);
    expect(md).toContain("# São Paulo by Night");
    expect(md).toContain("**Helena** (Toreador · Jogador: Ana)");
    expect(md).toContain("### Sessão #1: Sangue no MASP");
    expect(md).toContain("- [ ] Identificar o remetente");
    expect(md).toContain("- [x] Escapar da Vigília");
    expect(md).toContain("**MASP — Elísio** (elysium) — Território neutro");
  });

  it("formats family trees, unions, and generations in Markdown", () => {
    const payload: CampaignExportPayload = {
      exportedAt: "2026-12-01T12:00:00.000Z",
      campaign: {
        id: "camp-1",
        name: "Crônica Teste",
        description: "",
        inviteCode: "TEST12",
        storytellerId: "uid-1",
        memberIds: ["uid-1"],
        chronicleTenets: [],
        createdAt: null,
      },
      characters: [],
      npcs: [],
      factions: [],
      locations: [],
      sessions: [],
      timelineEvents: [],
      documents: [],
      mapPins: [],
      mapZones: [],
      familyTrees: [
        {
          id: "tree-1",
          campaignId: "camp-1",
          name: "Linhagem Ventrue",
          description: "Descendência do Príncipe",
          mode: "bloodline",
          scope: "campaign",
          ownerCharacterId: null,
          createdBy: "uid-1",
          isVisible: true,
          members: [
            {
              id: "m1",
              linkedType: "npc",
              linkedId: "npc-1",
              name: "Príncipe Otávio",
              roleLabel: "Senhor",
              avatarUrl: null,
              status: "alive",
              generation: 7,
              notes: "",
              parentMemberId: null,
              parentUnionId: null,
            },
            {
              id: "m2",
              linkedType: "custom",
              linkedId: null,
              name: "Clarice",
              roleLabel: "Cria",
              avatarUrl: null,
              status: "torpor",
              generation: 8,
              relationTag: "Primogênita",
              notes: "",
              parentMemberId: "m1",
              parentUnionId: null,
            },
          ],
          unions: [],
        },
      ],
    };

    const md = buildChronicleMarkdown(payload);
    expect(md).toContain("## Árvores de Família & Linhagens");
    expect(md).toContain("### Linhagem Ventrue (Linhagem)");
    expect(md).toContain("**Príncipe Otávio** (Senhor) · 7ª Ger. — alive");
    expect(md).toContain("  - **Clarice** (Cria) · 8ª Ger. [Primogênita] — torpor");
  });
});
