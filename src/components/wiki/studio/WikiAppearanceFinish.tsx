import { useContext, useState } from "react";
import {
  appearanceOf,
  applyAppearance,
  copyAppearance,
  finishChoices,
  type AppearanceProperty,
  type WikiStyle,
} from "@/lib/wiki/wikiStyle";
import { WorldContext, type Kind } from "./worldData";

const labels = {
  header: "Cabeçalho",
  headerTexture: "Textura da capa",
  separator: "Separador",
  border: "Borda da página",
  shadow: "Sombra",
  table: "Tabelas",
  quote: "Citações",
  document: "Documentos",
};
const colors = {
  title: "Títulos",
  subtitle: "Subtítulos",
  highlight: "Destaques",
};
const properties: Record<AppearanceProperty, string> = {
  color: "Cor de destaque",
  symbol: "Símbolo",
  palette: "Papel e tinta",
  frame: "Moldura",
  texture: "Textura do conteúdo",
  intensity: "Intensidade",
  font: "Fonte",
  fontSize: "Tamanho",
  leading: "Entrelinha",
  order: "Ordem",
  sections: "Seções",
  columns: "Colunas",
  compact: "Capa compacta",
  hideEmpty: "Ocultar vazios",
  slots: "Ícones e larguras",
  ...labels,
  ...colors,
  opacity: "Opacidade",
  contrast: "Contraste automático",
};

export function WikiAppearanceFinish({
  value,
  update,
}: {
  value: WikiStyle;
  update: (patch: Partial<WikiStyle>) => void;
}) {
  const finish = value.finish ?? {};
  const patch = (next: WikiStyle["finish"]) =>
    update({ finish: { ...finish, ...next } });
  return (
    <details className="border-t border-[var(--border)]">
      <summary className="cursor-pointer min-h-11 py-2">
        Cabeçalho e acabamento
      </summary>
      <div className="grid grid-cols-1 @min-[21rem]/appearance:grid-cols-2 gap-3">
        {(Object.keys(labels) as (keyof typeof labels)[]).map((key) => (
          <label key={key}>
            {labels[key]}
            <select
              className="input-dark w-full min-h-11"
              value={finish[key] ?? ""}
              onChange={(e) => patch({ [key]: e.target.value })}
            >
              <option value="">
                {key === "header"
                  ? "Da categoria"
                  : key === "headerTexture"
                    ? "Igual ao conteúdo"
                    : "Do sistema"}
              </option>
              {Object.entries(finishChoices[key]).map(([option, label]) => (
                <option key={option} value={option}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        ))}
        {(Object.keys(colors) as (keyof typeof colors)[]).map((key) => (
          <label key={key}>
            {colors[key]}
            <input
              type="color"
              className="input-dark w-full min-h-11"
              value={finish[key] ?? value.palette?.ink ?? "#f3ede2"}
              onChange={(e) => patch({ [key]: e.target.value })}
            />
          </label>
        ))}
        <label>
          Opacidade do papel (%)
          <input
            type="number"
            className="input-dark min-h-11"
            min={0}
            max={100}
            placeholder="Do sistema"
            value={finish.opacity ?? ""}
            onChange={(e) =>
              patch({
                opacity:
                  e.target.value === "" ? undefined : Number(e.target.value),
              })
            }
          />
        </label>
      </div>
      <label className="flex gap-2 items-center min-h-11">
        <input
          type="checkbox"
          checked={finish.contrast ?? false}
          onChange={(e) =>
            update({
              finish: { ...finish, contrast: e.target.checked },
              palette: value.palette ?? { paper: "#19181a", ink: "#f3ede2" },
            })
          }
        />
        Contraste automático com a cor do papel
      </label>
      {value.finish && (
        <button
          type="button"
          className="world-shortcut min-h-11"
          onClick={() => update({ finish: undefined })}
        >
          Restaurar acabamento
        </button>
      )}
    </details>
  );
}

export function WikiAppearanceLayouts({
  value,
  change,
  kind,
  id,
}: {
  value: WikiStyle;
  change: (next: WikiStyle) => void;
  kind: Kind;
  id: string;
}) {
  const world = useContext(WorldContext);
  const [name, setName] = useState("");
  const [from, setFrom] = useState("");
  const [keys, setKeys] = useState<AppearanceProperty[]>([]);
  const layouts = value.layouts ?? [];
  const sources =
    world?.articles[kind].filter((item) => item.id !== id && item.wikiStyle) ??
    [];
  const source = sources.find((item) => item.id === from);
  const save = (next: typeof layouts) => change({ ...value, layouts: next });
  return (
    <details className="border-t border-[var(--border)]">
      <summary className="cursor-pointer min-h-11 py-2">
        Layouts do registro · {layouts.length}/4
      </summary>
      <p className="text-sm">
        Os layouts guardam apenas a aparência. Os nomes ficam visíveis com o
        registro.
      </p>
      {layouts.map(({ title, design }, i) => (
        <div key={i} className="flex flex-wrap gap-2 items-center">
          <strong className="flex-1 min-w-0 [overflow-wrap:anywhere]">
            {title}
          </strong>
          <button
            type="button"
            className="world-shortcut min-h-11"
            onClick={() => change(applyAppearance(value, design))}
          >
            Aplicar
          </button>
          <button
            type="button"
            className="world-shortcut min-h-11"
            onClick={() => save(layouts.filter((_, j) => i !== j))}
          >
            Remover
          </button>
        </div>
      ))}
      {layouts.length < 4 && (
        <div className="flex flex-wrap gap-2 items-end">
          <label className="flex-1 min-w-0">
            Nome do layout
            <input
              className="input-dark min-h-11"
              maxLength={48}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <button
            type="button"
            className="world-shortcut min-h-11"
            disabled={
              !name.trim() || layouts.some((l) => l.title === name.trim())
            }
            onClick={() => {
              save([
                ...layouts,
                { title: name.trim(), design: appearanceOf(value) },
              ]);
              setName("");
            }}
          >
            Guardar layout atual
          </button>
        </div>
      )}
      {sources.length > 0 && (
        <fieldset className="mt-4 space-y-2">
          <label>
            Copiar aparência de outro registro
            <select
              className="input-dark w-full min-h-11"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
            >
              <option value="">Escolha um registro da categoria</option>
              {sources.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          {source && (
            <>
              <div className="grid grid-cols-2 gap-x-2">
                {(Object.keys(properties) as AppearanceProperty[]).map(
                  (key) => (
                    <label
                      key={key}
                      className="flex gap-2 min-h-11 items-center"
                    >
                      <input
                        type="checkbox"
                        checked={keys.includes(key)}
                        onChange={(e) =>
                          setKeys(
                            e.target.checked
                              ? [...keys, key]
                              : keys.filter((k) => k !== key),
                          )
                        }
                      />
                      {properties[key]}
                    </label>
                  ),
                )}
              </div>
              <button
                type="button"
                className="world-shortcut min-h-11"
                disabled={!keys.length}
                onClick={() =>
                  change(
                    copyAppearance(value, appearanceOf(source.wikiStyle), keys),
                  )
                }
              >
                Copiar propriedades marcadas
              </button>
            </>
          )}
        </fieldset>
      )}
    </details>
  );
}
