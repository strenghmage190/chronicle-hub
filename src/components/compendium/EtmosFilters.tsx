import { grades } from "@/lib/systems/etmos";
import { useRef } from "react";
import { RotateCcw, Search, X } from "lucide-react";
import type { OriginFilter } from "@/lib/compendium/merge";
import type { CompendiumItem } from "@/lib/compendium/schema";

const groups = [
  ["Personagem", ["Origem", "Atributo", "Manuscrito", "Rudimento", "Proeza"]],
  ["Habilidades", ["Prática", "Teórica"]],
  ["Grimório", ["Magia", "Função", "Objeto", "Característica", "Complemento", "Encantamento"]],
  ["Bestiário", ["Familiar", "Criatura", "Aptidão", "Ataque", "Orador"]],
] as const;
const known = new Set<string>(groups.flatMap(([, names]) => [...names]));
const labels: Record<string, string> = {
  Origem: "Origens",
  Atributo: "Atributos",
  Prática: "Práticas",
  Teórica: "Teóricas",
  Magia: "Magias",
  Função: "Funções",
  Objeto: "Objetos",
  Característica: "Características",
  Complemento: "Complementos",
  Encantamento: "Encantamentos",
  Familiar: "Familiares",
  Criatura: "Criaturas",
  Aptidão: "Aptidões",
  Ataque: "Ataques",
  Orador: "Oradores",
  Manuscrito: "Manuscritos",
  Rudimento: "Rudimentos",
  Proeza: "Proezas",
  Arma: "Armas",
};
const selectStyle =
  "input-dark min-h-11 min-w-0 w-full rounded-[var(--radius-control)] px-1.5 text-sm focus-visible:outline-2 focus-visible:outline-[var(--accent)]";
type Props = {
  query: string;
  category: string;
  origin: OriginFilter;
  detail: string;
  level: string;
  counts: Map<string, number>;
  items: CompendiumItem[];
  total: number;
  onSearch: (value: string) => void;
  onCategory: (value: string) => void;
  onOrigin: (value: OriginFilter) => void;
  onDetail: (value: string) => void;
  onLevel: (value: string) => void;
  onClear: () => void;
};

function Facet({
  label,
  values,
  value,
  onChange,
}: {
  label: string;
  values: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  const options = [...new Set([...values, value].filter(Boolean))];
  if (!options.length) return null;
  options.sort((a, b) =>
    label === "Complexidade"
      ? grades.indexOf(a) - grades.indexOf(b)
      : a.localeCompare(b, "pt-BR", { numeric: true }),
  );
  return (
    <label className="flex min-w-0 items-center gap-2 text-xs">
      <span className="shrink-0">{label}</span>
      <select
        aria-label={label}
        className={selectStyle}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">Sem restrição</option>
        {options.map((name) => (
          <option key={name}>{name}</option>
        ))}
      </select>
    </label>
  );
}

export function EtmosFilters(props: Props) {
  const { query, category, origin, detail, level, counts, items, total } = props;
  const searchInput = useRef<HTMLInputElement>(null);
  const active = Boolean(query || category !== "Todas" || origin !== "todos" || detail || level);
  const available = new Set([...counts.keys(), category, "Arma"]);
  const other = [...available].filter((name) => name !== "Todas" && !known.has(name));
  const group = (title: string, names: readonly string[]) => {
    return names.length ? (
      <optgroup label={title} key={title}>
        {names.map((name) => (
          <option value={name} key={name}>
            {Object.hasOwn(labels, name) ? labels[name] : name} ({counts.get(name) ?? 0})
          </option>
        ))}
      </optgroup>
    ) : null;
  };
  return (
    <div className="shrink-0 space-y-2 border-b border-[var(--border)] px-3 pb-3 pt-1 font-sans">
      <div className="flex min-h-11 items-center gap-2">
        <h2 className="font-display text-xl">Acervo</h2>
        <span role="status" className="font-mono-num text-xs text-[var(--accent-muted)]">
          {total} {total === 1 ? "entrada" : "entradas"}
        </span>
        {active && (
          <button
            type="button"
            onClick={() => {
              props.onClear();
              searchInput.current?.focus();
            }}
            className="ml-auto flex min-h-11 items-center gap-1 text-xs hover:underline"
          >
            <RotateCcw size={14} aria-hidden />
            Limpar tudo
          </button>
        )}
      </div>
      <div className="input-dark flex min-h-11 items-center gap-2 rounded-[var(--radius-control)] pl-3 focus-within:outline-2 focus-within:outline-[var(--accent)]">
        <Search size={16} aria-hidden />
        <input
          ref={searchInput}
          aria-label="Buscar no acervo"
          placeholder="Buscar nome, frase ou efeito"
          className="min-h-11 min-w-0 flex-1 bg-transparent text-sm outline-none"
          value={query}
          onChange={(event) => props.onSearch(event.target.value)}
        />
        {query && (
          <button
            type="button"
            aria-label="Limpar busca"
            className="grid size-11 place-items-center"
            onClick={() => {
              props.onSearch("");
              searchInput.current?.focus();
            }}
          >
            <X size={16} />
          </button>
        )}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_6.75rem] gap-2">
        <select
          aria-label="Categoria"
          className={selectStyle}
          value={category}
          onChange={(event) => props.onCategory(event.target.value)}
        >
          <option value="Todas">Categorias</option>
          {groups.map(([title, names]) => group(title, names))}
          {group("Outras categorias", other)}
        </select>
        <select
          aria-label="Fonte"
          className={selectStyle}
          value={origin}
          onChange={(event) => props.onOrigin(event.target.value as OriginFilter)}
        >
          <option value="todos">Fontes</option>
          <option value="oficial">Oficial</option>
          <option value="homebrew">Homebrew</option>
        </select>
      </div>
      {category !== "Todas" && (
        <>
          <Facet
            label={category === "Origem" ? "Mundo" : category === "Magia" ? "Complexidade" : "Subcategoria"}
            values={items.map((item) => item.subcategoria)}
            value={detail}
            onChange={props.onDetail}
          />
          <Facet
            label={category === "Encantamento" ? "Preparo" : "Nível"}
            values={items.map((item) => item.nivelOuCirculo)}
            value={level}
            onChange={props.onLevel}
          />
        </>
      )}
    </div>
  );
}
