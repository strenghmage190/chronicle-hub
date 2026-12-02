import { describe, expect, it } from "vitest";
import {
  applyNumericDelta,
  applyProjectStep,
  createDefaultGroupSheet,
  normalizeGroupSheet,
  toggleBoonStatus,
  type GroupBoon,
  type GroupProjectItem,
} from "./groupSheet";

describe("groupSheet helpers", () => {
  it("creates system-specific defaults", () => {
    const vampire = createDefaultGroupSheet("c1", "vtm_v5");
    expect(vampire.name).toBe("Coterie sem Nome");
    expect(vampire.allowPlayerEdit).toBe(true);
    expect(vampire.vampire.backgrounds.length).toBeGreaterThanOrEqual(5);

    const assim = createDefaultGroupSheet("c2", "assimilacao");
    expect(assim.name).toBe("Refúgio sem Nome");
    expect(assim.assimilacao.population).toBe(10);

    const ordem = createDefaultGroupSheet("c3", "ordem_paranormal");
    expect(ordem.team.rankOrTier).toBe("Recruta");
    expect(ordem.team.resources.length).toBe(3);
  });

  it("normalizes partial data and clamps out-of-range values", () => {
    const normalized = normalizeGroupSheet(
      {
        name: "Torre Rubra",
        allowPlayerEdit: false,
        vampire: {
          coterieType: "Cérberos",
          domain: { chasse: 9, lien: -2, portillon: 3 },
          backgrounds: [{ id: "1", name: "Aliados", dots: 7 }],
          boons: [],
        },
      },
      "c1",
      "vtm_v5"
    );

    expect(normalized.name).toBe("Torre Rubra");
    expect(normalized.allowPlayerEdit).toBe(false);
    expect(normalized.vampire.domain).toEqual({ chasse: 5, lien: 0, portillon: 3 });
    expect(normalized.vampire.backgrounds[0]?.dots).toBe(5);
  });

  it("clamps numeric deltas within bounds", () => {
    expect(applyNumericDelta(4, 3, 0, 5)).toBe(5);
    expect(applyNumericDelta(1, -4, 0, 5)).toBe(0);
    expect(applyNumericDelta(2, 1, 0, 5)).toBe(3);
  });

  it("updates project progress and marks completed when reaching max", () => {
    const projects: GroupProjectItem[] = [
      { id: "p1", title: "Muro Norte", current: 4, max: 5, completed: false },
      { id: "p2", title: "Cisterna", current: 1, max: 3, completed: false },
    ];

    const advanced = applyProjectStep(projects, "p1", 1);
    expect(advanced[0]).toMatchObject({ current: 5, max: 5, completed: true });
    expect(advanced[1]).toMatchObject({ current: 1, max: 3, completed: false });

    const reverted = applyProjectStep(advanced, "p1", -2);
    expect(reverted[0]).toMatchObject({ current: 3, max: 5, completed: false });
  });

  it("toggles boon status between active and settled", () => {
    const boons: GroupBoon[] = [
      {
        id: "b1",
        debtor: "Marcus",
        creditor: "Xerife",
        type: "minor",
        reason: "Silêncio na Elysium",
        status: "active",
      },
    ];

    const settled = toggleBoonStatus(boons, "b1");
    expect(settled[0]?.status).toBe("settled");

    const reopened = toggleBoonStatus(settled, "b1");
    expect(reopened[0]?.status).toBe("active");
  });
});
