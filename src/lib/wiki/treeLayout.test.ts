import { describe, expect, it } from "vitest";
import type { FamilyTreeMember, FamilyTreeUnion } from "@/lib/v5/types";
import {
  CARD_WIDTH,
  computeTreeLayout,
  getAncestryAndDescendants,
  removeMemberCleanly,
} from "./treeLayout";

function makeMember(
  id: string,
  name: string,
  overrides: Partial<FamilyTreeMember> = {}
): FamilyTreeMember {
  return {
    id,
    linkedType: "custom",
    linkedId: null,
    name,
    roleLabel: "",
    avatarUrl: null,
    status: "alive",
    notes: "",
    parentMemberId: null,
    parentUnionId: null,
    ...overrides,
  };
}

describe("treeLayout", () => {
  it("computes bloodline layout with inferred generations and bands", () => {
    const members: FamilyTreeMember[] = [
      makeMember("sire", "Ancião", { generation: 7 }),
      makeMember("childe1", "Cria A", { parentMemberId: "sire" }),
      makeMember("childe2", "Cria B", { parentMemberId: "sire" }),
      makeMember("grand", "Neófito", { parentMemberId: "childe1" }),
    ];

    const res = computeTreeLayout({
      members,
      unions: [],
      mode: "bloodline",
    });

    expect(res.nodes).toHaveLength(4);
    expect(res.edges).toHaveLength(3);
    expect(res.bands).toHaveLength(3);
    expect(res.bands[0].label).toContain("7ª Ger.");
    expect(res.bands[1].label).toContain("8ª Ger.");
    expect(res.bands[2].label).toContain("9ª Ger.");

    const sireNode = res.nodes.find((n) => n.member.id === "sire")!;
    const grandNode = res.nodes.find((n) => n.member.id === "grand")!;
    expect(grandNode.y).toBeGreaterThan(sireNode.y);
  });

  it("supports collapsing branches in hierarchy mode", () => {
    const members: FamilyTreeMember[] = [
      makeMember("boss", "Líder"),
      makeMember("sub1", "Tenente 1", { parentMemberId: "boss" }),
      makeMember("sub2", "Tenente 2", { parentMemberId: "boss" }),
      makeMember("agent1", "Agente 1", { parentMemberId: "sub1" }),
      makeMember("agent2", "Agente 2", { parentMemberId: "sub1" }),
    ];

    const res = computeTreeLayout({
      members,
      unions: [],
      mode: "hierarchy",
      collapsedIds: new Set(["sub1"]),
    });

    expect(res.nodes.map((n) => n.member.id)).toEqual(["boss", "sub1", "sub2"]);
    const sub1 = res.nodes.find((n) => n.member.id === "sub1")!;
    expect(sub1.hiddenDescendantsCount).toBe(2);
  });

  it("layouts family mode with multiple marriages and half-siblings without horizontal overlap", () => {
    const members: FamilyTreeMember[] = [
      makeMember("ex", "Ex-Esposa"),
      makeMember("dad", "Patriarca"),
      makeMember("cur", "Esposa Atual"),
      makeMember("kid1", "Filho Casamento 1", { parentUnionId: "u1" }),
      makeMember("kid2", "Filha Casamento 2", { parentUnionId: "u2" }),
      makeMember("kid3", "Filho Casamento 2", { parentUnionId: "u2" }),
    ];
    const unions: FamilyTreeUnion[] = [
      { id: "u1", partnerIds: ["ex", "dad"], status: "divorced" },
      { id: "u2", partnerIds: ["dad", "cur"], status: "married" },
    ];

    const res = computeTreeLayout({
      members,
      unions,
      mode: "family",
    });

    expect(res.nodes).toHaveLength(6);
    expect(res.unionNodes).toHaveLength(2);

    // Verify zero horizontal overlap on every row
    const byDepth = new Map<number, typeof res.nodes>();
    for (const n of res.nodes) {
      const arr = byDepth.get(n.depth) ?? [];
      arr.push(n);
      byDepth.set(n.depth, arr);
    }
    for (const row of byDepth.values()) {
      const sorted = [...row].sort((a, b) => a.x - b.x);
      for (let i = 1; i < sorted.length; i++) {
        expect(sorted[i].x).toBeGreaterThanOrEqual(sorted[i - 1].x + CARD_WIDTH);
      }
    }

    // Shared spouse sits between ex and current partner
    const exNode = res.nodes.find((n) => n.member.id === "ex")!;
    const dadNode = res.nodes.find((n) => n.member.id === "dad")!;
    const curNode = res.nodes.find((n) => n.member.id === "cur")!;
    expect(dadNode.x).toBeGreaterThan(exNode.x);
    expect(curNode.x).toBeGreaterThan(dadNode.x);
  });

  it("guards against cycles without infinite recursion", () => {
    const members: FamilyTreeMember[] = [
      makeMember("a", "A", { parentMemberId: "b" }),
      makeMember("b", "B", { parentMemberId: "a" }),
    ];

    const res = computeTreeLayout({
      members,
      unions: [],
      mode: "bloodline",
    });

    expect(res.nodes).toHaveLength(2);
  });

  it("computes ancestry/descendants and cleanly removes members", () => {
    const members: FamilyTreeMember[] = [
      makeMember("p1", "Pai"),
      makeMember("p2", "Mãe"),
      makeMember("c1", "Filho", { parentUnionId: "u1" }),
      makeMember("other", "Outro"),
    ];
    const unions: FamilyTreeUnion[] = [
      { id: "u1", partnerIds: ["p1", "p2"], status: "married" },
    ];

    const highlighted = getAncestryAndDescendants("c1", members, unions);
    expect(highlighted.has("c1")).toBe(true);
    expect(highlighted.has("p1")).toBe(true);
    expect(highlighted.has("p2")).toBe(true);
    expect(highlighted.has("other")).toBe(false);

    const cleaned = removeMemberCleanly(members, unions, "p1");
    expect(cleaned.members.find((m) => m.id === "p1")).toBeUndefined();
    expect(cleaned.unions[0].partnerIds).toEqual(["p2"]);
  });
});
