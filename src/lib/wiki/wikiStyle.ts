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
  formula: "Cálculo",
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
  expiresAt?: string;
  required?: boolean;
  pinned?: boolean;
  min?: number;
  color?: string;
  defaultValue?: string;
  when?: { field: string; equals: string };
  formula?: {
    left: string;
    op: "+" | "-" | "*" | "/";
    right: string;
    constant?: string;
  };
};
type Sections = Partial<
  Record<keyof typeof sectionNames, { icon?: string; color?: string }>
>;
export type WikiFieldPreset = {
  title: string;
  fields: WikiField[];
  category?: string;
  columns?: number;
  sections?: Sections;
};
function color(v: unknown) {
  return typeof v === "string" && /^#[a-f0-9]{6}$/i.test(v) ? v : "";
}
export function wikiSections(value: unknown) {
  const sections: Sections = {};
  if (value && typeof value === "object") {
    for (const key of Object.keys(sectionNames) as (keyof Sections)[]) {
      const entry = (value as Sections)[key];
      const icon = clip(entry?.icon, 12),
        tint = color(entry?.color);
      if (icon || tint)
        sections[key] = { ...(icon && { icon }), ...(tint && { color: tint }) };
    }
  }
  return sections;
}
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
      if (f.type === "progress") {
        f.max = bounded(field.max, 1, 999999, 100);
        if (typeof field.min === "number")
          f.min = bounded(field.min, -999999, f.max - 1, 0);
        if (color(field.color)) f.color = field.color;
      }
      if (field.required === true) f.required = true;
      if (field.pinned === true) f.pinned = true;
      if (f.type === "formula") {
        if (privateMode) continue;
        const calc = field.formula;
        f.value = "";
        f.formula = {
          left: clip(calc?.left, 60),
          right: clip(calc?.right, 60),
          op: ["+", "-", "*", "/"].includes(calc?.op) ? calc.op : "+",
          ...(typeof calc?.constant === "string" && {
            constant: clip(calc.constant, 30),
          }),
        };
      } else if (
        !privateMode &&
        field.defaultValue &&
        typeof field.defaultValue === "string" &&
        !isWikiPicture(f) &&
        f.type !== "relation"
      )
        f.defaultValue = clip(field.defaultValue, 2000);
      if (
        !privateMode &&
        field.when?.field &&
        typeof field.when.field === "string"
      )
        f.when = {
          field: clip(field.when.field, 60),
          equals: clip(field.when.equals, 2000),
        };
      if (privateMode && Array.isArray(field.recipients))
        f.recipients = field.recipients.filter(
          (uid: unknown) => typeof uid === "string" && uid,
        );
      if (
        privateMode &&
        f.recipients?.length &&
        field.expiresAt !== undefined
      ) {
        const time = Date.parse(clip(field.expiresAt, 30));
        if (Number.isFinite(time)) f.expiresAt = new Date(time).toISOString();
        else f.recipients = [];
      }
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
  const sections = wikiSections(s.sections);
  const x = bounded(s.x, 0, 100, 50);
  const y = bounded(s.y, 0, 100, 50);
  const zoom = bounded(s.zoom, 100, 200, 100);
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
    x,
    y,
    zoom,
    portraitX: bounded(s.portraitX, 0, 100, x),
    portraitY: bounded(s.portraitY, 0, 100, y),
    portraitZoom: bounded(s.portraitZoom, 100, 200, zoom),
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
    ...(Object.keys(sections).length ? { sections } : {}),
    ...(typeof s.columns === "number"
      ? { columns: bounded(s.columns, 1, 3, 1) }
      : {}),
    fields,
  };
}
export type WikiStyle = ReturnType<typeof wikiStyle>;

export function applyFieldPreset(style: WikiStyle, preset: WikiFieldPreset) {
  const additions = presetFields(preset.fields).map((f) => ({
    ...f,
    value: f.defaultValue ?? "",
  }));
  return wikiStyle({
    ...style,
    fields: [...style.fields, ...additions],
    columns: preset.columns ?? style.columns,
    sections: { ...style.sections, ...preset.sections },
  });
}

// Only independent inputs are sources. Cycles and ambiguous labels never produce a result.
function source(fields: WikiField[], label: string) {
  const matches = fields.filter((f) => f.label === label);
  const f = matches[0];
  return label && matches.length === 1 && !f.when && f.type !== "formula"
    ? f
    : undefined;
}
export function fieldVisible(f: WikiField, fields: WikiField[]) {
  if (!f.when) return true;
  const input = source(fields, f.when.field);
  return !!input && input.value.split("\n").includes(f.when.equals);
}
export function calculatedValue(f: WikiField, fields: WikiField[]) {
  const calc = f.formula;
  if (!calc) return "";
  function read(label: string) {
    const input = source(fields, label);
    return input?.type === "number" || input?.type === "progress"
      ? input.value
      : "";
  }
  const a = read(calc.left),
    b = calc.constant ?? read(calc.right);
  if (!a.trim() || !b.trim()) return "";
  const x = Number(a),
    y = Number(b);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return "";
  const result = { "+": x + y, "-": x - y, "*": x * y, "/": x / y }[calc.op];
  return Number.isFinite(result) ? String(Number(result.toFixed(6))) : "";
}
export function visibleWikiFields(fields: WikiField[]) {
  return fields
    .filter((f) => fieldVisible(f, fields))
    .map((f) =>
      f.type === "formula" ? { ...f, value: calculatedValue(f, fields) } : f,
    )
    .sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
}
export function wikiFieldError(fields: WikiField[]) {
  for (const f of fields) {
    if (f.when && !source(fields, f.when.field))
      return (
        "Confira a condição de " + f.label + ". Use um campo com nome único."
      );
    if (!fieldVisible(f, fields)) continue;
    if (f.type === "formula" && !calculatedValue(f, fields))
      return "Confira os números e a operação de " + f.label + ".";
    if (f.required && f.type !== "formula" && !f.value.trim())
      return "Preencha o campo obrigatório " + f.label + ".";
    if (
      f.type === "progress" &&
      f.value &&
      (!Number.isFinite(Number(f.value)) ||
        Number(f.value) < (f.min ?? 0) ||
        Number(f.value) > (f.max ?? 100))
    )
      return "Confira os limites de " + f.label + ".";
  }
  return "";
}
