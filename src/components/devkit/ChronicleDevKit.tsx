"use client";
import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type CSSProperties,
} from "react";
import {
  BookOpen,
  Search,
  Monitor,
  Tablet,
  Smartphone,
  Copy,
  Layers3,
  Compass,
  Dices,
  Swords,
  Palette,
  SlidersHorizontal,
} from "lucide-react";
import { CAMPAIGN_SYSTEMS, CAMPAIGN_THEMES } from "@/lib/systems/catalog";
import type { CampaignSystem, CampaignTheme } from "@/lib/systems/types";
import { OrdemLab } from "./OrdemLab";
import { LegadoPlaytest } from "./LegadoPlaytest";
import { Signature } from "./Signature";
import { Trackers } from "./Trackers";
import { DiceTray, Collection } from "./Collection";
import { Primitives, Encounter } from "./Primitives";
import { Abyss } from "./Abyss";
import { FeedPreview, MissionsPreview, MomentsPreview, ProjectionPreview, TablePreview, WorldPreview } from "./LivePreviews";
import { BEYONDERS_TAROT_DECK } from "@/lib/systems/beyondersAssets";

import { AssetBrowser, ShellMap } from "./StudioTools";
import type { Asset } from "@/app/devkit/assets";
import {
  modes,
  longName,
  StressContext,
  useStress,
  type Stress,
} from "./stress";

const critical: Record<CampaignSystem, string> = {
  beyonders: "Agonia · À beira do Abismo",
  vtm_v5: "Fome 5",
  vtm_v20: "Incapacitado",
  assimilacao: "Estado Suscetível",
  ordem_paranormal: "PV e SAN em risco",
  etmos: "Fadiga · Esgotado",
  generic: "Reserva esgotada",
};
const rules: Record<CampaignSystem, [string, string]> = {
  beyonders: [
    "@/lib/systems/beyondersAssets",
    "Use NarrativeSymbol para as faces do Tecelão e .lotm-arena-scope no combate.",
  ],
  vtm_v5: [
    "@/lib/v5/wodAssets",
    "Distinga dados de Fome, falha bestial e crítico bagunçado.",
  ],
  vtm_v20: [
    "@/lib/v5/wodAssets",
    "Consulte os clãs e disciplinas V20 e use sete níveis de dano.",
  ],
  ordem_paranormal: [
    "@/lib/systems/ordemAssets",
    "Use .ordem-dossier-surface e as cores dos cinco elementos.",
  ],
  assimilacao: [
    "@/lib/systems/assimilacaoArt",
    "Use --assim-moss, --assim-rust, --assim-blood e --assim-teal.",
  ],
  etmos: ["@/lib/systems/etmos", "Tinta, carimbos e goivas no muro."],
  generic: [
    "@/lib/systems/generic",
    "Derive recursos e máximos da configuração da ficha livre.",
  ],
};
const books: Record<CampaignSystem, [string, string, string]> = {
  beyonders: [
    "O livro da Névoa Cinza",
    "Relíquias do Clube do Tarô, medalhões dos Caminhos e dados do Tecelão.",
    "/images/beyonders/art/arte-074.webp",
  ],
  vtm_v5: [
    "A crônica da Fome",
    "Clãs, predadores e as marcas que a Besta deixa na ficha.",
    "/images/themes/crimson-gothic.jpg",
  ],
  vtm_v20: [
    "O livro do Sangue",
    "Linhagens, Disciplinas e reservas da edição de vinte anos.",
    "/images/themes/crimson-gothic.jpg",
  ],
  ordem_paranormal: [
    "Arquivo Ordo Realitas",
    "Dossiês de agentes, rituais e vestígios do Outro Lado.",
    "/images/themes/terminal-ecdise.jpg",
  ],
  assimilacao: [
    "Diário do pós-colapso",
    "Relatos de campo, mutações e rastros dos infectados.",
    "/images/themes/assimilacao.jpg",
  ],
  etmos: ["Muro de Brasilis","Cordel e linguagem mágica.","/images/themes/etmos.svg"],
  generic: [
    "O caderno do cronista",
    "Recursos, dados e símbolos para compor uma mesa livre.",
    "/images/themes/chronicle-obsidian.jpg",
  ],
};
const sections = [
  ["Peças de assinatura", BookOpen],
  ["Identidade e paleta", Palette],
  ["Trackers e recursos", SlidersHorizontal],
  ["Dados e símbolos", Dices],
  ["Botões e campos", Layers3],
  ["Combate e bestiário", Swords],
  ["Asset Browser", BookOpen],
  ["Camadas e shells", Layers3],
  ["Mesa & Feed", Dices],
  ["Missões & Projeção", Compass],
  ["Mundo & Grupo", BookOpen],
] as const;
const specs = [
  {
    group: 0,
    component: "Signature",
    file: "Signature",
    refs: [
      "LiveCardSummary, Step5Bloodline, TotemTable, Step9Anchors",
      "WodSymbol, PredatorEmblem, DomainPanel e HavenDrawing",
      "WodSymbol",
      "OrdemElementSymbol, ORDEM_PAPERS",
      "AssimilationRuleText, ASSIMILACAO_ART_GALLERY",
      "RpgPanel",
    ],
  },
  {
    group: 1,
    component: "PaletteSample",
    file: "PaletteSample",
    refs: ["font-display, rpg-prose, font-mono-num"],
  },
  {
    group: 2,
    component: "Trackers",
    file: "Trackers",
    refs: [
      "StatusBar",
      "HungerTracker, ThreeStateTracker, HumanityTracker",
      "DotRating, V20HealthTrack",
      "OrdemBar, TrackerSymbol, PowerAccordionRow",
      "TugOfWar, HealthBands, MutationMap, AssimilacaoPocket",
      "GenericResources, GenericGauge, applyGenericResourceDelta",
    ],
  },
  {
    group: 2,
    component: "Abyss",
    file: "Abyss",
    refs: ["O Abismo Observa, Reserva do Caos"],
  },
  {
    group: 3,
    component: "DiceTray",
    file: "Collection",
    refs: [
      "DiceFace, narrativeFaceSymbols",
      "DiceFace, WOD_DICE_SYMBOLS",
      "DiceFace",
      "DiceFace",
      "AssimilationGlyph, ASSIMILACAO_FACE_TABLES",
      "Dados numéricos",
    ],
  },
  {
    group: 3,
    component: "Collection",
    file: "Collection",
    refs: [
      "BEYONDERS_PATHWAY_SYMBOLS, BEYONDERS_TAROT_DECK, Osot",
      "WodSymbol, PredatorEmblem",
      "WodSymbol, WOD_BLOODLINE_SYMBOLS",
      "OrdemElementSymbol",
      "AssimilationGlyph",
      "Compass, Map, ScrollText",
    ],
  },
  {
    group: 4,
    component: "Primitives",
    file: "Primitives",
    refs: ["RpgPanel, OrnamentDivider, FogSeal"],
  },
  {
    group: 5,
    component: "Encounter",
    file: "Primitives",
    refs: ["ResourceBar, enemyPreset, RpgPanel"],
  },
  { group: 8, component: "TablePreview", file: "LivePreviews", refs: [
    "BeyondersMiniSheetView, CharacterListCard",
    "V5MiniSheet, CharacterListCard",
    "V20MiniSheet, CharacterListCard",
    "OrdemMiniSheet, CharacterListCard",
    "AssimilacaoMiniSheet, CharacterListCard",
    "GenericMiniSheet, CharacterListCard",
  ] },
  { group: 8, component: "FeedPreview", file: "LivePreviews", refs: ["SessionRollFeed, RollFeed"] },
  { group: 9, component: "MissionsPreview", file: "LivePreviews", refs: ["BeyondersMissions, BeyondersMissionBoard"] },
  { group: 9, component: "ProjectionPreview", file: "LivePreviews", refs: ["SceneProjectionDialog, SpotlightView"] },
  { group: 10, component: "WorldPreview", file: "LivePreviews", refs: ["FogSeal, SecretNotesView, GroupHero, WorldInfobox, MentionText"] },
  { group: 10, component: "MomentsPreview", file: "LivePreviews", refs: ["DiaryMoments, SessionMomentsView"] },
];
const ids: CampaignSystem[] = [
  "beyonders",
  "vtm_v5",
  "vtm_v20",
  "ordem_paranormal",
  "assimilacao",
  "etmos",
  "generic",
];
const titles: Record<CampaignSystem, string[]> = {
  etmos: ["Origens e partículas","Ferimentos e fadiga","Teste de Corpo","Portal do Meio"],
  beyonders: [
    "Carta Viva e ritos de criação",
    "Vitalidade e balança da alma",
    "Bandeja do Tecelão",
    "Tarô e medalhões",
  ],
  vtm_v5: [
    "Clã, predador e refúgio",
    "Fome, dano e manchas",
    "Parada de Fome",
    "Heráldica da Máscara",
  ],
  vtm_v20: [
    "Ficha de linhagem",
    "Reserva de Sangue",
    "Parada clássica",
    "Clãs e linhagens",
  ],
  ordem_paranormal: [
    "Dossiê confidencial",
    "Barras táticas C.R.I.S.",
    "Teste paranormal",
    "Os cinco elementos",
  ],
  assimilacao: [
    "Diário de campo",
    "Cabo de guerra e saúde",
    "Dados de adaptação",
    "Artes e infectados",
  ],
  generic: [
    "Ficha livre",
    "Recursos da ficha livre",
    "Dados livres",
    "Símbolos da mesa",
  ],
};
const tokens = [
  "--bg-base",
  "--bg-surface",
  "--accent",
  "--accent-muted",
  "--text-primary",
  "--text-secondary",
];
import { PaletteSample } from "./PaletteSample";
type Spec = (typeof specs)[number];
const previews: Record<string, ComponentType<{ system: CampaignSystem; theme: CampaignTheme }>> = {
  OrdemLab: () => <OrdemLab />,
  Signature,
  PaletteSample,
  Trackers,
  Abyss,
  DiceTray,
  Collection,
  Primitives,
  Encounter,
  TablePreview,
  FeedPreview,
  MissionsPreview,
  ProjectionPreview,
  WorldPreview,
  MomentsPreview,
};
function Showcase({
  spec,
  system,
  theme,
  title,
  refs,
  source,
  onOpenOsot,
}: {
  onOpenOsot: () => void;
  source: string;
  spec: Spec;
  system: CampaignSystem;
  theme: CampaignTheme;
  title: string;
  refs: string;
}) {
  const [tab, setTab] = useState("Preview"),
    [message, setMessage] = useState("");
  const stress = useStress();
  const panel = useRef<HTMLElement>(null);
  const Component = previews[spec.component];
  const noProps = ["OrdemLab", "Abyss", "Primitives", "MissionsPreview"].includes(spec.component);
  const code = `import { ${spec.component} } from "@/components/devkit/${spec.file}";\n\nexport default function Exemplo() {\n  return (\n    <section className="dk" data-theme="${theme}">\n      <${spec.component}${noProps ? "" : ` system="${system}"${spec.file === "LivePreviews" ? ` theme="${theme}"` : ""}`} />\n    </section>\n  );\n}\n\n/* Estilos: src/app/devkit/devkit.css e src/app/globals.css */`;
  async function copy(prompt: boolean) {
    try {
      await navigator.clipboard.writeText(
        prompt
          ? `Use ${spec.component} de src/components/devkit/${spec.file}.tsx para aplicar “${title}” no sistema ${system}. Reutilize ${refs}, os assets oficiais e o tema ${theme}.`
          : code,
      );
      setMessage(prompt ? "Prompt copiado" : "Código copiado");
    } catch {
      setMessage("Cópia indisponível. Selecione o texto na aba Código.");
      setTab("Código");
    }
  }
  return (
    <article ref={panel} className="dk-show">
      <header>
        <h3>{stress === "Texto Longo" && spec.file !== "LivePreviews" ? longName : title}</h3>
        <div className="dk-tabs">
          {["Preview", "Código", "Tokens"].map((t) => (
            <button
              key={t}
              aria-pressed={tab === t}
              onClick={() => {
                setMessage("");
                setTab(t);
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </header>
      <div className="dk-stage" hidden={tab !== "Preview"}>
        {stress === "Alerta Crítico" && (
          <p className="dk-critical">Cenário inicial · {critical[system]}</p>
        )}
        {stress === "Vazio" &&
        spec.file !== "LivePreviews" &&
        !["OrdemLab", "Collection", "DiceTray", "Trackers", "Signature"].includes(
          spec.component,
        ) ? (
          <p className="dk-empty">Nenhum registro em {title.toLowerCase()}.</p>
        ) : (
          <fieldset
            className="dk-fixture"
            disabled={stress === "Desabilitado"}
            inert={stress === "Desabilitado"}
          >
            {spec.component === "Collection" ? (
              <Collection system={system} onOpenOsot={onOpenOsot} />
            ) : (
              <Component system={system} theme={theme} />
            )}
          </fieldset>
        )}
      </div>
      {tab === "Código" && (
        <>
          <pre>{code}</pre>
          <details className="dk-source">
            <summary>Ver implementação · {spec.file}.tsx</summary>
            <pre>{source}</pre>
            <button
              className="dk-action"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(source);
                  setMessage("Implementação copiada");
                } catch {
                  setMessage("Selecione o código para copiar.");
                }
              }}
            >
              Copiar implementação
            </button>
          </details>
        </>
      )}
      {tab === "Tokens" && (
        <pre>
          {tokens
            .map(
              (k) =>
                k +
                ": " +
                (panel.current
                  ? getComputedStyle(panel.current).getPropertyValue(k).trim()
                  : ""),
            )
            .join("\n")}
        </pre>
      )}
      <footer>
        <span role="status">{message}</span>
        <button onClick={() => copy(false)}>
          <Copy size={14} />
          Copiar código
        </button>
        <button onClick={() => copy(true)}>
          <Compass size={14} />
          Copiar prompt
        </button>
      </footer>
    </article>
  );
}
export function ChronicleDevKit({
  source,
  assets,
}: {
  source: Record<string, string>;
  assets: Asset[];
}) {
  const [system, setSystem] = useState<CampaignSystem>("beyonders"),
    [theme, setTheme] = useState<CampaignTheme>("victorian-occult"),
    [section, setSection] = useState(0),
    [width, setWidth] = useState(0),
    [query, setQuery] = useState("");
  const [stress, setStress] = useState<Stress>("Normal"),
    [paper, setPaper] = useState(false),
    [notice, setNotice] = useState("");
  const root = useRef<HTMLElement>(null);
  async function copySpec() {
    if (!root.current) return;
    const style = getComputedStyle(root.current);
    const refs = (index: number) =>
      specs[index].refs[ids.indexOf(system)] ?? specs[index].refs[0];
    const lines = [
      "Chronicle Hub · " +
        CAMPAIGN_SYSTEMS.find((s) => s.id === system)?.shortName,
      "Tema ativo: " + theme,
      "Paleta: " +
        tokens
          .map((t) => t + " " + style.getPropertyValue(t).trim())
          .join(", "),
      "Assinatura: " + refs(0),
      "Trackers: " + refs(2),
      "Dados: " + refs(4),
      "Acervo: " + rules[system][0],
      rules[system][1],
      "Tipografia: font-display, font-sans e font-mono-num.",
      "Use os componentes reais da ficha e do Character Wizard.",
      "Mobile: valide em 375px, com min-w-0 e controles de 44px.",
      "Camadas: use os tokens --z-* documentados em DESIGN.md.",
      "Valide os cinco estados em /devkit e consulte a lista negra de DESIGN.md.",
    ].join("\n");
    try {
      await navigator.clipboard.writeText(lines);
      setNotice("Spec copiada.");
    } catch {
      setNotice(lines);
    }
  }
  const [sampleId, setSampleId] = useState(0);
  const [studyRoute, setStudyRoute] = useState<"none" | "ordem-1" | "legado">("none");
  const [assetFolder, setAssetFolder] = useState("");
  const showPreviewControls = Boolean(query) || (section !== 6 && section !== 7);
  function selectSection(index: number) {
    setSection(index);
    const url = new URL(window.location.href);
    if (index === 4) url.hash = "botoes";
    else if (url.hash === "#botoes") url.hash = "";
    window.history.replaceState(window.history.state, "", url);
  }
  useEffect(() => {
    function openStudy() {
      const hash = window.location.hash;
      const route = hash === "#ordem-1" ? "ordem-1" : hash === "#renascimento-legado" ? "legado" : "none";
      setStudyRoute(route);
      if (route !== "none") {
        setSystem("ordem_paranormal");
        setTheme("terminal-ecdise");
        setSection(0);
        setQuery("");
        window.scrollTo(0, 0);
      }
      if (hash === "#botoes") {
        setQuery("");
        setSection(4);
        document.getElementById("botoes")?.scrollIntoView();
      }
    }
    openStudy();
    window.addEventListener("hashchange", openStudy);
    return () => window.removeEventListener("hashchange", openStudy);
  }, []);
  const search = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        search.current?.focus();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);
  if (studyRoute === "ordem-1") return (
    <StressContext.Provider value={stress}>
      <main className="dk op1" data-system="ordem_paranormal" data-theme="terminal-ecdise" aria-label="Ficha de Ordem 1">
        <OrdemLab key={sampleId} onScenario={mode => {
          setStress(mode);
          setSampleId(id => id + 1);
        }} />
      </main>
    </StressContext.Provider>
  );
  if (studyRoute === "legado") return (
    <StressContext.Provider value={stress}>
      <main className="dk rlp-host" data-system="ordem_paranormal" data-theme="terminal-ecdise" aria-label="Playtest de Renascimento Legado">
        <LegadoPlaytest key={sampleId} onScenario={mode => {
          setStress(mode);
          setSampleId(id => id + 1);
        }} />
      </main>
    </StressContext.Provider>
  );
  const [title, subtitle, art] = books[system],
    labels = titles[system];
  const names = [
    labels[0],
    "Pigmentos e tipografia",
    labels[1],
    "O Abismo Observa",
    labels[2],
    labels[3],
    "Botões, campos, molduras e selos",
    "Combatente e objetivo de cena",
    "Mini-ficha e card da lista de fichas",
    system === "beyonders" ? "O Eco da Névoa" : "Feed de rolagens",
    "Missões e formulário rápido",
    "Projetar cenário e Spotlight",
    "Névoa, verbetes, menções e organização",
    "Mural de Momentos",
  ];
  const norm = (v: string) =>
    v
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const visible = specs
    .map((spec, i) => ({
      spec,
      title: names[i],
      refs: spec.refs[ids.indexOf(system)] ?? spec.refs[0],
    }))
    .filter(
      ({ spec, title, refs }) =>
        (!["Abyss", "MissionsPreview"].includes(spec.component) || system === "beyonders") &&
        (query.trim()
          ? norm([title, refs, sections[spec.group][0]].join(" ")).includes(
              norm(query.trim()),
            )
          : spec.group === section),
    );
  const labTitle = "Arquivo Ordo Realitas · Estudos de interface";
  const labRefs = "Ficha de Ordem 1, Agente de teste, Condições, efeitos, lesões, traumas, insanidade, rituais, poderes, habilidades, conjuração, runas, inventário, mochila, equipamentos, itens, combate, armas, ataques, dano, munição, rolagem, dados, atributos, perícias, treinamento, medidores, barras, vida, sanidade, esforço, determinação, NEX, carga, cards, credencial, fotografia, relatório, ritual, botões, campos, modais, deterioração, Ordem II, Renascimento Legado";
  if (system === "ordem_paranormal" && (query.trim()
    ? norm(labTitle + " " + labRefs).includes(norm(query.trim()))
    : section === 0 || section === 2 || section === 4)) {
    visible.unshift({
      spec: { group: section, component: "OrdemLab", file: "OrdemLab", refs: [labRefs] },
      title: labTitle,
      refs: labRefs,
    });
  }
  return (
    <StressContext.Provider value={stress}>
      <main
        ref={root}
        data-print={paper}
        className="dk"
        data-theme={theme}
        data-system={system}
        style={
          {
            "--dk-art": `url("${art}")`,
            "--dk-width": width === 0 ? "100%" : width + "px",
          } as CSSProperties
        }
      >
        <header className="dk-top">
          <a href="/devkit" className="dk-brand">
            <Compass aria-hidden />
            Chronicle <b>DevKit</b>
          </a>
          <label className="dk-search">
            <Search size={16} />
            <input
              ref={search}
              aria-label="Buscar componentes"
              placeholder="Buscar componentes"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <kbd>Ctrl K</kbd>
          </label>
          <label>
            Sistema
            <select
              value={system}
              onChange={(e) => {
                const id = e.target.value as CampaignSystem;
                setSystem(id);
                setAssetFolder("");
                setNotice("");
                setTheme(
                  CAMPAIGN_SYSTEMS.find((s) => s.id === id)!.defaultTheme,
                );
                setQuery("");
              }}
            >
              {ids.map((id) => (
                <option value={id} key={id}>
                  {CAMPAIGN_SYSTEMS.find((s) => s.id === id)?.shortName}
                </option>
              ))}
            </select>
          </label>
          <label>
            Tema
            <select
              aria-label="Tema"
              value={theme}
              onChange={(e) => {
                setTheme(e.target.value as CampaignTheme);
                setNotice("");
              }}
            >
              {CAMPAIGN_THEMES.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </label>
          <button className="dk-action dk-copy-spec" onClick={copySpec}>
            Copiar Spec do Sistema
          </button>
        </header>
        {notice && (
          <output className="dk-notice" aria-live="polite">
            {notice}
          </output>
        )}
        <div className="dk-wrap">
          <section className="dk-hero">
            <div className="dk-hero-text">
              <small>Chronicle Hub / Biblioteca de componentes</small>
              <h1>{title}</h1>
              <p>{subtitle}</p>
            </div>
            {system === "beyonders" && (
              <div className="dk-hero-deck" aria-hidden>
                {[9, 0, 17].map((i) => (
                  <img key={i} alt="" src={BEYONDERS_TAROT_DECK[i].src} />
                ))}
              </div>
            )}
          </section>
          <div className="dk-layout">
            <aside>
              <h2>Índice do livro</h2>
              <nav>
                {sections.map(([n, Icon], i) => (
                  <button
                    key={n}
                    aria-current={i === section && !query ? "page" : undefined}
                    onClick={() => {
                      selectSection(i);
                      setAssetFolder("");
                      setQuery("");
                    }}
                  >
                    <Icon size={16} />
                    {n}
                  </button>
                ))}
              </nav>
            </aside>
            <section id="botoes" className="dk-content">
              <div className="dk-tools">
                <h2>{query ? "Resultados da busca" : sections[section][0]}</h2>
                <div>
                  {showPreviewControls && (
                    <>
                      <label>
                        Estado{" "}
                        <select
                          aria-label="Estado dos previews"
                          value={stress}
                          onChange={(e) => setStress(e.target.value as Stress)}
                        >
                          {modes.map((m) => (
                            <option key={m}>{m}</option>
                          ))}
                        </select>
                      </label>
                      <button
                        aria-pressed={paper}
                        onClick={() => setPaper(!paper)}
                      >
                        Simular Print A4
                      </button>
                    </>
                  )}
                  {showPreviewControls &&
                    ([Monitor, Tablet, Smartphone] as const).map((Icon, i) => (
                      <button
                        key={i}
                        aria-label={
                          ["Desktop", "Tablet 768px", "Mobile 375px"][i]
                        }
                        title={["Desktop", "Tablet 768px", "Mobile 375px"][i]}
                        aria-pressed={width === [0, 768, 375][i]}
                        onClick={() => setWidth([0, 768, 375][i])}
                      >
                        <Icon size={16} />
                      </button>
                    ))}
                </div>
              </div>
              {visible.map((v) => (
                <Showcase
                  key={system + stress + v.spec.component}
                  {...v}
                  onOpenOsot={() => {
                    setAssetFolder("/images/beyonders/art");
                    setQuery("");
                    selectSection(6);
                  }}
                  source={source[v.spec.file]}
                  system={system}
                  theme={theme}
                />
              ))}
              {!query && section === 6 && (
                <AssetBrowser
                  initialFolder={assetFolder}
                  key={system + assetFolder}
                  system={system}
                  assets={assets}
                />
              )}
              {!query && section === 7 && <ShellMap />}
              {!visible.length && showPreviewControls && (
                <p>
                  Nenhum componente encontrado.{" "}
                  <button onClick={() => setQuery("")}>Limpar busca</button>
                </p>
              )}
            </section>
          </div>
        </div>
      </main>
    </StressContext.Provider>
  );
}
