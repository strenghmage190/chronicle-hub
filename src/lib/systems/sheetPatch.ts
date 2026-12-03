// Sheet maps use fixed system keys. Firestore arrays are written as one field.
export function changedSheetFields(before: object, after: object): Record<string, unknown> {
  const patch: Record<string, unknown> = {};
  function compare(previous: object, next: object, prefix: string) {
    for (const [key, value] of Object.entries(next)) {
      const old = (previous as Record<string, unknown>)[key];
      if (value === old || value === undefined) continue;
      const path = prefix + key;
      if (value && typeof value === "object" && !Array.isArray(value) && old && typeof old === "object") {
        compare(old, value, path + ".");
      } else {
        patch[path] = value;
      }
    }
  }
  compare(before, after, "");
  return patch;
}

export function applySheetFields(data: object, patch: Record<string, unknown>) {
  const result: Record<string, unknown> = { ...data };
  for (const [path, value] of Object.entries(patch)) {
    const keys = path.split(".");
    let target = result;
    for (const key of keys.slice(0, -1)) {
      const child = { ...(target[key] as Record<string, unknown>) };
      target[key] = child;
      target = child;
    }
    target[keys[keys.length - 1]] = value;
  }
  return result;
}

// Firestore cannot update an array element by ID. Replay just the edited
// properties on the latest transactional read, preserving remote additions.
export function mergeSheetRows<T extends { id: string | number }>(before: T[], after: T[], latest: T[]): T[] {
  const original = new Map(before.map(row => [row.id, row]));
  const edited = new Map(after.map(row => [row.id, row]));
  const result: T[] = [];
  for (const row of latest) {
    const prev = original.get(row.id);
    const next = edited.get(row.id);
    if (!prev) result.push(row);
    else if (next) result.push({ ...row, ...changedSheetFields(prev, next) });
  }
  const existing = new Set(latest.map(row => row.id));
  return result.concat(after.filter(row => !original.has(row.id) && !existing.has(row.id)));
}
