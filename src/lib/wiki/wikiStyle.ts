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
export const wikiFieldTypes = {
  text: "Texto",
  number: "Número",
  select: "Escolha única",
  multi: "Múltipla escolha",
  progress: "Progresso",
  date: "Data",
  relation: "Vínculo com verbete",
  image: "Imagem",
  audio: "Áudio",
  roll: "Rolagem local",
  checklist: "Lista de tarefas",
};
export type WikiFieldType = keyof typeof wikiFieldTypes;
export type WikiField = {
  label: string;
  value: string;
  type?: WikiFieldType;
  group?: string;
  options?: string;
  max?: number;
  recipients?: string[];
};
export type WikiFieldPreset = { title: string; fields: WikiField[] };
export const pictures = new Set([
  "Imagem diurna",
  "Imagem noturna",
  "Planta baixa",
  "Bandeira",
  "Retrato alternativo",
]);
export const isWikiPicture = (f: WikiField) =>
  f.type === "image" || (!f.type && pictures.has(f.label));
export const hasOptions = (type?: WikiFieldType) =>
  type === "select" || type === "multi" || type === "checklist";
export const fieldOptions = (f: WikiField) =>
  Array.from(
    new Set(
      (f.options || "")
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  );

export function normalizeWikiFields(input: unknown, privateMode = false) {
  const fields: WikiField[] = [];
  if (Array.isArray(input))
    for (const field of input) {
      if (
        !field ||
        typeof field.label !== "string" ||
        (field.type !== undefined &&
          (typeof field.type !== "string" ||
            !Object.hasOwn(wikiFieldTypes, field.type)))
      )
        continue;
      if (!privateMode && field.recipients !== undefined) continue;
      const f: WikiField = {
        label: clip(field.label, 60),
        value: clip(field.value, 2000),
      };
      if (field.type) f.type = field.type;
      if (typeof field.group === "string" && field.group)
        f.group = clip(field.group, 60);
      if (hasOptions(f.type)) {
        f.options = clip(field.options, 1500);
        const options = fieldOptions(f);
        if (f.type === "select") {
          if (!options.includes(f.value)) f.value = "";
        } else {
          const selected = new Set(f.value.split("\n"));
          f.value = options.filter((item) => selected.has(item)).join("\n");
        }
      }
      if (f.type === "progress") f.max = bounded(field.max, 1, 999999, 100);
      if (privateMode && Array.isArray(field.recipients))
        f.recipients = field.recipients.filter(
          (uid: unknown) => typeof uid === "string" && uid,
        );
      fields.push(f);
      if (fields.length === 30) break;
    }
  return fields;
}

export function presetFields(fields: WikiField[]) {
  return normalizeWikiFields(fields).map((f) => ({ ...f, value: "" }));
}

export function formatWikiField(f: WikiField) {
  if (isWikiPicture(f) || f.type === "audio" || f.type === "relation")
    return "";
  if (f.type === "checklist" || f.type === "multi") {
    const selected = f.value.split("\n");
    const options = fieldOptions(f);
    return f.type === "checklist"
      ? options.map((o) => (selected.includes(o) ? "☑ " : "☐ ") + o).join("\n")
      : options.filter((o) => selected.includes(o)).join(", ");
  }
  if (!f.value) return "";
  if (f.type === "date") return f.value.split("-").reverse().join("/");
  if (f.type === "progress") return f.value + " / " + (f.max ?? 100);
  return f.value;
}

export function wikiStyle(input: unknown) {
  const s = (input && typeof input === "object" ? input : {}) as Record<
    string,
    unknown
  >;
  const fields = normalizeWikiFields(s.fields);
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
