import { describe, expect, it } from "vitest";
import {
  mentionToken,
  stabilizeMentions,
  mentionDraft,
  mentionHints,
  mentionExcerpt,
  mentionSearch,
  buildCampaignMentionTargets,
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
      TARGETS,
    );

    const mentions = segments.filter((s) => s.kind === "mention");
    expect(mentions.map((m) => m.target.id)).toEqual([
      "npc-2",
      "loc-1",
      "fac-1",
    ]);
  });

  it("extracts deduplicated backlink targets case-insensitively", () => {
    const found = extractMentionedTargets(
      "@marcus falou com @MARCUS antes de ir até @base tenebris!",
      TARGETS,
    );
    expect(found.map((t) => `${t.type}:${t.id}`)).toEqual([
      "npc:npc-1",
      "location:loc-1",
    ]);
  });

  it("leaves unrecognized @tokens as plain text", () => {
    const segments = parseMentionSegments(
      "Contato @Desconhecido sem link.",
      TARGETS,
    );
    expect(segments).toEqual([
      { kind: "text", value: "Contato @Desconhecido sem link." },
    ]);
  });
});

it("mantém o vínculo por ID quando o nome muda, inclusive com homônimos e edições ao redor", () => {
  const raw = mentionToken(TARGETS[0]);
  const renamed = { ...TARGETS[0], name: "Júlia" };
  const targets = [renamed, { ...renamed, id: "outro" }];
  const draft = mentionDraft(raw + " chegou.", targets);
  expect(draft.text).toBe("@Júlia chegou.");
  expect(draft.update("@Júlia saiu.")).toBe(raw + " saiu.");
  expect(draft.update("Hoje @Júlia chegou.")).toBe("Hoje " + raw + " chegou.");
  expect(draft.update("@Júlio chegou.")).toBe("@Júlio chegou.");
  expect(extractMentionedTargets(raw, targets)).toEqual([renamed]);
  expect(mentionDraft(raw, []).text).toBe("[indisponível]");
  expect(extractMentionedTargets(raw, [])).toEqual([]);
});

it("sugere nomes inteiros e apelidos públicos, ignora ambiguidades, e-mails e menções existentes", () => {
  const targets = [
    { ...TARGETS[0], aliases: ["Príncipe"] },
    ...TARGETS.slice(1),
  ];
  expect(mentionSearch(targets, "principe")).toEqual([targets[0]]);
  expect(extractMentionedTargets("@Príncipe", targets)).toEqual([targets[0]]);
  expect(
    mentionHints(
      "Marcus Vane e Príncipe. @Marcus, MarcusX, x@Marcus.com",
      targets,
    ).map((h) => h.label),
  ).toEqual(["Marcus Vane", "Príncipe"]);
  expect(
    mentionHints("Príncipe", [
      ...targets,
      { ...TARGETS[1], aliases: ["Príncipe"] },
    ]),
  ).toEqual([]);
});

it("recorta o contexto certo sem expor spoilers ou códigos", () => {
  const token = mentionToken(TARGETS[0]);
  expect(
    mentionExcerpt(
      ":::spoiler 3\nsegredo " + token + "\n:::\nChegou " + token + ".",
      TARGETS,
      TARGETS[0],
    ),
  ).toBe("Chegou @Marcus.");
  expect(
    mentionExcerpt(":::spoiler 3\nsegredo @Marcus\n:::", TARGETS, TARGETS[0]),
  ).toBeUndefined();
});

it("só usa tags com @ como apelidos e omite blocos reservados na prévia", () => {
  const [t] = buildCampaignMentionTargets(
    "c",
    [],
    [],
    [
      {
        id: "a",
        campaignId: "c",
        name: "Praça",
        imageUrl: null,
        district: "Centro",
        factionId: null,
        controllerNpcId: null,
        rules: "",
        isVisible: true,
        tags: ["@Largo", "outro"],
        description: "Fonte\n:::spoiler 5\nOculto\n:::",
      },
    ],
  );
  expect(t.aliases).toEqual(["Largo"]);
  expect(t.description).toBe("Fonte");
});

it("converte só menções inequívocas, preservando IDs ausentes e endereços", () => {
  const text = "E-mail a@Marcus.com. @Marcus Vane viu @{npc:oculto} e @Alguém.";
  expect(stabilizeMentions(text, TARGETS)).toBe(
    "E-mail a@Marcus.com. @{npc:npc-2} viu @{npc:oculto} e @Alguém.",
  );
  expect(
    stabilizeMentions("@Marcus", [...TARGETS, { ...TARGETS[0], id: "outro" }]),
  ).toBe("@Marcus");
});

it("descarta alvos atrasados de outra campanha", () => {
  expect(
    buildCampaignMentionTargets(
      "B",
      [],
      [],
      [
        {
          id: "a",
          campaignId: "A",
          name: "Praça",
          imageUrl: null,
          district: "Centro",
          factionId: null,
          controllerNpcId: null,
          rules: "",
          isVisible: true,
          description: "Campanha anterior",
        },
      ],
    ),
  ).toEqual([]);
});
