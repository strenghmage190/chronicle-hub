"use client";
import { useState } from "react";
import { formatWodName } from "./wodNames";
import type { Asset } from "@/app/devkit/assets";
import type { CampaignSystem } from "@/lib/systems/types";

const folderRoots: Record<CampaignSystem, string> = {
  beyonders: "beyonders",
  vtm_v5: "wod",
  vtm_v20: "wod",
  assimilacao: "assimilacao",
  ordem_paranormal: "ordem",
  etmos: "etmos",
  generic: "generic",
};
const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
function AssetThumbnail({ asset }: { asset: Asset }) {
  const [failed, setFailed] = useState(false);
  if (failed) return <div className="dk-asset-unavailable">Miniatura indisponível</div>;

  return (
    <img
      className={asset.src.startsWith("/images/wod/") ? "dk-wod-preview" : undefined}
      src={asset.src}
      alt=""
      width={180}
      height={120}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}

export function AssetBrowser({
  assets,
  system,
  initialFolder = "",
}: {
  initialFolder?: string;
  assets: Asset[];
  system: CampaignSystem;
}) {
  const [all, setAll] = useState(false),
    [folder, setFolder] = useState(initialFolder),
    [query, setQuery] = useState(""),
    [page, setPage] = useState(0),
    [message, setMessage] = useState("");
  const scope = assets.filter(({ src }) => {
    if (all) return true;
    const [, , root, file] = src.split("/");
    if (!file || root === folderRoots[system]) return true;
    if (root === "dice") {
      if (file === "tray-texture.png") return true;
      if (file === "d20-ordem.png") return system === "ordem_paranormal";
      return (
        system === "vtm_v5" ||
        (system === "vtm_v20" && file === "d10-normal.png")
      );
    }
    if (root !== "themes") return false;
    const themes: Record<CampaignSystem, string[]> = {
      beyonders: ["victorian-occult"],
      vtm_v5: ["crimson-gothic"],
      vtm_v20: ["crimson-gothic"],
      ordem_paranormal: ["terminal-ecdise"],
      assimilacao: ["assimilacao"],
  etmos: ["etmos"],
      generic: ["chronicle-obsidian", "dark-fantasy", "cyber-noir"],
    };
    return themes[system].includes(file.split(".")[0]);
  });
  const dirname = (asset: Asset) =>
    asset.src.slice(0, asset.src.lastIndexOf("/"));
  const folders = Array.from(new Set(scope.map(dirname)));
  const folderLabels: Record<string, string> = {
    "/images/beyonders/art": "Osot",
    "/images/beyonders/pathways": "Medalhões dos Caminhos",
    "/images/beyonders/tarot": "Tarô",
    "/images/wod": "World of Darkness",
  };
  const folderLabel = (asset: Asset) =>
    Object.entries(folderLabels).find(([prefix]) =>
      asset.src.startsWith(prefix + "/"),
    )?.[1] ?? "";
  const filtered = scope.filter(
    (a) =>
      (!folder || folder === dirname(a)) &&
      normalize([a.src, a.name, folderLabel(a)].join(" ")).includes(
        normalize(query.trim()),
      ),
  );
  const pages = Math.ceil(filtered.length / 12);
  async function copy(value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setMessage("Copiado para a área de transferência.");
    } catch {
      setMessage(value);
    }
  }
  return (
    <div className="dk-library">
      <div className="dk-library-controls">
        <label>
          Buscar asset
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setPage(0);
              setQuery(e.target.value);
            }}
          />
        </label>
        <label>
          Pasta
          <select
            value={folder}
            onChange={(e) => {
              setPage(0);
              setFolder(e.target.value);
            }}
          >
            <option value="">Todas as pastas</option>
            {folders.map((f) => (
              <option value={f} key={f}>
                {folderLabels[f] ? folderLabels[f] + " · " : ""}
                {f}
              </option>
            ))}
          </select>
        </label>
        <label>
          <input
            type="checkbox"
            checked={all}
            onChange={(e) => {
              setPage(0);
              setFolder("");
              setAll(e.target.checked);
            }}
          />{" "}
          Todos os sistemas
        </label>
      </div>
      <p>{filtered.length} arquivos</p>
      <div className="dk-assets">
        {filtered.slice(page * 12, page * 12 + 12).map((a) => (
          <article key={a.src}>
            <AssetThumbnail asset={a} />
            <h3>
              {a.src.startsWith("/images/wod/")
                ? formatWodName(a.name)
                : a.name}
            </h3>
            <code>{a.src}</code>
            <div>
              <button onClick={() => copy(a.src)}>Copiar caminho</button>
              {a.helper && (
                <button onClick={() => copy(a.helper!)}>Copiar helper</button>
              )}
            </div>
          </article>
        ))}
      </div>
      {pages > 0 ? (
        <div className="dk-pages">
          <button disabled={!page} onClick={() => setPage(page - 1)}>
            Anterior
          </button>
          <span>
            Página {page + 1} de {pages}
          </span>
          <button
            disabled={page + 1 >= pages}
            onClick={() => setPage(page + 1)}
          >
            Próxima
          </button>
        </div>
      ) : (
        <p>Nenhum arquivo corresponde à busca.</p>
      )}
      <output aria-live="polite">{message}</output>
    </div>
  );
}

const layers = [
  ["Base", "base"],
  ["Sticky", "sticky"],
  ["Nav mobile", "nav"],
  ["FAB", "fab"],
  ["Modal", "modal"],
  ["Sub-modal", "submodal"],
  ["Popover / dropdown", "popover"],
  ["Spotlight", "spotlight"],
  ["Toast", "toast"],
] as const;
const shells = [
  {
    name: "Cockpit de ficha",
    regions: ["Vitais", "Ficha", "Perícias"],
    notes: [
      "Recursos e condições da personagem.",
      "Campos de edição e histórico.",
      "Perícias e ações rápidas.",
    ],
    source: "SheetCockpitLayout",
  },
  {
    name: "Enciclopédia split-view",
    regions: ["Índice", "Verbete"],
    notes: [
      "Busca e seleção do acervo.",
      "Leitura e edição do registro selecionado.",
    ],
    source: "WorldSplitWorkspace",
  },
  {
    name: "Combate C.R.I.S.",
    regions: ["Iniciativa", "Inspetor", "Feed"],
    notes: [
      "Ordem dos participantes.",
      "Recursos e ações do combatente.",
      "Eventos recentes da cena.",
    ],
    source: "BeyondersCombatArena",
  },
  {
    name: "Ritual em tela cheia",
    regions: ["Ato atual", "Resumo", "Avançar"],
    notes: [
      "Etapa ativa da criação.",
      "Carta viva da personagem.",
      "Navegação entre etapas.",
    ],
    source: "WizardShell / CharacterCreationWizard",
  },
];
export function ShellMap() {
  return (
    <div className="dk-layer-map">
      <h3>Escala de sobreposição</h3>
      <ol>
        {layers.map(([name, key], i) => (
          <li key={key}>
            <b>{i === 0 ? 0 : (i + 1) * 10}</b> {name}
            <code>--z-{key}</code>
          </li>
        ))}
      </ol>
      <h3>Regiões de cada página</h3>
      <div className="dk-shells">
        {shells.map((s, i) => (
          <ShellDiagram key={s.name} shell={s} index={i} />
        ))}
      </div>
    </div>
  );
}
function ShellDiagram({
  shell,
  index,
}: {
  shell: (typeof shells)[number];
  index: number;
}) {
  const [region, setRegion] = useState(0);
  return (
    <article>
      <h4>{shell.name}</h4>
      <code>{shell.source}</code>
      <div className={"dk-diagram shell-" + index}>
        {shell.regions.map((n, i) => (
          <button
            key={n}
            aria-pressed={region === i}
            onClick={() => setRegion(i)}
          >
            {n}
          </button>
        ))}
      </div>
      <p aria-live="polite">{shell.notes[region]}</p>
    </article>
  );
}
