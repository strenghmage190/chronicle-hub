export const frames = {
  theme: "Do sistema",
  circle: "Circular",
  square: "Retangular",
  ornate: "Ornamental",
  free: "Sem moldura",
};
export const textures = {
  theme: "Do sistema",
  paper: "Papel pautado",
  archive: "Arquivo",
  ink: "Manuscrito",
  photo: "Fotografia",
};
export const sectionNames = {
  publicBio: "Biografia",
  appearance: "Aparência",
  personality: "Personalidade",
  motivations: "Motivações",
  description: "Descrição",
  atmosphere: "Atmosfera",
  rules: "Regras",
  hooks: "Ganchos",
  philosophy: "Filosofia",
};
export const sectionKeys = {
  npc: ["publicBio", "appearance", "personality", "motivations"],
  location: ["description", "atmosphere", "rules", "hooks"],
  faction: ["philosophy"],
};
const clip = (v: unknown, max: number) =>
  typeof v === "string" ? v.slice(0, max) : "";
function bounded(v: unknown, min: number, max: number, fallback: number) {
  return typeof v === "number" && Number.isFinite(v)
    ? Math.max(min, Math.min(max, Math.round(v)))
    : fallback;
}
export function wikiStyle(input: unknown) {
  const s = (input && typeof input === "object" ? input : {}) as Record<
    string,
    unknown
  >;
  const fields: { label: string; value: string }[] = [];
  if (Array.isArray(s.fields))
    for (const field of s.fields) {
      if (field && typeof field === "object" && typeof field.label === "string")
        fields.push({
          label: clip(field.label, 60),
          value: clip(field.value, 2000),
        });
      if (fields.length === 30) break;
    }
  return {
    color:
      typeof s.color === "string" && /^#[a-f0-9]{6}$/i.test(s.color)
        ? s.color
        : "",
    symbol: clip(s.symbol, 12),
    frame:
      typeof s.frame === "string" && Object.hasOwn(frames, s.frame)
        ? s.frame
        : "theme",
    texture:
      typeof s.texture === "string" && Object.hasOwn(textures, s.texture)
        ? s.texture
        : "theme",
    compact: s.compact === true,
    hideEmpty: s.hideEmpty !== false,
    x: bounded(s.x, 0, 100, 50),
    y: bounded(s.y, 0, 100, 50),
    zoom: bounded(s.zoom, 100, 200, 100),
    order: Array.isArray(s.order)
      ? [
          ...new Set(
            s.order.filter(
              (v): v is string =>
                typeof v === "string" && Object.hasOwn(sectionNames, v),
            ),
          ),
        ]
      : [],
    fields,
  };
}
export type WikiStyle = ReturnType<typeof wikiStyle>;
