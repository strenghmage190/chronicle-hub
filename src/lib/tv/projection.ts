import {
  CAMPAIGN_SYSTEMS,
  normalizeCampaignTheme,
} from "@/lib/systems/catalog";
import type { CampaignSpotlight } from "@/lib/v5/types";

type Fields = Record<string, unknown>;
const text = (value: unknown, max: number) =>
  typeof value === "string" ? value.slice(0, max) : "";

function media(value: unknown, image = false) {
  const raw = text(value, image ? 1500 : 600);
  if (image && /^\/images\/[\w./%-]+$/.test(raw) && !/\.\.|%2e/i.test(raw))
    return raw;
  try {
    const url = new URL(raw);
    if (url.protocol === "https:" && !url.username && !url.password)
      return url.href;
  } catch {
    /* Sem mídia. */
  }
  return null;
}

function scene(data?: Fields): CampaignSpotlight | null {
  if (data?.active !== true || data.targetUid || data.targetName) return null;
  const kind = data.kind;
  return {
    kind:
      kind === "npc" ||
      kind === "document" ||
      kind === "location" ||
      kind === "mutation" ||
      kind === "faction"
        ? kind
        : "custom",
    title: text(data.title, 160),
    subtitle: text(data.subtitle, 200),
    body: text(data.body, 5000),
    imageUrl: media(data.imageUrl, true),
    active: true,
    triggeredBy: "",
    ...(Array.isArray(data.tarot) && {
      tarot: data.tarot.slice(0, 3).map((card) => ({
        id: text(card?.id, 40),
        reversed: card?.reversed === true,
      })),
    }),
  };
}

// Keep this whitelist identical for local and paired displays. Never spread live documents.
export function projectTv(
  campaign: Fields,
  spotlight?: Fields,
  initiative?: Fields,
  track?: Fields,
  roll?: Fields,
) {
  const system = CAMPAIGN_SYSTEMS.find((s) => s.id === campaign.system);
  const entries =
    initiative?.active === true && Array.isArray(initiative.entries)
      ? initiative.entries.slice(0, 60).map((entry) => text(entry?.name, 100))
      : [];
  return {
    theme: normalizeCampaignTheme(
      text(campaign.theme, 64) || system?.defaultTheme, system?.id,
    ),
    system: system?.id,
    scene: scene(spotlight),
    turn:
      entries.length && initiative
        ? {
            names: entries,
            round: Number.isInteger(initiative.round)
              ? Number(initiative.round)
              : 1,
            current: Number.isInteger(initiative.turnIndex)
              ? Number(initiative.turnIndex)
              : 0,
            title: text(initiative.sceneName, 160),
          }
        : null,
    audio: track?.playing === true ? media(track.url) : null,
    roll:
      roll && !roll.isSecret && !roll.targetUid
        ? {
            label: text(roll.label, 160),
            summary: text(roll.summary, 300),
          }
        : null,
  };
}

export type TvFrame = ReturnType<typeof projectTv>;
