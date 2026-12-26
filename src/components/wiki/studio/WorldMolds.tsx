import { useRef, useState } from "react";
import {
  ChevronRight,
  Download,
  FolderOpen,
  History,
  Search,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { wikiSearchKey } from "@/lib/wiki/mentions";
import type { CampaignSystem } from "@/lib/systems/types";
import type { Kind } from "./worldData";
import { categories, templatesFor, type WorldTemplate } from "./worldTemplates";
import {
  compactFields,
  kinds,
  matchingTemplates,
  parseMold,
  templateKey,
  type Mold,
  type Shelf,
} from "./worldDrafts";

export interface Choice {
  kind: Kind;
  template: WorldTemplate;
  mold?: Mold;
}
type Mode = "favorites" | "recent" | "molds";

function download(mold: Mold) {
  const file = new Blob([JSON.stringify(mold, null, 2)], {
    type: "application/json",
  });
  const link = document.createElement("a");
  link.download = "molde-" + mold.title + ".json";
  link.href = URL.createObjectURL(file);
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function WorldMolds({
  system,
  initialKind,
  shelf,
  save,
  choose,
  drafts,
  removeDraft,
  report,
}: {
  system: CampaignSystem;
  initialKind: Kind;
  shelf: Shelf;
  save: (patch: Partial<Shelf>) => void;
  choose: (item: Choice) => void;
  drafts: string[];
  removeDraft: (key: string) => void;
  report: (text: string) => void;
}) {
  const [kind, setKind] = useState(initialKind);
  const [mode, setMode] = useState<Mode>();
  const [search, setSearch] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const query = wikiSearchKey(search.trim());
  const entries = kinds
    .flatMap((category) => {
      const templates = templatesFor(system, category);
      const base: Choice[] = templates.map((template) => ({
        kind: category,
        template,
      }));
      for (const mold of shelf.molds.filter((m) => m.kind === category)) {
        const template = templates.find((t) => t.title === mold.base);
        if (template) base.push({ kind: category, template, mold });
      }
      return base;
    })
    .map((item) => ({
      ...item,
      key: templateKey(item.kind, item.template, item.mold),
    }));
  const results = entries.filter(({ template, kind: category, mold, key }) => {
    if (query)
      return (
        wikiSearchKey(
          [categories[category].label, mold?.title, mold?.concept].join(" "),
        ).includes(query) || matchingTemplates([template], query).length
      );
    if (mode === "molds") return !!mold;
    return mode ? shelf[mode].includes(key) : category === kind && !mold;
  });
  if (mode === "recent" && !query)
    results.sort(
      (a, b) => shelf.recent.indexOf(a.key) - shelf.recent.indexOf(b.key),
    );
  function reset(next?: Mode) {
    setMode(next);
    setSearch("");
    report("");
    if (list.current) list.current.scrollTop = 0;
  }
  async function importMold(file: File) {
    try {
      if (file.size > 16384) throw Error();
      const mold = parseMold(JSON.parse(await file.text()), system);
      if (!mold) throw Error();
      if (
        shelf.molds.some((m) => m.title === mold.title && m.kind === mold.kind)
      ) {
        report("Já existe um molde dessa categoria com esse nome.");
        return;
      }
      save({ molds: [mold, ...shelf.molds] });
      reset("molds");
    } catch {
      report("Escolha um molde JSON deste sistema com até 16 KB.");
    }
  }
  return (
    <div className="world-library">
      <div className="world-search relative">
        <Search
          size={16}
          className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
        />
        <input
          type="search"
          data-mold-search
          aria-label="Buscar molde ou categoria"
          placeholder="Buscar molde, tag ou campo…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            if (list.current) list.current.scrollTop = 0;
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowDown" || e.key === "Enter") {
              e.preventDefault();
              const first =
                list.current?.querySelector<HTMLButtonElement>("[data-molde]");
              if (e.key === "Enter") first?.click();
              else first?.focus();
            }
          }}
        />
      </div>
      <nav aria-label="Categorias e coleções" className="chronicle-scroll">
        {kinds.map((k) => {
          const { label, icon: Icon } = categories[k];
          return (
            <button
              key={k}
              type="button"
              className="world-choice"
              aria-pressed={!query && !mode && k === kind}
              onClick={() => {
                setKind(k);
                reset();
              }}
            >
              <Icon size={17} />
              {label}
              <small className="font-mono-num ml-auto">
                {templatesFor(system, k).length}
              </small>
            </button>
          );
        })}
        {(
          [
            ["favorites", "Favoritos", Star],
            ["recent", "Recentes", History],
            ["molds", "Meus moldes", FolderOpen],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            type="button"
            key={id}
            className="world-choice"
            aria-pressed={!query && mode === id}
            onClick={() => reset(id)}
          >
            <Icon size={17} />
            {label}
          </button>
        ))}
        <button
          type="button"
          className="world-choice"
          onClick={() => fileInput.current?.click()}
        >
          <Upload size={16} /> Importar JSON
        </button>
        <input
          type="file"
          hidden
          ref={fileInput}
          accept=".json,application/json"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void importMold(file);
          }}
        />
      </nav>
      <div
        ref={list}
        className="world-results chronicle-scroll"
        role="group"
        aria-label="Moldes"
        onKeyDown={(e) => {
          if (!["ArrowDown", "ArrowUp"].includes(e.key)) return;
          const items = Array.from(
            e.currentTarget.querySelectorAll<HTMLButtonElement>("[data-molde]"),
          );
          if (!items.length) return;
          e.preventDefault();
          const row = (e.target as HTMLElement)
            .closest("article")
            ?.querySelector<HTMLButtonElement>("[data-molde]");
          const index = row ? items.indexOf(row) : 0;
          items[
            (index + items.length + (e.key === "ArrowDown" ? 1 : -1)) %
              items.length
          ].focus();
        }}
      >
        {results.map((item) => {
          const { template: t, kind: category, mold, key } = item;
          const title = mold?.title ?? t.title;
          const favorite = shelf.favorites.includes(key);
          const fields = compactFields(category, t).map((f) => f.label);
          if (category === "npc" && t.relationship === "hostile")
            fields.push("Combate");
          return (
            <article key={key}>
              <button
                type="button"
                data-molde
                className="world-choice"
                onClick={() => choose(item)}
              >
                <t.icon size={21} />
                <span className="min-w-0 flex-1">
                  <strong>{title}</strong>
                  {drafts.includes(key) && (
                    <small className="font-semibold">Retomar rascunho</small>
                  )}
                  <small>
                    {query || mode ? categories[category].label + " · " : ""}
                    {mold ? t.title : t.description}
                  </small>
                  <small className="mt-1">
                    {fields.length
                      ? fields.join(" · ")
                      : "Nome · Imagem · Visibilidade"}
                  </small>
                </span>
                <ChevronRight size={16} />
              </button>
              <div className="flex flex-col">
                <button
                  type="button"
                  aria-label={"Favoritar " + title}
                  aria-pressed={favorite}
                  className="world-icon"
                  onClick={() =>
                    save({
                      favorites: favorite
                        ? shelf.favorites.filter((k) => k !== key)
                        : [key, ...shelf.favorites],
                    })
                  }
                >
                  <Star size={17} fill={favorite ? "currentColor" : "none"} />
                </button>
                {mold && (
                  <>
                    <button
                      type="button"
                      aria-label={"Exportar " + title}
                      title="Exportar JSON"
                      className="world-icon"
                      onClick={() => download(mold)}
                    >
                      <Download size={16} />
                    </button>
                    <button
                      type="button"
                      aria-label={"Excluir " + title}
                      title="Excluir molde"
                      className="world-icon"
                      onClick={() => {
                        if (
                          !window.confirm(
                            "Excluir o molde “" +
                              title +
                              "” e seu rascunho desta aba?",
                          )
                        )
                          return;
                        removeDraft(key);
                        save({
                          molds: shelf.molds.filter((m) => m !== mold),
                          favorites: shelf.favorites.filter((k) => k !== key),
                          recent: shelf.recent.filter((k) => k !== key),
                        });
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  </>
                )}
              </div>
            </article>
          );
        })}
        {!results.length && (
          <p role="status" className="p-4 text-sm">
            {query
              ? "Nenhum molde encontrado."
              : mode === "favorites"
                ? "Marque uma estrela ao lado do molde para guardá-lo aqui."
                : mode === "recent"
                  ? "Escolha um molde para começar."
                  : "Abra um molde e use “Salvar como molde” ou importe um JSON."}
            <button
              type="button"
              className="mt-2 block underline"
              onClick={() => reset()}
            >
              {query ? "Limpar busca" : "Ver moldes"}
            </button>
          </p>
        )}
      </div>
      <button
        type="button"
        className="world-blank"
        onClick={() =>
          choose({ kind, template: templatesFor(system, kind).at(-1)! })
        }
      >
        {categories[kind].action} em branco
      </button>
    </div>
  );
}
