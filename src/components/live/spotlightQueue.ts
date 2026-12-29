import type { CampaignSpotlight } from "@/lib/v5/types";

type Sources = Record<"privateScene" | "shared" | "timed" | "direct", CampaignSpotlight | null>;

function millis(value: unknown) {
  const ts = value as { toMillis?: () => number; seconds?: number; nanoseconds?: number } | null;
  if (typeof ts?.toMillis === "function") return ts.toMillis();
  if (typeof ts?.seconds === "number") return ts.seconds * 1000 + (ts.nanoseconds ?? 0) / 1e6;
  return Number(value) || 0;
}

export function nextProjection(sources: Sources, uid: string | undefined, dismissed: ReadonlySet<string>) {
  return Object.entries(sources).flatMap(([source, scene]) => {
    if (!scene?.active || (scene.targetUid && scene.targetUid !== uid)) return [];
    const time = millis(scene.updatedAt);
    const key = JSON.stringify([source, scene.title, time]);
    return dismissed.has(key) ? [] : [{ source, scene, key, time }];
  }).sort((a, b) => b.time - a.time)[0];
}
