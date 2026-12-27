import { useOptionalCampaign } from "@/components/providers/CampaignProvider";
import { WorldContext } from "./worldData";
import {
  WikiAppearanceFinish,
  WikiAppearanceLayouts,
} from "./WikiAppearanceFinish";
import { useRef, useState, useContext } from "react";
import { WikiAppearanceModels } from "./WikiAppearanceModels";
import { WorldNarrative } from "./WorldNarrative";
import { WikiFields } from "./WikiFields";
import { ArrowDown, ArrowUp, RotateCcw, GripVertical } from "lucide-react";
import {
  frames,
  textures,
  sectionNames,
  sectionKeys,
  resetAppearance,
  wikiStyle,
  fonts,
  type WikiField,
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
  const context = useOptionalCampaign();
  const world = useContext(WorldContext);
  const [before, setBefore] = useState(false);
  const saved = world?.articles[kind].find((item) => item.id === a.id);
  const previewArticle = before && saved ? saved : a;
  const previewStyle = before && saved ? wikiStyle(saved.wikiStyle) : value;
  const [width, setWidth] = useState(375);
  const drag = useRef<number | null>(null);
  const sources = value.fields.filter(
    (f) =>
      f.label &&
      !f.when &&
      f.type !== "formula" &&
      value.fields.filter((other) => other.label === f.label).length === 1,
  );
  const update = (p: Partial<WikiStyle>) =>
    change(wikiStyle({ ...value, ...p }));
  const order = Array.from(
    new Set([...value.order, ...sectionKeys[kind]]),
  ).filter((k) =>
    sectionKeys[kind].includes(k),
  ) as (keyof typeof sectionNames)[];
  function move(i: number, d: number) {
    if (!order[i + d]) return;
    const next = [...order];
    next.splice(i + d, 0, ...next.splice(i, 1));
    update({ order: next });
  }
  return (
    <div className="grid grid-cols-1 min-w-0 gap-5 @container/appearance">
      <div className="grid min-w-0 gap-5 @min-[42rem]/appearance:grid-cols-2">
        <div className="min-w-0 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <label>
              Cor de destaque
              <input
                className="input-dark"
                type="color"
                value={value.color || "#88775a"}
                onChange={(e) => update({ color: e.target.value })}
              />
            </label>
            <label>
              Símbolo
              <input
                className="input-dark"
                maxLength={12}
                placeholder="Iniciais ou glifo"
                value={value.symbol}
                onChange={(e) => update({ symbol: e.target.value })}
              />
            </label>
            {(["frame", "texture"] as const).map((key) => (
              <label key={key}>
                {key === "frame" ? "Moldura" : "Textura do conteúdo"}
                <select
                  className="input-dark"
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
            <label>
              Intensidade (%)
              <input
                type="number"
                min={0}
                max={100}
                className="input-dark"
                value={value.intensity ?? 100}
                onChange={(e) =>
                  update({
                    intensity: Math.max(
                      0,
                      Math.min(100, Number(e.target.value)),
                    ),
                  })
                }
              />
            </label>
            <label>
              Fonte
              <select
                className="input-dark"
                value={value.font ?? "theme"}
                onChange={(e) => update({ font: e.target.value })}
              >
                {Object.entries(fonts).map(([key, title]) => (
                  <option key={key} value={key}>
                    {title}
                  </option>
                ))}
              </select>
            </label>
            {(["fontSize", "leading"] as const).map((key) => (
              <label key={key}>
                {key === "fontSize" ? "Tamanho (px)" : "Entrelinha (%)"}
                <select
                  className="input-dark"
                  value={value[key] ?? ""}
                  onChange={(e) =>
                    update({ [key]: Number(e.target.value) || undefined })
                  }
                >
                  <option value="">Do sistema</option>
                  {(key === "fontSize"
                    ? [14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24]
                    : [120, 130, 140, 150, 160, 170, 180, 190, 200]
                  ).map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
            ))}
            {(["paper", "ink"] as const).map((key) => (
              <label key={key}>
                {key === "paper" ? "Fundo da página" : "Tinta"}
                <input
                  className="input-dark"
                  type="color"
                  value={
                    value.palette?.[key] ??
                    (key === "paper" ? "#19181a" : "#f3ede2")
                  }
                  onChange={(e) =>
                    update({
                      palette: {
                        paper: "#19181a",
                        ink: "#f3ede2",
                        ...value.palette,
                        [key]: e.target.value,
                      },
                    })
                  }
                />
              </label>
            ))}
          </div>
          {value.palette && (
            <button
              type="button"
              className="world-shortcut"
              onClick={() =>
                update({
                  palette: undefined,
                  finish: {
                    ...value.finish,
                    contrast: undefined,
                    title: undefined,
                    subtitle: undefined,
                    highlight: undefined,
                  },
                })
              }
            >
              Usar cores do sistema
            </button>
          )}
          <WikiAppearanceFinish value={value} update={update} />
          <WikiAppearanceLayouts
            key={JSON.stringify([
              "layouts",
              context?.campaign.id,
              context?.member.uid,
              kind,
              a.id,
            ])}
            value={value}
            change={change}
            id={a.id}
            kind={kind}
          />
          {context?.isStoryteller && (
            <WikiAppearanceModels
              key={JSON.stringify([
                context.campaign.id,
                context.member.uid,
                kind,
                a.id,
              ])}
              article={a}
              kind={kind}
              value={value}
              change={change}
            />
          )}
        </div>
        <div className="min-w-0 space-y-3">
          <h3 className="studio-heading">Ordem da narrativa</h3>
          <p className="text-sm">
            Arraste os blocos ou use as setas. Condições mudam a leitura, sem
            restringir o acesso aos dados.
          </p>
          {order.map((k, i) => {
            const section = value.sections?.[k];
            const decorate = (patch: {
              icon?: string;
              spacing?: number;
              color?: string;
              when?: WikiField["when"];
            }) =>
              update({
                sections: { ...value.sections, [k]: { ...section, ...patch } },
              });
            return (
              <div
                key={k}
                onDragOver={(e) => {
                  if (drag.current !== null) {
                    e.preventDefault();
                    e.currentTarget.dataset.over = "true";
                  }
                }}
                onDragLeave={(e) => {
                  delete e.currentTarget.dataset.over;
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  delete e.currentTarget.dataset.over;
                  if (drag.current !== null)
                    move(drag.current, i - drag.current);
                  drag.current = null;
                }}
                className="flex flex-wrap items-center gap-1 border-b border-[var(--border)]"
              >
                <span
                  className="flex flex-1 items-center gap-1 cursor-grab"
                  draggable
                  onDragStart={(e) => {
                    drag.current = i;
                    e.dataTransfer.setData("text/plain", k);
                  }}
                  onDragEnd={() => {
                    drag.current = null;
                  }}
                >
                  <GripVertical size={16} />
                  {sectionNames[k]}
                </span>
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
                    aria-label={
                      (d < 0 ? "Subir " : "Descer ") + sectionNames[k]
                    }
                    onClick={() => move(i, d)}
                  >
                    {d < 0 ? <ArrowUp size={16} /> : <ArrowDown size={16} />}
                  </button>
                ))}
                <label className="flex items-center gap-2 w-full text-sm">
                  Espaço após {sectionNames[k]} (px)
                  <input
                    className="input-dark min-h-11 max-w-24"
                    type="number"
                    min={0}
                    max={64}
                    placeholder="Padrão"
                    value={section?.spacing ?? ""}
                    onChange={(e) =>
                      decorate({
                        spacing:
                          e.target.value === ""
                            ? undefined
                            : Number(e.target.value),
                      })
                    }
                  />
                </label>
                {(sources.length > 0 || section?.when) && (
                  <details className="w-full">
                    <summary className="cursor-pointer min-h-11 py-2 text-sm">
                      {section?.when
                        ? "Mostrar se " +
                          section.when.field +
                          " = " +
                          section.when.equals
                        : "Mostrar sempre"}
                    </summary>
                    <label>
                      Condição de {sectionNames[k]}
                      <select
                        className="input-dark"
                        value={section?.when?.field ?? ""}
                        onChange={(e) =>
                          decorate({
                            when: e.target.value
                              ? { field: e.target.value, equals: "" }
                              : undefined,
                          })
                        }
                      >
                        <option value="">Sempre</option>
                        {section?.when &&
                          !sources.some(
                            (f) => f.label === section.when?.field,
                          ) && (
                            <option value={section.when.field}>
                              Campo indisponível
                            </option>
                          )}
                        {sources.map((f) => (
                          <option key={f.label}>{f.label}</option>
                        ))}
                      </select>
                    </label>
                    {section?.when && (
                      <label>
                        Valor esperado
                        <input
                          className="input-dark"
                          value={section.when.equals}
                          maxLength={200}
                          onChange={(e) =>
                            decorate({
                              when: {
                                field: section.when!.field,
                                equals: e.target.value,
                              },
                            })
                          }
                        />
                      </label>
                    )}
                  </details>
                )}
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
            onClick={() => change(resetAppearance(value))}
          >
            <RotateCcw size={16} />
            Restaurar aparência
          </button>
        </div>
      </div>
      <div>
        <h3 className="studio-heading">Prévia da leitura</h3>
        <div className="flex flex-wrap gap-2 mb-3">
          {saved &&
            ["Antes", "Depois"].map((label, i) => (
              <button
                type="button"
                key={label}
                aria-pressed={before === (i === 0)}
                className="world-choice min-h-11"
                onClick={() => setBefore(i === 0)}
              >
                {label}
              </button>
            ))}
          {["Celular", "Tablet", "Desktop"].map((name, index) => {
            const size = [375, 768, 1280][index];
            return (
              <button
                type="button"
                key={size}
                className="world-choice"
                aria-pressed={width === size}
                onClick={() => setWidth(size)}
              >
                {name} · {size} px
              </button>
            );
          })}
        </div>
        <div
          className="chronicle-scroll overflow-auto max-h-[50dvh] border border-[var(--border)]"
          role="region"
          aria-label="Prévia em tamanho real"
          tabIndex={0}
        >
          <div className="space-y-4 mx-auto p-3" style={{ width }} inert>
            <WikiFraming
              kind={kind}
              article={previewArticle}
              value={previewStyle}
              change={change}
              preview
            />
            <WikiFields
              article={previewArticle}
              kind={kind}
              value={previewStyle}
              preview
            />
            <WorldNarrative
              preview
              article={{ ...previewArticle, wikiStyle: previewStyle }}
              kind={kind}
              edit={false}
              gm={false}
              change={() => {}}
              targets={[]}
              system={context?.campaign.system ?? "generic"}
              sectionOrder={previewStyle.order}
              hideEmpty={previewStyle.hideEmpty}
            />
          </div>
        </div>
      </div>
      <WikiFraming kind={kind} article={a} value={value} change={change} />
    </div>
  );
}
