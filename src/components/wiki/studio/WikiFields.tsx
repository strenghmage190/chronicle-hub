import { useContext, useId, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, GripVertical, Plus, Trash2 } from "lucide-react";
import {
  fieldOptions,
  isWikiPicture,
  normalizeWikiFields,
  pictures,
  presetFields,
  wikiStyle,
  wikiFieldTypes,
  type WikiField,
  type WikiFieldType,
  type WikiFieldPreset,
  type WikiStyle,
} from "@/lib/wiki/wikiStyle";
import type { WikiMentionTarget } from "@/lib/wiki/mentions";
import { WorldContext, type Kind, type Article } from "./worldData";
import { WikiFieldValue } from "./WikiFieldValue";

const suggestions = {
  npc: [
    "Retrato alternativo",
    "Apelidos",
    "Nome verdadeiro",
    "Pronúncia",
    "Voz e gestos",
    "Objetivo imediato",
    "Objetivo de longo prazo",
    "Medos",
    "Desejos",
    "Fraquezas",
    "Última localização",
    "Relação com personagem",
    "Frases",
    "Aparições por sessão",
  ],
  faction: [
    "Bandeira",
    "Cores oficiais",
    "Hierarquia",
    "Cargos",
    "Recursos",
    "Influência",
    "Objetivos públicos",
    "Reputação",
    "Ideologia",
  ],
  location: [
    "Nível de perigo",
    "Estado atual",
    "Eventos",
    "Rumores",
    "Frequentadores",
    "Som ambiente",
    "Entradas",
    "Imagem diurna",
    "Imagem noturna",
    "Planta baixa",
  ],
};
export type FieldPlayer = { uid: string; displayName?: string | null };
type Props = {
  article?: Article;
  kind: Kind;
  value: WikiStyle;
  change?: (next: WikiStyle) => void;
  targets?: WikiMentionTarget[];
  preview?: boolean;
  privateMode?: boolean;
  players?: FieldPlayer[];
  presets?: WikiFieldPreset[];
  onPresets?: (next: WikiFieldPreset[]) => void;
};

function fieldGroups(fields: WikiField[]) {
  const groups: { name: string; items: WikiField[] }[] = [];
  for (const field of fields) {
    const name = field.group?.trim() || "";
    if (groups.at(-1)?.name !== name) groups.push({ name, items: [] });
    groups[groups.length - 1].items.push(field);
  }
  return groups;
}

export function WikiFields({
  article,
  kind,
  value,
  change,
  targets,
  preview,
  privateMode = false,
  players = [],
  presets = [],
  onPresets,
}: Props) {
  const world = useContext(WorldContext);
  const published = (targets ?? world?.targets ?? []).filter(
    (t) => t.published,
  );
  const id = useId(),
    drag = useRef<number | null>(null);
  const [label, setLabel] = useState(""),
    [type, setType] = useState<WikiFieldType | "">("");
  const [title, setTitle] = useState(""),
    [status, setStatus] = useState("");
  const { fields, hideEmpty } = value;
  const editing = !!change;
  const articles = world?.articles[kind];
  const campaignFields = useMemo(
    () =>
      editing
        ? (articles ?? []).flatMap((record) =>
            wikiStyle(record.wikiStyle).fields.map((f) => f.label),
          )
        : [],
    [editing, articles],
  );
  if (!change) {
    const visible = fields.filter(
      (f) =>
        !hideEmpty ||
        f.value ||
        (f.type === "checklist" && fieldOptions(f).length),
    );
    return fieldGroups(visible).map(({ name, items }, i) => {
      const list = (
        <dl className="wiki-attributes" key={i}>
          {items.map((field, j) => (
            <div key={j}>
              <dt>{field.label}</dt>
              <dd className="whitespace-pre-wrap">
                <WikiFieldValue
                  field={field}
                  article={article}
                  targets={published}
                  preview={preview}
                />
              </dd>
            </div>
          ))}
        </dl>
      );
      return name ? (
        <details key={i} open>
          <summary className="min-h-11 cursor-pointer font-display [overflow-wrap:anywhere]">
            {name} · {items.length}
          </summary>
          {list}
        </details>
      ) : (
        list
      );
    });
  }
  const update = (next: WikiField[]) =>
    change({ ...value, fields: normalizeWikiFields(next, privateMode) });
  function move(from: number, to: number) {
    if (from === to || !fields[from] || !fields[to]) return;
    const next = [...fields];
    next.splice(to, 0, ...next.splice(from, 1));
    update(next);
    setStatus(
      fields[from].label + " na posição " + (to + 1) + " de " + fields.length,
    );
    requestAnimationFrame(() =>
      document.getElementById(id + "-row-" + to)?.focus(),
    );
  }
  const options = Object.entries(wikiFieldTypes).map(([key, text]) => (
    <option key={key} value={key}>
      {text}
    </option>
  ));
  const labelType = pictures.has(label.trim()) ? "image" : "text";
  return (
    <section className="space-y-3">
      <h3 className="studio-heading">
        {privateMode ? "Campos restritos" : "Campos personalizados"} ·{" "}
        {fields.length}/30
      </h3>
      <p className="text-sm">
        {privateMode
          ? "Somente o Mestre e os jogadores marcados em cada campo terão acesso."
          : "O registro revelado inclui estes campos. Guarde informações privadas em Segredos."}
      </p>
      <p role="status" className="sr-only">
        {status}
      </p>
      {fields.map((field, i) => {
        const patch = (next: Partial<WikiField>) =>
          update(fields.map((f, j) => (j === i ? { ...f, ...next } : f)));
        const currentType = isWikiPicture(field)
          ? "image"
          : (field.type ?? "text");
        const audience = field.recipients ?? [];
        return (
          <fieldset
            key={i}
            id={id + "-row-" + i}
            tabIndex={-1}
            aria-label={"Campo " + (i + 1)}
            className="space-y-2 border-t border-[var(--border)] pt-2"
            onDragOver={(e) => {
              if (drag.current !== null) e.preventDefault();
            }}
            onDrop={(e) => {
              if (drag.current !== null) {
                e.preventDefault();
                move(drag.current, i);
                drag.current = null;
              }
            }}
          >
            <div className="flex flex-wrap items-center gap-1">
              <span
                draggable
                title="Arraste para reordenar"
                className="inline-flex min-h-11 min-w-11 cursor-grab items-center justify-center"
                onDragStart={(e) => {
                  drag.current = i;
                  e.dataTransfer.setData("application/x-wiki-field", String(i));
                  e.dataTransfer.effectAllowed = "move";
                }}
                onDragEnd={() => (drag.current = null)}
              >
                <GripVertical size={16} />
                {i + 1}
              </span>
              <strong className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                {field.label}
              </strong>
              <button
                type="button"
                aria-label={"Subir " + field.label}
                disabled={i === 0}
                onClick={() => move(i, i - 1)}
              >
                <ArrowUp size={16} />
              </button>
              <button
                type="button"
                aria-label={"Descer " + field.label}
                disabled={i === fields.length - 1}
                onClick={() => move(i, i + 1)}
              >
                <ArrowDown size={16} />
              </button>
              <button
                type="button"
                aria-label={"Remover " + field.label}
                onClick={() => update(fields.filter((_, j) => j !== i))}
              >
                <Trash2 size={16} />
              </button>
            </div>
            <WikiFieldValue
              field={field}
              article={article}
              targets={published}
              patch={patch}
            />
            <details>
              <summary className="min-h-11 cursor-pointer py-2 text-sm">
                {wikiFieldTypes[currentType]} ·{" "}
                {field.group || "Configurar campo"}
              </summary>
              <div className="grid gap-2 sm:grid-cols-3">
                <label>
                  Nome
                  <input
                    className="input-dark"
                    value={field.label}
                    maxLength={60}
                    onChange={(e) =>
                      patch({ label: e.target.value, type: currentType })
                    }
                  />
                </label>
                <label>
                  Tipo
                  <select
                    className="input-dark"
                    value={currentType}
                    onChange={(e) => {
                      if (
                        !field.value ||
                        window.confirm(
                          "Alterar o tipo limpa o valor deste campo. Continuar?",
                        )
                      )
                        patch({
                          type: e.target.value as WikiFieldType,
                          value: "",
                        });
                    }}
                  >
                    {options}
                  </select>
                </label>
                <label>
                  Grupo
                  <input
                    className="input-dark"
                    value={field.group || ""}
                    list={id + "groups"}
                    maxLength={60}
                    placeholder="Sem grupo"
                    onChange={(e) => patch({ group: e.target.value })}
                  />
                </label>
              </div>
              <small>
                Campos vizinhos do mesmo grupo aparecem juntos na leitura.
              </small>
            </details>
            {privateMode && (
              <details>
                <summary className="min-h-11 cursor-pointer py-2 text-sm">
                  {audience.length
                    ? "Mestre e " + audience.length + " participante(s)"
                    : "Só o Mestre"}
                </summary>
                {players.length === 0 && !audience.length && (
                  <p>Nenhum jogador disponível.</p>
                )}
                {Array.from(
                  new Set([...players.map((p) => p.uid), ...audience]),
                ).map((uid) => (
                  <label key={uid} className="flex min-h-11 items-center gap-2">
                    <input
                      type="checkbox"
                      checked={audience.includes(uid)}
                      onChange={(e) =>
                        patch({
                          recipients: e.target.checked
                            ? [...audience, uid]
                            : audience.filter((v) => v !== uid),
                        })
                      }
                    />
                    {players.find((p) => p.uid === uid)?.displayName ||
                      "Participante indisponível"}
                  </label>
                ))}
              </details>
            )}
          </fieldset>
        );
      })}
      <datalist id={id + "groups"}>
        {Array.from(new Set(fields.map((f) => f.group).filter(Boolean))).map(
          (g) => (
            <option key={g} value={g} />
          ),
        )}
      </datalist>
      {fields.length < 30 ? (
        <form
          className="flex flex-wrap items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!label.trim()) return;
            update([
              ...fields,
              {
                label: label.trim(),
                type: type || labelType,
                value: "",
                ...(privateMode ? { recipients: [] } : {}),
              },
            ]);
            setLabel("");
            setType("");
          }}
        >
          <label className="min-w-0 flex-[1_1_11rem]">
            Novo campo
            <input
              className="input-dark"
              list={id + "suggestions"}
              maxLength={60}
              placeholder="Escolha ou escreva"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
          </label>
          <datalist id={id + "suggestions"}>
            {Array.from(new Set([...suggestions[kind], ...campaignFields])).map(
              (s) => (
                <option key={s} value={s} />
              ),
            )}
          </datalist>
          <label className="min-w-0 flex-[1_1_10rem]">
            Formato
            <select
              className="input-dark"
              aria-label="Formato"
              value={type || labelType}
              onChange={(e) => setType(e.target.value as WikiFieldType)}
            >
              {options}
            </select>
          </label>
          <button
            type="submit"
            className="world-shortcut"
            disabled={!label.trim()}
          >
            <Plus size={16} />
            Adicionar
          </button>
        </form>
      ) : (
        <p>Limite de 30 campos atingido.</p>
      )}
      {!privateMode && (onPresets || presets.length > 0) && (
        <details>
          <summary className="min-h-11 cursor-pointer py-2">
            Modelos de campos da campanha
          </summary>
          <p className="text-sm">
            Incluem nomes, grupos, tipos e opções. Os valores ficam em branco.
          </p>
          {presets.map((p, i) => (
            <div className="flex items-center gap-2" key={i}>
              <button
                type="button"
                className="world-shortcut flex-1"
                disabled={fields.length + p.fields.length > 30}
                onClick={() => update([...fields, ...presetFields(p.fields)])}
              >
                Adicionar {p.title} · {p.fields.length}
              </button>
              {onPresets && (
                <button
                  type="button"
                  aria-label={"Excluir modelo " + p.title}
                  onClick={() => {
                    if (window.confirm("Excluir o modelo da campanha?"))
                      onPresets(presets.filter((_, j) => i !== j));
                  }}
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          ))}
          {presets.length >= 100 && <p>Limite de 100 modelos atingido.</p>}
          {onPresets && (
            <div className="flex flex-wrap items-end gap-2">
              <label className="flex-1">
                Nome do modelo
                <input
                  className="input-dark"
                  maxLength={60}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </label>
              <button
                type="button"
                className="world-shortcut"
                disabled={
                  !fields.length ||
                  presets.length >= 100 ||
                  !title.trim() ||
                  presets.some((p) => p.title === title.trim())
                }
                onClick={() => {
                  onPresets([
                    ...presets,
                    { title: title.trim(), fields: presetFields(fields) },
                  ]);
                  setTitle("");
                }}
              >
                Salvar modelo
              </button>
            </div>
          )}
        </details>
      )}
    </section>
  );
}
