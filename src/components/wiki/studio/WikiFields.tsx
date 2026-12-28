import { WikiGroupAccess } from "./WikiGroups";
import "./wikiAppearance.css";
import { useOptionalCampaign } from "@/components/providers/CampaignProvider";
import { templatesFor } from "./worldTemplates";
import { WikiExpiry } from "./WikiExpiry";
import { WikiCalculation, WikiFieldRules } from "./WikiFieldRules";
import { useEffect, useContext, useId, useMemo, useRef, useState } from "react";
import { ArrowDown, ArrowUp, GripVertical, Plus, Trash2 } from "lucide-react";
import {
  applyFieldPreset,
  fieldVisible,
  visibleWikiFields,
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
  creating?: boolean;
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
  creating,
  privateMode = false,
  players = [],
  presets = [],
  onPresets,
}: Props) {
  const world = useContext(WorldContext);
  const context = useOptionalCampaign();
  const scope = JSON.stringify([
    "wiki-columns",
    context?.campaign.id,
    context?.member.uid,
    context?.campaign.system,
    kind,
  ]);
  const favoriteScope =
    context && article && !preview && !change && !privateMode
      ? JSON.stringify(["wiki-field-favorites", scope, article.id])
      : "";
  const [preferred, setPreferred] = useState({
    scope: "",
    keys: [] as string[],
  });
  useEffect(() => {
    if (!favoriteScope) return;
    try {
      const raw = JSON.parse(localStorage.getItem(favoriteScope) ?? "[]");
      setPreferred({
        scope: favoriteScope,
        keys: Array.isArray(raw)
          ? raw.filter((k) => typeof k === "string").slice(0, 30)
          : [],
      });
    } catch {
      setPreferred({ scope: favoriteScope, keys: [] });
    }
  }, [favoriteScope]);
  const favorites = preferred.scope === favoriteScope ? preferred.keys : [];
  const [category, setCategory] = useState("");
  const [preference, setPreference] = useState({ scope: "", columns: "" });
  useEffect(() => {
    if (!context || preview || change || privateMode) return;
    try {
      const columns = localStorage.getItem(scope);
      if (columns && ["1", "2", "3"].includes(columns))
        setPreference({ scope, columns });
    } catch {
      /* Preferências locais são opcionais. */
    }
  }, [scope, !!context, !!change, preview, privateMode]);
  const personal =
    !preview && !privateMode && preference.scope === scope
      ? preference.columns
      : "";
  const columns = Number(personal) || value.columns;
  const columnOptions = [1, 2, 3].map((n) => (
    <option key={n} value={n}>
      {n} {n === 1 ? "coluna" : "colunas"}
    </option>
  ));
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
    const visible = visibleWikiFields(fields).filter(
      (f) =>
        !hideEmpty ||
        f.value ||
        (f.type === "checklist" && fieldOptions(f).length),
    );
    const keyOf = (f: WikiField) => JSON.stringify([f.group, f.label, f.type]);
    const starred = (f: WikiField) => favorites.includes(keyOf(f));
    const groups = fieldGroups(visible);
    if (favorites.length) {
      // Reorder whole groups so favorites never split a collapsible section.
      groups.sort(
        (a, b) => Number(b.items.some(starred)) - Number(a.items.some(starred)),
      );
      for (const group of groups)
        group.items.sort((a, b) => Number(starred(b)) - Number(starred(a)));
    }
    return (
      <>
        {visible.length > 0 && context && !preview && !privateMode && (
          <details className="text-sm">
            <summary className="min-h-11 cursor-pointer py-2">
              Minha leitura
            </summary>
            <label>
              Colunas neste dispositivo
              <select
                className="input-dark"
                value={personal}
                onChange={(e) => {
                  const columns = e.target.value;
                  setPreference({ scope, columns });
                  try {
                    localStorage.setItem(scope, columns);
                  } catch {
                    /* Mantém a escolha até sair. */
                  }
                }}
              >
                <option value="">Seguir a campanha</option>
                {columnOptions}
              </select>
            </label>
            {favoriteScope && (
              <fieldset>
                <legend>Campos favoritos neste dispositivo</legend>
                {[...new Map(visible.map((f) => [keyOf(f), f])).entries()].map(
                  ([key, f]) => (
                    <label
                      key={key}
                      className="flex items-center gap-2 min-h-11 [overflow-wrap:anywhere]"
                    >
                      <input
                        type="checkbox"
                        checked={starred(f)}
                        onChange={(e) => {
                          const keys = e.target.checked
                            ? [key, ...favorites].slice(0, 30)
                            : favorites.filter((k) => k !== key);
                          setPreferred({ scope: favoriteScope, keys });
                          try {
                            localStorage.setItem(
                              favoriteScope,
                              JSON.stringify(keys),
                            );
                          } catch {
                            /* Somente nesta leitura. */
                          }
                        }}
                      />
                      {f.group && f.group + " · "}
                      {f.label}
                    </label>
                  ),
                )}
              </fieldset>
            )}
          </details>
        )}
        {groups.map(({ name, items }, i) => {
          const count = columns ?? (items.some((f) => f.width) ? 3 : undefined);
          const list = (
            <div
              key={JSON.stringify([article?.id, i])}
              className="wiki-field-grid"
            >
              <dl className="wiki-attributes" data-count={count}>
                {items.map((field, j) => (
                  <div
                    key={JSON.stringify([keyOf(field), j])}
                    data-width={field.width}
                  >
                    <dt>
                      {starred(field) && (
                        <span aria-label="Favorito pessoal">♥ </span>
                      )}
                      {field.pinned && <span aria-label="Fixado">★ </span>}
                      {field.icon && <span aria-hidden>{field.icon} </span>}
                      {field.label}
                    </dt>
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
            </div>
          );
          return name ? (
            <details key={JSON.stringify([article?.id, name, i])} open>
              <summary className="min-h-11 cursor-pointer font-display [overflow-wrap:anywhere]">
                {items.find((f) => f.groupIcon)?.groupIcon} {name} ·{" "}
                {items.length}
              </summary>
              {list}
            </details>
          ) : (
            list
          );
        })}
      </>
    );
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
  const options = Object.entries(wikiFieldTypes)
    .filter(([key]) => !privateMode || key !== "formula")
    .map(([key, text]) => (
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
          : "Mesmo ocultos por uma condição, os campos públicos acompanham o registro revelado. Guarde informações privadas em Segredos."}
      </p>
      {!privateMode && !creating && (
        <label>
          Colunas na leitura
          <select
            className="input-dark"
            value={value.columns ?? ""}
            onChange={(e) =>
              change(
                wikiStyle({
                  ...value,
                  columns: Number(e.target.value) || undefined,
                }),
              )
            }
          >
            <option value="">Automático</option>
            {columnOptions}
          </select>
        </label>
      )}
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
                {field.required && " · obrigatório"}
                {field.pinned && " · fixado"}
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
            {!fieldVisible(field, fields) ? (
              <small>Oculto na leitura pela condição deste campo.</small>
            ) : field.type === "formula" ? (
              <WikiCalculation field={field} fields={fields} patch={patch} />
            ) : (
              <WikiFieldValue
                field={field}
                article={article}
                targets={published}
                patch={patch}
              />
            )}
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
                          defaultValue: undefined,
                          required: false,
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
                <label>
                  Largura
                  <select
                    className="input-dark"
                    value={field.width ?? 1}
                    onChange={(e) => patch({ width: Number(e.target.value) })}
                  >
                    {columnOptions}
                  </select>
                </label>
                <label>
                  Ícone do campo
                  <input
                    className="input-dark"
                    value={field.icon ?? ""}
                    maxLength={12}
                    onChange={(e) => patch({ icon: e.target.value })}
                  />
                </label>
                {field.group && (
                  <label>
                    Ícone do grupo
                    <input
                      className="input-dark"
                      value={field.groupIcon ?? ""}
                      maxLength={12}
                      onChange={(e) =>
                        update(
                          fields.map((f) =>
                            f.group === field.group
                              ? { ...f, groupIcon: e.target.value }
                              : f,
                          ),
                        )
                      }
                    />
                  </label>
                )}
              </div>
              <small>
                Campos vizinhos do mesmo grupo aparecem juntos na leitura.
              </small>
              <WikiFieldRules
                field={field}
                fields={fields}
                patch={patch}
                privateMode={privateMode}
              />
            </details>
            {privateMode && (
              <details>
                <summary className="min-h-11 cursor-pointer py-2 text-sm">
                  {audience.length
                    ? "Mestre e " + audience.length + " participante(s)"
                    : "Só o Mestre"}
                </summary>
                {audience.length > 0 && (
                  <>
                    <WikiExpiry
                      value={field.expiresAt}
                      onChange={(expiresAt) => patch({ expiresAt })}
                    />
                    <button
                      type="button"
                      className="world-shortcut"
                      onClick={() => patch({ recipients: [] })}
                    >
                      Revogar todos os acessos
                    </button>
                  </>
                )}
                <WikiGroupAccess
                  players={players}
                  onSelect={(uids) =>
                    patch({
                      recipients: Array.from(new Set([...audience, ...uids])),
                    })
                  }
                />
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
      {!creating &&
        (fields.length < 30 ? (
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
              {Array.from(
                new Set([...suggestions[kind], ...campaignFields]),
              ).map((s) => (
                <option key={s} value={s} />
              ))}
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
        ))}
      {!privateMode && (onPresets || presets.length > 0) && (
        <details>
          <summary className="min-h-11 cursor-pointer py-2">
            Modelos de campos da campanha
          </summary>
          <p className="text-sm">
            Herdam as colunas, seções, regras e valores iniciais. Os valores
            preenchidos ficam de fora. Para derivar um modelo, adicione a base,
            ajuste e salve com outro nome.
          </p>
          {presets.map((p, i) => (
            <div className="flex items-center gap-2" key={i}>
              <button
                type="button"
                className="world-shortcut flex-1"
                disabled={fields.length + p.fields.length > 30}
                onClick={() => change(applyFieldPreset(value, p))}
              >
                Adicionar {p.title} · {p.fields.length}
                {p.category && " · " + p.category}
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
              {context && kind === "npc" && (
                <label className="min-w-0 flex-auto">
                  Aplicar ao criar NPC
                  <select
                    className="input-dark"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="">Somente manual</option>
                    {templatesFor(
                      context.campaign.system ?? "vtm_v5",
                      "npc",
                    ).map((t) => (
                      <option
                        key={t.title}
                        disabled={presets.some((p) => p.category === t.title)}
                        value={t.title}
                      >
                        {t.title}
                      </option>
                    ))}
                  </select>
                </label>
              )}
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
                    {
                      title: title.trim(),
                      fields: presetFields(fields),
                      ...(category && { category }),
                      ...(value.columns && { columns: value.columns }),
                      ...(value.sections && { sections: value.sections }),
                    },
                  ]);
                  setTitle("");
                  setCategory("");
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
