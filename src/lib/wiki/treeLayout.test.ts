import { describe, expect, it } from "vitest";
import type { FamilyTreeMember, FamilyTreeUnion } from "@/lib/v5/types";
import {
  computeFamilyTreeLayout,
  deleteMemberAndCleanTree,
  getHighlightedLineage,
  wouldCreateMemberCycle,
} from "./treeLayout";

function makeMember(
  id: string,
  overrides: Partial<FamilyTreeMember> = {}
): FamilyTreeMember {
  return {
    id,
    linkedType: "custom",
    linkedId: null,
    name: `Pessoa ${id}`,
    roleLabel: "",
    avatarUrl: null,
    status: "alive",
    generation: null,
    relationTag: "",
    notes: "",
    parentMemberId: null,
    parentUnionId: null,
    ...overrides,
  };
}

describe("treeLayout — bloodline & hierarchy", () => {
  it("alinha linhagem vampírica por faixas de geração", () => {
    const members = [
      makeMember("sire", { generation: 7 }),
      makeMember("childe1", { parentMemberId: "sire", generation: 8 }),
      makeMember("childe2", { parentMemberId: "sire", generation: 8 }),
      makeMember("grandchilde", { parentMemberId: "childe1", generation: 9 }),
    ];

    const layout = computeFamilyTreeLayout({
      mode: "bloodline",
      members,
      unions: [],
    });

    expect(layout.nodes).toHaveLength(4);
    expect(layout.edges).toHaveLength(3);
    expect(layout.generationBands.map((b) => b.generation)).toEqual([7, 8, 9]);

    const sireNode = layout.nodes.find((n) => n.memberId === "sire")!;
    const childe1Node = layout.nodes.find((n) => n.memberId === "childe1")!;
    const childe2Node = layout.nodes.find((n) => n.memberId === "childe2")!;
    expect(childe1Node.y).toBe(childe2Node.y);
    expect(childe1Node.y).toBeGreaterThan(sireNode.y);
    expect(childe1Node.x).not.toBe(childe2Node.x);
  });

  it("colapsa galho e reporta contagem exata de descendentes ocultos", () => {
    const members = [
      makeMember("root"),
      makeMember("a", { parentMemberId: "root" }),
      makeMember("b", { parentMemberId: "a" }),
      makeMember("c", { parentMemberId: "b" }),
    ];

    const layout = computeFamilyTreeLayout({
      mode: "hierarchy",
      members,
      unions: [],
      collapsedMemberIds: new Set(["a"]),
    });

    expect(layout.nodes.map((n) => n.memberId)).toEqual(["root", "a"]);
    const nodeA = layout.nodes.find((n) => n.memberId === "a")!;
    expect(nodeA.isCollapsed).toBe(true);
    expect(nodeA.hiddenDescendantCount).toBe(2);
  });

  it("detecta ciclos antes de salvar", () => {
    const members = [
      makeMember("a"),
      makeMember("b", { parentMemberId: "a" }),
      makeMember("c", { parentMemberId: "b" }),
    ];
    expect(wouldCreateMemberCycle(members, "a", "c")).toBe(true);
    expect(wouldCreateMemberCycle(members, "c", "a")).toBe(false);
  });
});

describe("treeLayout — family com múltiplos casamentos", () => {
  it("posiciona dois casamentos nos lados opostos sem sobrepor cards ou filhos", () => {
    const members = [
      makeMember("p"),
      makeMember("ex"),
      makeMember("atual"),
      makeMember("filho1", { parentUnionId: "u1" }),
      makeMember("filho2", { parentUnionId: "u2" }),
    ];
    const unions: FamilyTreeUnion[] = [
      { id: "u1", partnerIds: ["p", "ex"], status: "divorced", label: "1º Casamento" },
      { id: "u2", partnerIds: ["p", "atual"], status: "married", label: "2º Casamento" },
    ];

    const layout = computeFamilyTreeLayout({
      mode: "family",
      members,
      unions,
    });

    expect(layout.nodes).toHaveLength(5);
    expect(layout.unions).toHaveLength(2);

    const exNode = layout.nodes.find((n) => n.memberId === "ex")!;
    const pNode = layout.nodes.find((n) => n.memberId === "p")!;
    const atualNode = layout.nodes.find((n) => n.memberId === "atual")!;
    const f1Node = layout.nodes.find((n) => n.memberId === "filho1")!;
    const f2Node = layout.nodes.find((n) => n.memberId === "filho2")!;

    // [ex] -- [p] -- [atual]
    expect(exNode.x).toBeLessThan(pNode.x);
    expect(pNode.x).toBeLessThan(atualNode.x);
    // Filhos lado a lado sem sobrepor
    expect(f1Node.x + f1Node.width).toBeLessThan(f2Node.x);
  });

  it("destaca ancestralidade e descendência do membro selecionado", () => {
    const members = [
      makeMember("avo"),
      makeMember("vo"),
      makeMember("pai", { parentUnionId: "u-avos" }),
      makeMember("tio", { parentUnionId: "u-avos" }),
      makeMember("filho", { parentUnionId: "u-pais" }),
    ];
    const unions: FamilyTreeUnion[] = [
      { id: "u-avos", partnerIds: ["avo", "vo"], status: "married", label: "" },
      { id: "u-pais", partnerIds: ["pai"], status: "partners", label: "" },
    ];

    const highlighted = getHighlightedLineage("family", members, unions, "pai");
    expect(highlighted.has("avo")).toBe(true);
    expect(highlighted.has("vo")).toBe(true);
    expect(highlighted.has("pai")).toBe(true);
    expect(highlighted.has("filho")).toBe(true);
    expect(highlighted.has("tio")).toBe(false);
  });

  it("remove membro promovendo filhos órfãos sem perder ninguém", () => {
    const members = [
      makeMember("pai"),
      makeMember("filho", { parentUnionId: "u1" }),
    ];
    const unions: FamilyTreeUnion[] = [
      { id: "u1", partnerIds: ["pai"], status: "partners", label: "" },
    ];

    const cleaned = deleteMemberAndCleanTree(members, unions, "pai");
    expect(cleaned.unions).toHaveLength(0);
    expect(cleaned.members).toHaveLength(1);
    expect(cleaned.members[0].id).toBe("filho");
    expect(cleaned.members[0].parentUnionId).toBeNull();
  });
});
