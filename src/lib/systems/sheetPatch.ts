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
