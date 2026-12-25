import type { CampaignSystem } from "@/lib/systems/types";
import { useRef } from "react";
import { RotateCcw, Search, X } from "lucide-react";
import type { OriginFilter } from "@/lib/compendium/merge";
import type { refineCatalog } from "@/lib/compendium/catalogFilters";

type Group = [string, string[]];
const equipment: Group = ["Equipamento", ["Arma", "Proteção", "Item"]];
const groupsBySystem: Record<CampaignSystem, Group[]> = {
  vtm_v5: [
    ["Personagem", ["Clã", "Tipo de Predador", "Antecedente / Loresheet"]],
    ["Sangue", ["Disciplina", "Ritual / Cerimônia"]],
    equipment,
  ],
  vtm_v20: [
    ["Personagem", ["Clã", "Antecedente", "Qualidade", "Defeito"]],
    ["Sangue", ["Disciplina", "Ritual Taumatúrgico / Necromântico"]],
    equipment,
  ],
  ordem_paranormal: [
    ["Agentes", ["Agente", "Origem", "Classe", "Trilha", "Classe / Trilha", "Habilidade de trilha"]],
    [
      "Poderes",
      [
        "Poder de origem",
        "Poder de combatente",
        "Poder de especialista",
        "Poder de ocultista",
        "Poder de sobrevivente",
        "Poder geral",
      ],
    ],
    ["Outro Lado", ["Ritual", "Poder Paranormal", "Ameaça"]],
    ["Arsenal", ["Arma", "Proteção", "Equipamento"]],
    ["Missões", ["Tabela", "Tabela de missão", "Regra Oficial"]],
  ],
  assimilacao: [
    ["Infectado", ["Característica", "Regra Oficial"]],
    [
      "Assimilações",
      ["Assimilação Evolutiva", "Assimilação Adaptativa", "Assimilação Inoportuna", "Assimilação Singular"],
    ],
    equipment,
  ],
  beyonders: [equipment, ["Misticismo", ["Poder", "Ritual", "Artefato"]]],
  generic: [
    ["Personagem", ["Poder", "Habilidade", "Vantagem", "Desvantagem", "Magia / Ritual"]],
    ["Inventário", ["Arma", "Armadura", "Equipamento", "Consumível"]],
  ],
  etmos: [
    ["Personagem", ["Origem", "Atributo", "Manuscrito", "Rudimento", "Proeza"]],
    ["Habilidades", ["Prática", "Teórica"]],
    ["Grimório", ["Magia", "Função", "Objeto", "Característica", "Complemento", "Encantamento"]],
    ["Bestiário", ["Familiar", "Criatura", "Aptidão", "Ataque", "Orador"]],
  ],
};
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
  Proteção: "Proteções",
  Item: "Itens",
  "Assimilação Evolutiva": "Evolutivas ♥",
  "Assimilação Adaptativa": "Adaptativas ♦",
  "Assimilação Inoportuna": "Inoportunas ♠",
  "Assimilação Singular": "Singulares ♣",
  "Antecedente / Loresheet": "Antecedentes / Loresheets",
  "Ritual / Cerimônia": "Ritos e cerimônias",
  "Habilidade de trilha": "Habilidades de trilha",
  "Poder de combatente": "Combatente",
  "Poder de especialista": "Especialista",
  "Poder de ocultista": "Ocultista",
  "Poder de sobrevivente": "Sobrevivente",
  Disciplina: "Disciplinas",
  Clã: "Clãs",
  Ritual: "Rituais",
};
const selectStyle =
  "input-dark min-h-11 py-2 lg:min-h-9 lg:py-1.5 min-w-0 w-full rounded-[var(--radius-control)] px-2 text-sm lg:text-[13px] focus-visible:outline-2 focus-visible:outline-[var(--accent)]";
type Props = {
  query: string;
  category: string;
  origin: OriginFilter;
  system: CampaignSystem;
  categories: string[];
  collection: string;
  collections: string[];
  facets: ReturnType<typeof refineCatalog>["facets"];
  counts: Map<string, number>;
  total: number;
  onSearch: (value: string) => void;
  onCategory: (value: string) => void;
  onOrigin: (value: OriginFilter) => void;
  onFacet: (label: string, value: string) => void;
  onCollection: (value: string) => void;
  onClear: () => void;
};

export function CompendiumFilters(props: Props) {
  const { system, query, category, origin, counts, total, collection, collections, facets } = props;
  const searchInput = useRef<HTMLInputElement>(null);
  const active = Boolean(
    query || category !== "Todas" || origin !== "todos" || collection || facets.some((f) => f.value),
  );
  const groups = groupsBySystem[system];
  const categoryLabel = (name: string) => (Object.hasOwn(labels, name) ? labels[name] : name);
  const available = new Set([...props.categories, category, "Arma"]);
  const known = new Set(groups.flatMap(([, names]) => names));
  const other = [...available].filter((name) => name !== "Todas" && !known.has(name));
  const group = (title: string, members: string[]) => {
    const names = members.filter((name) => available.has(name));
    return names.length ? (
      <optgroup label={title} key={title}>
        {names.map((name) => (
          <option value={name} key={name}>
            {categoryLabel(name)} ({counts.get(name) ?? 0})
          </option>
        ))}
      </optgroup>
    ) : null;
  };
  return (
    <div className="chronicle-scroll shrink-0 space-y-2 lg:max-h-[66%] lg:overflow-y-auto border-b border-[var(--border)] px-3 pb-3 pt-1 font-sans">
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
          placeholder={system === "etmos" ? "Buscar nome, frase ou efeito" : "Buscar nome, tag ou regra"}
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
      <div
        className={`grid gap-2 ${categoryLabel(category).length > 18 ? "grid-cols-1" : "grid-cols-[minmax(0,1fr)_6.75rem]"}`}
      >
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
      {system === "ordem_paranormal" && origin !== "homebrew" && (
        <select
          className={selectStyle}
          aria-label="Coleção"
          value={collection}
          onChange={(event) => props.onCollection(event.target.value)}
        >
          <option value="">Todas as coleções</option>
          {collections.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      )}
      {facets.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          {facets.map(({ label, choices, value }) => {
            const wide = facets.length === 1 || value.length > 15 || label === "Publicação";
            return (
              <label
                key={label}
                className={`min-w-0 text-xs text-[var(--text-secondary)] ${wide ? "col-span-2 flex items-center gap-2" : ""}`}
              >
                <span className="block shrink-0 font-medium">{label}</span>
                <select
                  className={selectStyle}
                  aria-label={label}
                  value={value}
                  onChange={(event) => props.onFacet(label, event.target.value)}
                >
                  <option value="">Sem restrição</option>
                  {choices.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              </label>
            );
          })}
        </div>
      )}
    </div>
  );
}
