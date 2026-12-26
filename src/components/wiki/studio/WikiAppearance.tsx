import { useState } from "react";
import { ArrowDown, ArrowUp, RotateCcw, Plus, Trash2 } from "lucide-react";
import {
  frames,
  textures,
  sectionNames,
  sectionKeys,
  wikiStyle,
  type WikiStyle,
} from "@/lib/wiki/wikiStyle";
import type { Kind, Article } from "./worldData";
import { EntityCoverHeader } from "./EntityCoverHeader";

const suggestions = {
  npc: [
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
export function WikiFields({
  kind,
  value,
  change,
}: {
  kind: Kind;
  value: WikiStyle;
  change?: (s: WikiStyle) => void;
}) {
  const { fields, hideEmpty } = value;
  const [label, setLabel] = useState("");
  if (!change)
    return fields.length ? (
      <dl className="wiki-attributes">
        {fields.map(
          (f, i) =>
            (!hideEmpty || f.value) && (
              <div key={i}>
                <dt>{f.label}</dt>
                <dd className="whitespace-pre-wrap">{f.value || "—"}</dd>
              </div>
            ),
        )}
      </dl>
    ) : null;
  return (
    <section className="space-y-3">
      <h3 className="studio-heading">Campos personalizados</h3>
      <p className="text-sm">
        Estes campos acompanham o registro quando revelado. Guarde informações
        privadas em Segredos.
      </p>
      {fields.map((f, i) => (
        <div className="flex items-end gap-2" key={i}>
          <label className="min-w-0 flex-1">
            {f.label}
            <textarea
              rows={2}
              maxLength={2000}
              value={f.value}
              onChange={(e) =>
                change({
                  ...value,
                  fields: fields.map((v, j) =>
                    i === j ? { ...v, value: e.target.value } : v,
                  ),
                })
              }
            />
          </label>
          <button
            type="button"
            aria-label={"Remover " + f.label}
            onClick={() =>
              change({ ...value, fields: fields.filter((_, j) => j !== i) })
            }
          >
            <Trash2 size={16} />
          </button>
        </div>
      ))}
      {fields.length < 30 ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (label.trim()) {
              change({
                ...value,
                fields: [...fields, { label: label.trim(), value: "" }],
              });
              setLabel("");
            }
          }}
          className="flex flex-wrap items-end gap-2"
        >
          <label className="min-w-0 flex-1">
            Novo campo
            <input
              list="wiki-suggestions"
              maxLength={60}
              placeholder="Escolha ou escreva"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
            />
          </label>
          <datalist id="wiki-suggestions">
            {suggestions[kind].map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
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
    </section>
  );
}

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
