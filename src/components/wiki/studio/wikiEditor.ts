import { wikiSearchKey, type WikiMentionTarget } from "@/lib/wiki/mentions";
import type { LinkPickerOption } from "./EntityLinkPicker";
import type { SlashCommandItem } from "./SlashCommandMenu";

export interface StoryReference {
  type: WikiMentionTarget["type"] | "evento" | "sessao";
  label: string;
  token: string;
  href?: string;
}

export function filteredLinks(
  options: LinkPickerOption[],
  selectedIds: string[],
  query: string,
) {
  const q = wikiSearchKey(query.trim());
  const results = options.filter(
    (o) =>
      !selectedIds.includes(o.id) &&
      (!q ||
        wikiSearchKey(o.label).includes(q) ||
        wikiSearchKey(o.subtitle ?? "").includes(q)),
  );
  const canCreate =
    !!q && !options.some((o) => wikiSearchKey(o.label.trim()) === q);
  return { results: results.slice(0, 12), canCreate };
}

export function stepOption(index: number, direction: 1 | -1, size: number) {
  if (!size) return -1;
  if (index < 0 || index >= size) return direction > 0 ? 0 : size - 1;
  return (index + direction + size) % size;
}

export function slashTrigger(text: string) {
  const last = text.slice(text.lastIndexOf("\n") + 1);
  return /^\/[\p{L}\p{M}\d_-]{0,30}$/u.test(last)
    ? { base: text.slice(0, -last.length), query: last }
    : null;
}

export function filterCommands<
  T extends Pick<
    SlashCommandItem,
    "id" | "command" | "label" | "description" | "category"
  >,
>(items: T[], query: string, category: string, recent: string[]) {
  const q = wikiSearchKey(query.trim().replace(/^\//, ""));
  const group =
    category === "Recentes"
      ? recent.flatMap((id) => items.filter((item) => item.id === id))
      : items.filter((item) => !category || item.category === category);
  if (!q) return group;
  const score = (item: T) => {
    const command = wikiSearchKey(item.command).slice(1);
    if (command === q) return 0;
    if (command.startsWith(q)) return 1;
    return wikiSearchKey(
      [command, item.label, item.description].join(" "),
    ).includes(q)
      ? 2
      : 3;
  };
  return group
    .filter((item) => score(item) < 3)
    .sort((a, b) => score(a) - score(b));
}

export function moveImage<T>(items: T[], from: number, to: number) {
  if (
    from === to ||
    ![from, to].every((i) => Number.isInteger(i) && i >= 0 && i < items.length)
  )
    return items;
  const result = items.slice();
  result.splice(to, 0, ...result.splice(from, 1));
  return result;
}
