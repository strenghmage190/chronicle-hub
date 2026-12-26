import { ArrowDown, ArrowUp, RotateCcw } from "lucide-react";
import {
  frames,
  textures,
  sectionNames,
  sectionKeys,
  wikiStyle,
  type WikiStyle,
} from "@/lib/wiki/wikiStyle";
import { type Kind, type Article } from "./worldData";
import { WikiFraming } from "./WikiFraming";

export { WikiFields } from "./WikiFields";
export { pictures } from "@/lib/wiki/wikiStyle";
export function WikiAppearance({
  kind,
  a,
  value,
  change,
}: {
  kind: Kind;
  a: Article;
  value: WikiStyle;
  change: (s: WikiStyle) => void;
}) {
  const update = (p: Partial<WikiStyle>) => change({ ...value, ...p });
  const order = Array.from(
    new Set([...value.order, ...sectionKeys[kind]]),
  ).filter((k) =>
    sectionKeys[kind].includes(k),
  ) as (keyof typeof sectionNames)[];
  function move(i: number, d: number) {
    const next = [...order];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    update({ order: next });
  }
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div className="space-y-4">
        <WikiFraming article={a} value={value} change={change} />
        <div className="grid grid-cols-2 gap-3">
          <label>
            Cor de destaque
            <input
              type="color"
              value={value.color || "#88775a"}
              onChange={(e) => update({ color: e.target.value })}
            />
          </label>
          <label>
            Símbolo
            <input
              maxLength={12}
              placeholder="Iniciais ou glifo"
              value={value.symbol}
              onChange={(e) => update({ symbol: e.target.value })}
            />
          </label>
          {(["frame", "texture"] as const).map((key) => (
            <label key={key}>
              {key === "frame" ? "Moldura" : "Textura"}
              <select
                value={value[key]}
                onChange={(e) => update({ [key]: e.target.value })}
              >
                {Object.entries(key === "frame" ? frames : textures).map(
                  ([v, l]) => (
                    <option value={v} key={v}>
                      {l}
                    </option>
                  ),
                )}
              </select>
            </label>
          ))}
        </div>
      </div>
      <div className="space-y-3">
        <h3 className="studio-heading">Ordem da narrativa</h3>
        {order.map((k, i) => {
          const section = value.sections?.[k];
          const decorate = (patch: { icon?: string; color?: string }) =>
            update({
              sections: { ...value.sections, [k]: { ...section, ...patch } },
            });
          return (
            <div
              key={k}
              className="flex flex-wrap items-center gap-1 border-b border-[var(--border)]"
            >
              <span className="flex-1">{sectionNames[k]}</span>
              <input
                aria-label={"Ícone de " + sectionNames[k]}
                className="input-dark max-w-16"
                maxLength={12}
                placeholder="Glifo"
                value={section?.icon ?? ""}
                onChange={(e) => decorate({ icon: e.target.value })}
              />
              <input
                type="color"
                aria-label={"Cor de " + sectionNames[k]}
                className="min-h-11 max-w-12"
                value={section?.color || value.color || "#88775a"}
                onChange={(e) => decorate({ color: e.target.value })}
              />
              {[-1, 1].map((d) => (
                <button
                  type="button"
                  key={d}
                  disabled={!order[i + d]}
                  aria-label={(d < 0 ? "Subir " : "Descer ") + sectionNames[k]}
                  onClick={() => move(i, d)}
                >
                  {d < 0 ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
                </button>
              ))}
            </div>
          );
        })}
        <label className="block">
          <input
            type="checkbox"
            checked={value.compact}
            onChange={(e) => update({ compact: e.target.checked })}
          />{" "}
          Capa compacta
        </label>
        <label className="block">
          <input
            type="checkbox"
            checked={value.hideEmpty}
            onChange={(e) => update({ hideEmpty: e.target.checked })}
          />{" "}
          Ocultar seções vazias
        </label>
        <button
          type="button"
          className="world-shortcut"
          onClick={() =>
            change({ ...wikiStyle(undefined), fields: value.fields })
          }
        >
          <RotateCcw size={16} />
          Restaurar aparência
        </button>
      </div>
    </div>
  );
}
