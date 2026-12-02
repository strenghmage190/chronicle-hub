import type { AssimilacaoSheetData } from "./assimilacao";

export function diffAssimilacaoFields(previous: AssimilacaoSheetData, next: AssimilacaoSheetData) {
  const patch: Record<string, unknown> = {};
  for (const key of Object.keys(next) as (keyof AssimilacaoSheetData)[]) {
    if (previous[key] === next[key]) continue;
    if (key === "instincts" || key === "knowledges" || key === "practices") {
      const before: Record<string, number> = previous[key];
      for (const [name, value] of Object.entries(next[key])) {
        if (before[name] !== value) patch[`systemData.${key}.${name}`] = value;
      }
    } else {
      patch[`systemData.${key}`] = next[key];
    }
  }
  return patch;
}

// A fresh snapshot may arrive while the user is still typing.
export function overlayAssimilacaoFields(sheet: AssimilacaoSheetData, patch: Record<string, unknown>) {
  const result = { ...sheet };
  for (const [path, value] of Object.entries(patch)) {
    const [, key, child] = path.split(".");
    if (child && (key === "instincts" || key === "knowledges" || key === "practices")) {
      Object.assign(result, { [key]: { ...result[key], [child]: value } });
    } else {
      Object.assign(result, { [key]: value });
    }
  }
  return result;
}
