import { pictures, type SceneCard } from "../devkit/ordemScenes";
import type { Edition } from "../devkit/ordemRoll";

export function archiveKey(cid: string, uid: string, edition: Edition) {
  return JSON.stringify(["ordem-scenes-v1", cid, uid, edition]);
}

export function legacyCards(rows: unknown): SceneCard[] {
  if (!Array.isArray(rows)) return [];
  return rows.flatMap(row => {
    if (!row || typeof row.title !== "string" || typeof row.situation !== "string") return [];
    return [{ title: row.title, text: row.situation, mood: "", art: "porta" as const,
      skill: typeof row.suggestedTestLabel === "string" ? row.suggestedTestLabel : "",
      secret: [row.effect, row.threatHint].filter(v => typeof v === "string" && v).join("\n") }];
  });
}

export function readCards(raw: string | null): SceneCard[] {
  const cards = JSON.parse(raw ?? "[]");
  if (!Array.isArray(cards) || !cards.every(c => c && typeof c.art === "string" && Object.hasOwn(pictures, c.art) &&
    ["title", "text", "mood", "skill", "secret"].every(key => typeof c[key] === "string"))) {
    throw Error("Arquivo de cenas inválido.");
  }
  return cards;
}

export function storeCard(cards: SceneCard[], index: number, draft: SceneCard) {
  return index < 0 ? [...cards, draft] : cards.map((card, i) => index === i ? draft : card);
}

export function sceneSpotlight(scene: Pick<SceneCard, "title" | "text" | "art" | "mood">, uid: string) {
  if (!Object.hasOwn(pictures, scene.art) || scene.title.length > 160 || scene.text.length > 5000) {
    throw Error("Revise o título e a narração antes de projetar.");
  }
  return { kind: "custom" as const, title: scene.title, subtitle: scene.mood, body: scene.text,
    imageUrl: `/images/ordem/papers/lab-${scene.art}.webp`, triggeredBy: uid };
}
