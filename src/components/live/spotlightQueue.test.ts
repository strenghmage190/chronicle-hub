import { expect, it } from "vitest";
import type { CampaignSpotlight } from "@/lib/v5/types";
import { nextProjection } from "./spotlightQueue";

const scene: CampaignSpotlight = { kind: "document", title: "Relatório", body: "", subtitle: "", imageUrl: null,
  triggeredBy: "mestre", active: true, updatedAt: { seconds: 10 } };

it("fecha cada origem separadamente mesmo com título e horário idênticos", () => {
  const sources = { privateScene: { ...scene, targetUid: "ana" }, shared: scene, timed: scene, direct: null };
  const dismissed = new Set<string>();
  for (const source of ["privateScene", "shared", "timed"]) {
    const next = nextProjection(sources, "ana", dismissed);
    expect(next?.source).toBe(source);
    dismissed.add(next!.key);
  }
  expect(nextProjection(sources, "ana", dismissed)).toBeUndefined();
});

it("ignora destinatário alheio e inativos, compara segundos com milissegundos e aceita republicação", () => {
  const sources = { privateScene: { ...scene, targetUid: "ana", updatedAt: 20000 },
    shared: { ...scene, updatedAt: { toMillis: () => 9900 } }, timed: scene, direct: { ...scene, active: false, updatedAt: 30000 } };
  const first = nextProjection(sources, "bia", new Set());
  expect(first?.source).toBe("timed");
  const dismissed = new Set([first!.key]);
  expect(nextProjection(sources, undefined, dismissed)?.source).toBe("shared");
  expect(nextProjection({ ...sources, timed: { ...scene, updatedAt: { seconds: 11 } } }, "bia", dismissed)?.source).toBe("timed");
});
