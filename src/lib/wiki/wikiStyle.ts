import { wikiSounds } from "./wikiSounds";
export const frames = {
  theme: "Do sistema",
  polaroid: "Polaroid",
  document: "Documento",
  medallion: "Medalhão",
  frame: "Moldura dupla",
  circle: "Circular",
  square: "Retangular",
  ornate: "Ornamental",
  free: "Sem moldura",
};
export const fonts = {
  theme: "Do sistema",
  sans: "Inter",
  display: "Dos títulos",
  mono: "JetBrains Mono",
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
  icon?: string;
  groupIcon?: string;
  width?: number;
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
  Record<
    keyof typeof sectionNames,
    {
      icon?: string;
      color?: string;
      spacing?: number;
      when?: WikiField["when"];
    }
  >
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
      const when =
        entry?.when?.field && typeof entry.when.field === "string"
          ? {
              field: clip(entry.when.field, 60),
              equals: clip(entry.when.equals, 200),
            }
          : undefined;
      const spacing =
        typeof entry?.spacing === "number"
          ? bounded(entry.spacing, 0, 64, 20)
          : undefined;
      if (icon || tint || when || spacing !== undefined)
        sections[key] = {
          ...(when && { when }),
          ...(spacing !== undefined && { spacing }),
          ...(icon && { icon }),
          ...(tint && { color: tint }),
        };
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
      if (clip(field.icon, 12)) f.icon = clip(field.icon, 12);
      if (clip(field.groupIcon, 12)) f.groupIcon = clip(field.groupIcon, 12);
      if (typeof field.width === "number")
        f.width = bounded(field.width, 1, 3, 1);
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

export const finishChoices = {
  header: {
    npc: "Retrato de NPC",
    location: "Panorama de local",
    faction: "Brasão de facção",
  },
  headerTexture: textures,
  separator: {
    solid: "Linha",
    double: "Duplo",
    dashed: "Tracejado",
    none: "Nenhum",
  },
  border: { solid: "Simples", double: "Dupla", none: "Nenhuma" },
  shadow: { offset: "Chapada", soft: "Suave", none: "Nenhuma" },
  table: { grid: "Grade", striped: "Linhas alternadas" },
  quote: { center: "Centralizada", margin: "Na margem" },
  document: { letter: "Carta", dossier: "Dossiê" },
};
type Finish = Partial<
  Record<
    keyof typeof finishChoices | "title" | "subtitle" | "highlight",
    string
  >
> & {
  opacity?: number;
  contrast?: boolean;
};
function wikiFinish(input: unknown) {
  const finish: Finish = {};
  if (input && typeof input === "object") {
    const raw = input as Finish;
    for (const key of Object.keys(
      finishChoices,
    ) as (keyof typeof finishChoices)[]) {
      const option = raw[key];
      if (
        typeof option === "string" &&
        Object.hasOwn(finishChoices[key], option)
      )
        finish[key] = option;
    }
    for (const key of ["title", "subtitle", "highlight"] as const)
      if (color(raw[key])) finish[key] = raw[key];
    if (typeof raw.opacity === "number")
      finish.opacity = bounded(raw.opacity, 0, 100, 100);
    if (typeof raw.contrast === "boolean") finish.contrast = raw.contrast;
  }
  return Object.keys(finish).length ? finish : undefined;
}

function wikiBaseStyle(input: unknown) {
  const s = (input && typeof input === "object" ? input : {}) as Record<
    string,
    unknown
  >;
  const fields = normalizeWikiFields(s.fields);
  const sections = wikiSections(s.sections);
  const x = bounded(s.x, 0, 100, 50);
  const y = bounded(s.y, 0, 100, 50);
  const zoom = bounded(s.zoom, 100, 200, 100);
  const palette = s.palette as { ink?: unknown; paper?: unknown } | undefined;
  const ink = color(palette?.ink),
    paper = color(palette?.paper);
  const font =
    typeof s.font === "string" && Object.hasOwn(fonts, s.font)
      ? s.font
      : "theme";
  const templateId = clip(s.templateId, 64);
  const finish = wikiFinish(s.finish);
  return {
    ...(finish && { finish }),
    ...(Array.isArray(s.sounds) ? { sounds: wikiSounds(s.sounds) } : {}),
    ...(ink && paper ? { palette: { ink, paper } } : {}),
    ...(templateId && /^[a-zA-Z0-9_-]+$/.test(templateId)
      ? {
          templateId,
          templateVersion: bounded(s.templateVersion, 1, 999999, 1),
        }
      : {}),
    ...(font !== "theme" ? { font } : {}),
    ...(typeof s.fontSize === "number"
      ? { fontSize: bounded(s.fontSize, 14, 24, 16) }
      : {}),
    ...(typeof s.leading === "number"
      ? { leading: bounded(s.leading, 120, 200, 160) }
      : {}),
    ...(typeof s.intensity === "number"
      ? { intensity: bounded(s.intensity, 0, 100, 100) }
      : {}),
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
export function wikiStyle(input: unknown) {
  const layouts: { title: string; design: WikiAppearanceData }[] = [];
  if (
    input &&
    typeof input === "object" &&
    "layouts" in input &&
    Array.isArray(input.layouts)
  ) {
    for (const item of input.layouts) {
      const title = clip(item?.title, 48).trim();
      if (!title) continue;
      try {
        layouts.push({ title, design: readAppearance(item.design) });
      } catch {
        // A damaged snapshot must not prevent reading the current article.
        continue;
      }
      if (layouts.length === 4) break;
    }
  }
  return { ...wikiBaseStyle(input), ...(layouts.length && { layouts }) };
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

export function sectionVisible(style: WikiStyle, key: keyof Sections) {
  const when = style.sections?.[key]?.when;
  return !when || fieldVisible({ label: key, value: "", when }, style.fields);
}

// Templates carry decoration by position only. Never copy names, data or conditions.
export function appearanceOf(input: unknown) {
  const {
    color,
    symbol,
    frame,
    texture,
    compact,
    hideEmpty,
    order,
    columns,
    sections,
    fields,
    palette,
    font,
    fontSize,
    leading,
    intensity,
    finish,
  } = wikiBaseStyle(input);
  return {
    ...(finish && { finish }),
    color,
    symbol,
    frame,
    texture,
    compact,
    hideEmpty,
    order,
    ...(columns && { columns }),
    ...(palette && { palette }),
    ...(font && { font }),
    ...(fontSize && { fontSize }),
    ...(leading && { leading }),
    ...(intensity !== undefined && { intensity }),
    sections: wikiSections(
      Object.fromEntries(
        Object.entries(sections ?? {}).map(([k, { icon, color, spacing }]) => [
          k,
          { icon, color, spacing },
        ]),
      ),
    ),
    slots: fields.map(({ width, icon, groupIcon }) => ({
      ...(width && { width }),
      ...(icon && { icon }),
      ...(groupIcon && { groupIcon }),
    })),
  };
}
export type WikiAppearanceData = ReturnType<typeof appearanceOf>;
export function readAppearance(input: unknown) {
  if (
    !input ||
    typeof input !== "object" ||
    !("slots" in input) ||
    !Array.isArray(input.slots) ||
    input.slots.length > 30 ||
    !("frame" in input) ||
    typeof input.frame !== "string" ||
    !Object.hasOwn(frames, input.frame)
  )
    throw Error("Arquivo de aparência inválido.");
  return appearanceOf({
    ...input,
    fields: input.slots.map((slot) => ({
      label: "",
      value: "",
      icon: slot?.icon,
      width: slot?.width,
      groupIcon: slot?.groupIcon,
    })),
  });
}
export function resetAppearance(value: WikiStyle) {
  return wikiStyle({
    layouts: value.layouts,
    sounds: value.sounds,
    fields: value.fields.map(({ width, icon, groupIcon, ...field }) => field),
  });
}
export function applyAppearance(
  value: WikiStyle,
  input: unknown,
  template?: { id: string; version: number },
) {
  const { slots, sections, ...design } = readAppearance(input);
  for (const key of Object.keys(value.sections ?? {}) as (keyof Sections)[]) {
    const when = value.sections?.[key]?.when;
    if (when) sections[key] = { ...sections[key], when };
  }
  const { x, y, zoom, portraitX, portraitY, portraitZoom } = value;
  return wikiStyle({
    ...design,
    layouts: value.layouts,
    sounds: value.sounds,
    sections,
    x,
    y,
    zoom,
    portraitX,
    portraitY,
    portraitZoom,
    templateId: template?.id,
    templateVersion: template?.version,
    fields: resetAppearance(value).fields.map((field, i) => ({
      ...field,
      ...slots[i],
    })),
  });
}

export type AppearanceProperty =
  Exclude<keyof WikiAppearanceData, "finish"> | keyof Finish;

export function copyAppearance(
  target: WikiStyle,
  source: WikiAppearanceData,
  keys: AppearanceProperty[],
) {
  const design = appearanceOf(target);
  const selected = new Set<string>(keys);
  function merge(current: object, incoming: object) {
    return Object.fromEntries([
      ...Object.entries(current).filter(([key]) => !selected.has(key)),
      ...Object.entries(incoming).filter(([key]) => selected.has(key)),
    ]);
  }
  return applyAppearance(
    target,
    {
      ...merge(design, source),
      finish: merge(design.finish ?? {}, source.finish ?? {}),
    },
    target.templateId
      ? { id: target.templateId, version: target.templateVersion ?? 1 }
      : undefined,
  );
}

// WCAG relative luminance for normalized six-digit sRGB colors.
export function readableWikiInk(ink: string, paper: string) {
  function luminance(hex: string) {
    return (
      [0.2126, 0.7152, 0.0722].reduce((sum, weight, index) => {
        const channel =
          parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16) / 255;
        return (
          sum +
          weight *
            (channel <= 0.04045
              ? channel / 12.92
              : ((channel + 0.055) / 1.055) ** 2.4)
        );
      }, 0) + 0.05
    );
  }
  const a = luminance(ink),
    b = luminance(paper);
  if (Math.max(a, b) / Math.min(a, b) >= 4.5) return ink;
  return b / 0.05 >= 1.05 / b ? "#000000" : "#ffffff";
}
