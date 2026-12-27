import { isAllowedAudioUrl } from "@/lib/audio/ambientEngine";

export type WikiSound = { label: string; url: string; loop: boolean };

export function wikiSounds(input: unknown): WikiSound[] {
  if (!Array.isArray(input)) return [];
  const sounds: WikiSound[] = [];
  for (const item of input) {
    const url = typeof item?.url === "string" ? item.url.trim() : "";
    const label =
      typeof item?.label === "string" ? item.label.trim().slice(0, 80) : "";
    if (
      !label ||
      url.length > 1500 ||
      !isAllowedAudioUrl(url) ||
      url.includes("\\")
    )
      continue;
    const parsed = new URL(url, "https://local.invalid");
    if (
      parsed.username ||
      parsed.password ||
      (url.startsWith("/") && !/^\/(audio|assets)\//.test(parsed.pathname))
    )
      continue;
    sounds.push({ label, url, loop: item.loop === true });
    if (sounds.length === 12) break;
  }
  return sounds;
}
