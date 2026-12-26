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
import { EntityCoverHeader } from "./EntityCoverHeader";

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
  ).filter((k) => sectionKeys[kind].includes(k));
  function move(i: number, d: number) {
    const next = [...order];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    update({ order: next });
  }
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div className="space-y-4">
        <EntityCoverHeader
          avatarFallback={a.name}
          design={value}
          title={a.name}
          coverUrl={a.coverUrl}
          avatarUrl={a.avatarUrl ?? a.imageUrl ?? a.crestUrl}
          canEdit={false}
          editMode={false}
          onToggleEditMode={() => {}}
        />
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
        {(["x", "y", "zoom"] as const).map((k, i) => (
          <label key={k} className="flex items-center justify-between gap-2">
            {["Horizontal", "Vertical", "Zoom"][i]}
            <span className="flex items-center gap-2">
              <button
                type="button"
                aria-label={"Reduzir " + k}
                onClick={() =>
                  change(wikiStyle({ ...value, [k]: value[k] - 5 }))
                }
              >
                −
              </button>
              <output className="font-mono-num">{value[k]}%</output>
              <button
                type="button"
                aria-label={"Aumentar " + k}
                onClick={() =>
                  change(wikiStyle({ ...value, [k]: value[k] + 5 }))
                }
              >
                +
              </button>
            </span>
          </label>
        ))}
      </div>
      <div className="space-y-3">
        <h3 className="studio-heading">Ordem da narrativa</h3>
        {order.map((k, i) => (
          <div
            key={k}
            className="flex items-center border-b border-[var(--border)]"
          >
            <span className="flex-1">
              {sectionNames[k as keyof typeof sectionNames]}
            </span>
            {[-1, 1].map((d) => (
              <button
                type="button"
                key={d}
                disabled={!order[i + d]}
                aria-label={
                  (d < 0 ? "Subir " : "Descer ") +
                  sectionNames[k as keyof typeof sectionNames]
                }
                onClick={() => move(i, d)}
              >
                {d < 0 ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
              </button>
            ))}
          </div>
        ))}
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
