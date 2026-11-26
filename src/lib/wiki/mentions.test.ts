import { describe, expect, it } from "vitest";
import {
  extractMentionedTargets,
  parseMentionSegments,
  type WikiMentionTarget,
} from "./mentions";

const TARGETS: WikiMentionTarget[] = [
  {
    id: "npc-1",
    type: "npc",
    name: "Marcus",
    href: "/c/test/npcs?selected=npc-1",
  },
  {
    id: "npc-2",
    type: "npc",
    name: "Marcus Vane",
    href: "/c/test/npcs?selected=npc-2",
  },
  {
    id: "fac-1",
    type: "faction",
    name: "Ordo Realitas",
    href: "/c/test/factions?selected=fac-1",
  },
  {
    id: "loc-1",
    type: "location",
    name: "Base Tenebris",
    href: "/c/test/locations?selected=loc-1",
  },
];

describe("Wiki @mentions Parser", () => {
  it("matches longest entity name first and respects punctuation boundaries", () => {
    const segments = parseMentionSegments(
      "O agente encontrou @Marcus Vane na @Base Tenebris, junto da @Ordo Realitas.",
      TARGETS
    );

    const mentions = segments.filter((s) => s.kind === "mention");
    expect(mentions.map((m) => m.target.id)).toEqual(["npc-2", "loc-1", "fac-1"]);
  });

  it("extracts deduplicated backlink targets case-insensitively", () => {
    const found = extractMentionedTargets(
      "@marcus falou com @MARCUS antes de ir até @base tenebris!",
      TARGETS
    );
    expect(found.map((t) => `${t.type}:${t.id}`)).toEqual([
      "npc:npc-1",
      "location:loc-1",
    ]);
  });

  it("leaves unrecognized @tokens as plain text", () => {
    const segments = parseMentionSegments("Contato @Desconhecido sem link.", TARGETS);
    expect(segments).toEqual([
      { kind: "text", value: "Contato @Desconhecido sem link." },
    ]);
  });
});
