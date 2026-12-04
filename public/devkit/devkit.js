const systems = [
  {
    id: "vtm_v5",
    shortName: "Vampiro V5",
    defaultTheme: "crimson-gothic",
  },
  {
    id: "vtm_v20",
    shortName: "Vampiro V20",
    defaultTheme: "crimson-gothic",
  },
  {
    id: "ordem_paranormal",
    shortName: "Ordem Paranormal",
    defaultTheme: "terminal-ecdise",
  },
  {
    id: "assimilacao",
    shortName: "Assimilação",
    defaultTheme: "assimilacao-overgrown",
  },
  {
    id: "beyonders",
    shortName: "Beyonders",
    defaultTheme: "victorian-occult",
  },
  {
    id: "generic",
    shortName: "Sistema Livre",
    defaultTheme: "obsidian",
  },
];
const themes = [
  {
    id: "obsidian",
    name: "Estúdio do Cronista",
    swatchPrimary: "#d4a359",
    defaultBackdrop: "/images/themes/chronicle-obsidian.jpg",
  },
  {
    id: "crimson-gothic",
    name: "Carmesim Gótico",
    swatchPrimary: "#9f1239",
    defaultBackdrop: "/images/themes/crimson-gothic.jpg",
  },
  {
    id: "terminal-ecdise",
    name: "Terminal Ecdise",
    swatchPrimary: "#0e7490",
    defaultBackdrop: "/images/themes/terminal-ecdise.jpg",
  },
  {
    id: "victorian-occult",
    name: "Oculto Vitoriano",
    swatchPrimary: "#c89b3c",
    defaultBackdrop: "/images/beyonders/art/arte-013.webp",
  },
  {
    id: "dark-fantasy",
    name: "Fantasia Sombria",
    swatchPrimary: "#b45309",
    defaultBackdrop: "/images/themes/dark-fantasy.jpg",
  },
  {
    id: "assimilacao-overgrown",
    name: "Pós-Colapso",
    swatchPrimary: "#b86b3a",
    defaultBackdrop: "/images/themes/assimilacao.jpg",
  },
  {
    id: "cyber-noir",
    name: "Cyber-Noir",
    swatchPrimary: "#22d3ee",
    defaultBackdrop: "/images/themes/cyber-noir.jpg",
  },
];

const $ = (selector) => document.querySelector(selector);
const root = document.documentElement;
const groups = [
  "Paletas & Tokens",
  "Tipografia & Escalas",
  "Botões & Ações",
  "Abas, Filtros & Navegação",
  "Faixa Tática & Workspace",
  "Barras de Recursos (Por Sistema)",
  "Cards de Combate & Agentes",
  "Dados & Bandeja (SVGs)",
  "Poderes, Objetivos & Modais",
  "Ornamentos SVG & Molduras",
  "Regras Do / Don’t",
];
const icons = ["◈", "Aa", "▣", "≡", "⊞", "▥", "♙", "⬡", "▤", "✧", "✓"];
const labels = {
  beyonders: [
    "Vitalidade",
    "Espiritualidade",
    "Vontade",
    "Humanidade",
    "Divindade",
  ],
  vtm_v5: ["Vitalidade", "Fome", "Força de Vontade", "Humanidade", "Besta"],
  vtm_v20: [
    "Vitalidade",
    "Pontos de Sangue",
    "Força de Vontade",
    "Humanidade",
    "Besta",
  ],
  ordem_paranormal: ["PV", "SAN", "PE", "Realidade", "Outro Lado"],
  assimilacao: ["Saúde", "Pressão", "Instinto", "Determinação", "Assimilação"],
  generic: ["Vitalidade", "Reserva", "Energia", "Controle", "Pressão"],
};
let group = 0;
const system = () => systems.find((s) => s.id === $("#system").value);
const resources = () => labels[system().id];
const css = (key) =>
  getComputedStyle(root)
    .getPropertyValue("--" + key)
    .trim();
const token = (key) => "var(--" + key + ")";
const esc = (value) =>
  String(value).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );
const svg = (paths, box = "0 0 32 32") =>
  '<svg aria-hidden="true" viewBox="' +
  box +
  '" fill="none" stroke="currentColor" stroke-width="1.3">' +
  paths +
  "</svg>";
const eye = svg(
  '<path d="M2 16Q16 1 30 16Q16 31 2 16Z"/><circle cx="16" cy="16" r="5"/><path d="m16 1 3 6h-6zM16 31l3-6h-6z"/>',
);
const dice = {
  d6: "M3 9 16 2 29 9v15l-13 7-13-7z M3 9l13 8 13-8M16 17v14",
  d10: "M16 1 30 16 16 31 2 16z M2 16l14 4 14-4M16 1v19",
  d12: "M10 2h12l9 12-5 14-16 3-9-13z M10 2l2 8 10 1 3 9-9 6-9-7 5-9M22 2v9M31 14l-6 6 1 8M16 26l-6 5M1 18l6 1",
  d20: "M16 1 30 9v15l-14 7-14-7V9z M2 9l14-3 14 3-5 14-9 8-9-8z M16 6 7 23h18z",
};
const die = (name) => svg('<path d="' + dice[name] + '"/>');
const btn = (label, action = "notice", classes = "", attrs = "") =>
  '<button type="button" class="btn ' +
  classes +
  '" data-action="' +
  action +
  '" ' +
  attrs +
  ">" +
  label +
  "</button>";
const picture = (src, alt) =>
  '<span class="image-wrap">' +
  eye +
  '<img src="' +
  src +
  '" alt="' +
  alt +
  '"></span>';
function emblem() {
  const id = system().id;
  if (id === "ordem_paranormal")
    return picture(
      "../images/ordem/elements/conhecimento-symbol.webp",
      "Conhecimento",
    );
  if (id.startsWith("vtm"))
    return picture(
      "../images/wod/logos/vtm-ankh-white.webp",
      "Ankh de Vampiro",
    );
  if (id === "beyonders")
    return picture(
      "../images/beyonders/pathways/Fool_Symbol2.webp",
      "Caminho do Tolo",
    );
  return (
    '<span class="glyph">' +
    svg(
      '<path d="' +
        dice[
          id === "ordem_paranormal"
            ? "d20"
            : id === "assimilacao"
              ? "d12"
              : "d6"
        ] +
        '"/>',
    ) +
    "</span>"
  );
}
const palette = [
  ["Estrutura", "bg-surface-elevated"],
  ["Acento", "accent"],
  ["Perigo / PV", "danger"],
  ["Recurso / PE", "accent-muted"],
  ["Caos / Oculto", "abyss"],
  ["Sucesso", "success"],
];
function luminance(hex) {
  const [r, g, b] = hex
    .match(/[0-9a-f]{2}/gi)
    .map((c) => parseInt(c, 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function swatches(items) {
  return (
    '<div class="swatches">' +
    items
      .map(([name, key]) => {
        const hex = css(key),
          lum = luminance(hex),
          white = 1.05 / (lum + 0.05),
          black = (lum + 0.05) / 0.05;
        return (
          '<div class="swatch"><button data-action="copy-value" data-value="' +
          hex +
          '" style="background:' +
          hex +
          ";color:" +
          (white > black ? "white" : "black") +
          '" aria-label="Copiar ' +
          hex +
          '"><span>' +
          Math.max(white, black).toFixed(1) +
          ":1</span><b>" +
          hex.toUpperCase() +
          "</b></button><strong>" +
          name +
          '</strong><button class="var" data-action="copy-value" data-value="' +
          token(key) +
          '">--' +
          key +
          "</button></div>"
        );
      })
      .join("") +
    "</div>"
  );
}
function steps(label, max = 15, current = 10) {
  return (
    '<div class="meter" data-max="' +
    max +
    '" style="--fill:' +
    (100 * current) / max +
    '%"><strong>' +
    label +
    '</strong><div class="step">' +
    [-5, -1, 0, 1, 5]
      .map((n, i) =>
        n
          ? btn(
              ["«", "‹", "", "›", "»"][i],
              "step",
              "icon",
              'data-delta="' +
                n +
                '" aria-label="' +
                (n > 0 ? "Adicionar " : "Subtrair ") +
                Math.abs(n) +
                " · " +
                label +
                '"',
            )
          : "<output>" + current + " / " + max + "</output>",
      )
      .join("") +
    "</div></div>"
  );
}
function choice(names, style) {
  return (
    '<div class="choices ' +
    style +
    '">' +
    names
      .map((n, i) => btn(n, "choose", "", 'aria-pressed="' + !i + '"'))
      .join("") +
    "</div>"
  );
}
function card(group, name, tokens, preview, tag = "Container Query") {
  return {
    group,
    name,
    tokens,
    tag,
    preview() {
      const example = system().id === "beyonders" && beyondersExamples[name];
      return example ? example[1](preview) : preview();
    },
  };
}
const themeKeys = [
  "bg-base",
  "bg-base-rgb",
  "bg-surface",
  "bg-surface-elevated",
  "bg-sidebar",
  "accent",
  "accent-hover",
  "accent-foreground",
  "accent-soft",
  "accent-muted",
  "border",
  "border-strong",
  "text-primary",
  "text-secondary",
  "text-muted",
  "font-display",
  "display-tracking",
  "bg-pattern",
  "bg-obsidian",
  "surface-card",
  "surface-elevated",
  "border-subtle",
  "accent-primary",
  "accent-secondary",
  "blood-primary",
  "blood-bright",
  "occult-purple",
  "font-prose",
  "gold-old",
  "assim-moss",
  "assim-rust",
  "assim-blood",
  "assim-teal",
];
function tokenTable() {
  return (
    '<dl class="token-list">' +
    themeKeys
      .filter((k) => css(k))
      .map(
        (k) =>
          "<div><dt>" +
          btn(
            "--" + k,
            "copy-value",
            "ghost",
            'data-value="' + token(k) + '"',
          ) +
          "</dt><dd>" +
          esc(css(k)) +
          "</dd></div>",
      )
      .join("") +
    "</dl>"
  );
}
const catalog = [
  card(
    0,
    "Paleta semântica",
    palette.map((p) => p[1]),
    () => swatches(palette),
    "HEX / CSS",
  ),
  card(
    0,
    "Superfícies e texto",
    ["bg-base", "bg-surface", "text-primary", "text-secondary", "text-muted"],
    () =>
      swatches([
        ["Fundo", "bg-base"],
        ["Painel", "bg-surface"],
        ["Título", "text-primary"],
        ["Corpo", "text-secondary"],
        ["Legenda", "text-muted"],
      ]),
    "HEX / CSS",
  ),
  card(0, "Índice de variáveis do tema", themeKeys, tokenTable, "CSS"),
  card(
    1,
    "Hierarquia da ficha",
    ["font-display", "mono", "text-primary"],
    () =>
      '<div class="type"><small class="eyebrow">Caminho do Tolo</small><h3>Ritual Acima da Névoa Cinza</h3><p>Carta viva do personagem</p><code>Vitalidade　10 / 15</code></div>',
    "Cinzel / Inter",
  ),
  card(
    2,
    "Alturas e variantes",
    ["h-xs", "h-sm", "h-md", "h-lg", "accent", "danger", "abyss"],
    () =>
      '<div class="stack">' +
      ["xs", "sm", "md", "lg"]
        .map(
          (s, i) =>
            '<div class="row"><code>' +
            s.toUpperCase() +
            " · " +
            [24, 28, 34, 40][i] +
            "px</code>" +
            ["Primary", "Outline", "Danger", "Special", "Ghost"]
              .map((v, j) =>
                btn(
                  v,
                  "notice",
                  s + " " + ["primary", "", "danger", "abyss", "ghost"][j],
                ),
              )
              .join("") +
            "</div>",
        )
        .join("") +
      '<div class="row">' +
      btn("＋", "notice", "btn--icon", 'aria-label="Adicionar ação"') +
      btn("Indisponível", "notice", "", "disabled") +
      "</div></div>",
    "24–40px",
  ),
  card(
    3,
    "Abas sublinhadas",
    ["accent-muted", "border"],
    () =>
      choice(["Eco da Névoa", "Inspetor", "Ordem de Conflito"], "underline") +
      '<output class="selection">Eco da Névoa</output>',
  ),
  card(
    3,
    "Controle segmentado",
    ["h-sm", "accent-soft"],
    () => choice(["Mesa", "Jogadores", "Observadores"], "segmented"),
    "28px",
  ),
  card(
    3,
    "Filtros rápidos",
    ["h-xs", "accent-soft"],
    () =>
      choice(["Todos", "Aliados", "Inimigos"], "chips") +
      '<label class="toggle"><input type="checkbox" role="switch"> Apenas em cena</label>',
    "24px",
  ),
  card(
    4,
    "Faixa tática",
    ["h-sm", "bg-surface"],
    () =>
      '<div class="tactical">' +
      btn("Rodada 1", "round", "sm") +
      btn("Turno 1", "turn", "sm") +
      btn(resources()[1] + " · 3", "reserve", "sm") +
      '<select aria-label="Cena"><option>Cena ▾</option><option>Exploração</option><option>Conflito</option></select>' +
      btn("⇅", "organize", "icon", 'aria-label="Organizar"') +
      btn("⤢", "expand", "icon", 'aria-label="Tela cheia"') +
      "</div>",
    "Uma linha",
  ),
  card(5, "Barra com steppers", ["accent", "h-md"], () =>
    steps(resources()[0]),
  ),
  card(
    5,
    "Barra fina",
    ["accent", "border"],
    () =>
      '<label class="fine">' +
      resources()[1] +
      '<input type="range" min="0" max="15" value="8"><output>8 / 15</output></label>',
  ),
  card(
    5,
    "Cabo de guerra",
    ["gold", "abyss"],
    () =>
      '<label class="tug"><span>' +
      resources()[3] +
      " ↔ " +
      resources()[4] +
      '</span><input type="range" value="6" min="0" max="10"><output>6 / 10</output></label>',
  ),
  card(5, "Trackers do sistema", ["accent-muted", "h-xs"], () =>
    resources()
      .slice(0, 3)
      .map((n, i) => {
        const damage = system().id === "vtm_v5" && i !== 1;
        const count = n === "Fome" ? 5 : 6;
        const boxes = Array.from({ length: count }, (_, j) =>
          damage
            ? btn(
                "□",
                "damage",
                "xs",
                'aria-label="' +
                  n +
                  " " +
                  (j + 1) +
                  ' · intacto" data-label="' +
                  n +
                  " " +
                  (j + 1) +
                  '"',
              )
            : '<label class="box"><input type="checkbox" aria-label="' +
              n +
              " " +
              (j + 1) +
              '" ' +
              (j <= i ? "checked" : "") +
              "></label>",
        );
        return (
          "<fieldset><legend>" +
          n +
          (damage ? " · Dano" : "") +
          "</legend>" +
          boxes.join("") +
          "</fieldset>"
        );
      })
      .join(""),
  ),
  card(
    6,
    "Linha de iniciativa",
    ["h-sm", "accent-muted", "danger"],
    () =>
      '<div class="roster">' +
      emblem() +
      '<div><b>Agente Moretti</b><p class="fraction">10 / 15　·　6 / 8</p></div><small>Em guarda</small>' +
      btn("12", "initiative", "score", 'aria-label="Iniciativa 12"') +
      btn("×", "remove", "remove", 'aria-label="Remover agente"') +
      "</div>",
  ),
  card(
    6,
    "Carta viva do agente",
    ["border-strong", "gold", "font-display"],
    () =>
      '<div class="agent">' +
      (system().id === "beyonders"
        ? '<p class="eyebrow">Carta viva</p><div class="portrait">' +
          picture(
            "../images/beyonders/art/arte-013.webp",
            "Retrato do agente",
          ) +
          '<img class="tarot" src="../images/beyonders/tarot/major-arcana/The_Fool.webp" alt="Carta do Clube do Tarô: O Tolo"></div>'
        : emblem()) +
      "<h3>Agente Moretti</h3><p>" +
      system().shortName +
      ' · Mesa & Jogadores</p><div class="actions">' +
      btn("Ver ficha", "sheet") +
      btn("Condições", "conditions") +
      "</div></div>",
  ),
  card(
    6,
    "Indicadores de combate",
    ["accent-muted", "mono"],
    () =>
      '<div class="kpis">' +
      ["Guarda", "Absorção", "Iniciativa"]
        .map((v, i) => btn("<b>" + [8, 3, 12][i] + "</b>" + v, "kpi"))
        .join("") +
      "</div>",
  ),
  card(
    7,
    "Bandeja de poliedros",
    ["accent-muted", "border"],
    () =>
      '<div class="dice">' +
      Object.keys(dice)
        .map((n) => "<div>" + die(n) + steps(n, 12, 0) + "</div>")
        .join("") +
      "</div>",
  ),
  card(7, "Escolha do Tecelão", ["gold", "abyss"], () =>
    choice(
      Object.entries({
        sucesso: "Sucesso",
        atuacao: "Atuação",
        corrupcao: "Corrupção",
        vazio: "Vazio",
      }).map(
        ([symbol, label]) =>
          `<img class="narrative-symbol" src="symbols/${symbol}.svg" width="32" height="32" alt="">${label}`,
      ),
      "tiles",
    ),
  ),
  card(8, "Acordeão de poderes", ["accent-soft", "accent-muted"], () =>
    ["Ação Principal", "Reação", "Passiva"]
      .map(
        (b, i) =>
          '<details class="power"><summary>' +
          ["Visão espiritual", "Desvio instintivo", "Intuição"][i] +
          " <small>" +
          b +
          "</small></summary><blockquote><b>Tática de Combate</b><p>" +
          [
            "Investigue a aura do alvo.",
            "Responda a uma ameaça imediata.",
            "Perceba os sinais da cena.",
          ][i] +
          "</p></blockquote></details>",
      )
      .join(""),
  ),
  card(
    8,
    "Objetivo de cena",
    ["accent", "bg-surface"],
    () => steps("Selar o portal", 5, 2),
    "Zero Native HTML",
  ),
  card(
    8,
    "O Abismo Observa",
    ["bg-surface", "font-display"],
    () => btn("Abrir O Abismo Observa", "modal", "primary"),
    "3 colunas",
  ),
  card(
    9,
    "Ornamentos e emblemas",
    ["gold", "border-strong"],
    () =>
      '<div class="ornaments">' +
      [
        [svg('<path d="M2 30V2h28M7 22V7h15M4 4l11 11"/>'), "Cantoneira"],
        [svg('<path d="M0 16h11l5-5 5 5-5 5-5-5m10 0h11"/>'), "Divisor"],
        [eye, "Olho do Abismo"],
        [die("d20"), "Poliedro"],
        [emblem(), "Sistema"],
        [
          picture("../images/beyonders/pathways/Abyss_Symbol2.webp", "Abismo"),
          "Abismo",
        ],
      ]
        .map(
          ([s, n]) =>
            "<figure>" + s + "<figcaption>" + n + "</figcaption></figure>",
        )
        .join("") +
      "</div>",
  ),
  card(
    10,
    "Contrato visual",
    ["h-sm", "accent", "border"],
    () =>
      '<div class="compare"><div><h3>Evitar</h3><p>Objetivo</p><p>Objetivo</p><progress value="2" max="5"></progress><select aria-label="Exemplo sem estilo"><option>Cena</option></select><button class="wrong">Avançar<br>rodada</button></div><div><h3>Adotar</h3>' +
      steps("Objetivo", 5, 2) +
      btn("Avançar rodada", "round", "sm primary") +
      "</div></div>",
  ),
];

const plain = (str) =>
  str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const theme = () => themes.find((t) => t.id === root.dataset.theme);
function paintTheme(id) {
  root.dataset.theme = id;
  const current = theme();
  $("#theme-label").innerHTML =
    '<i style="--swatch:' +
    current.swatchPrimary +
    '"></i>' +
    current.name +
    " ▾";
  $("#theme-menu").open = false;
  $("#hero-system").textContent = system().shortName + "　/　" + current.name;
  $(".hero").style.setProperty(
    "--art",
    'url("..' + current.defaultBackdrop + '")',
  );
  $("#hero-art").innerHTML =
    system().id === "beyonders"
      ? ["The_Moon", "The_Fool", "The_Star"]
          .map(
            (n) =>
              '<img alt="" src="../images/beyonders/tarot/major-arcana/' +
              n +
              '.webp">',
          )
          .join("")
      : emblem();
  render();
}
function results() {
  const q = plain($("#search").value.trim())
    .replace(/^var\(--|^--/, "")
    .replace(/\)$/, "");
  return catalog.filter((c) =>
    q
      ? plain(
          [
            c.name,
            groups[c.group],
            ...c.tokens,
            ...c.tokens.map(css),
            ...(c.group === 0 ? palette.map((p) => p[0]) : []),
            ...(c.group === 5 ? resources() : []),
          ].join(" "),
        ).includes(q)
      : c.group === group,
  );
}
function snippet(c) {
  const source = system().id === "beyonders" && beyondersExamples[c.name]?.[0];
  return (
    (source ? "<!-- Referência: " + source + " -->\n" : "") +
    '<link rel="stylesheet" href="/devkit/tokens.css">\n<link rel="stylesheet" href="/devkit/components.css">\n<section class="sample" data-theme="' +
    root.dataset.theme +
    '" data-density="' +
    root.dataset.density +
    '">\n  ' +
    c
      .preview()
      .replaceAll("../images/", "/images/")
      .replaceAll('src="symbols/', 'src="/devkit/symbols/')
      .replaceAll("><", ">\n  <") +
    "\n</section>"
  );
}
function render() {
  const list = results(),
    searching = Boolean($("#search").value.trim());
  $("#categories").innerHTML = groups
    .map(
      (name, i) =>
        '<button data-group="' +
        i +
        '" ' +
        (!searching && i === group ? 'aria-current="page"' : "") +
        "><i>" +
        icons[i] +
        "</i><span>" +
        name +
        "</span><small>" +
        catalog.filter((c) => c.group === i).length +
        "</small></button>",
    )
    .join("");
  $("#category").textContent = searching
    ? "Resultados da busca"
    : groups[group];
  $("#count").textContent =
    list.length + " " + (list.length === 1 ? "componente" : "componentes");
  $("#cards").innerHTML =
    list
      .map(
        (c) =>
          '<article data-id="' +
          catalog.indexOf(c) +
          '"><header><div><h3>' +
          c.name +
          '</h3><small class="tag">' +
          c.tag +
          '</small></div><div class="views">' +
          ["Preview", "Código", "Tokens"]
            .map((v, i) => btn(v, "view", "", 'aria-pressed="' + !i + '"'))
            .join("") +
          '</div></header><div class="stage"><div class="sample">' +
          c.preview() +
          "</div></div><pre hidden></pre><footer>" +
          btn("⧉　Copiar HTML/CSS", "copy-code", "ghost") +
          btn("✧　Copiar Prompt", "copy-prompt") +
          "</footer></article>",
      )
      .join("") || "<p>Nenhum componente encontrado.</p>";
}
let toastTimer;
function notify(message) {
  $("#toast").textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("#toast").textContent = ""), 2400);
}
async function copy(value) {
  try {
    await navigator.clipboard.writeText(value);
  } catch {
    const area = document.createElement("textarea");
    area.value = value;
    document.body.append(area);
    const focus = document.activeElement;
    area.select();
    const ok = document.execCommand("copy");
    area.remove();
    focus?.focus();
    if (!ok) {
      showDialog(
        "Copie o conteúdo",
        "<textarea readonly>" + esc(value) + "</textarea>",
      );
      return;
    }
  }
  notify("Copiado para a área de transferência");
}
function showDialog(title, content) {
  $("#dialog-body").innerHTML = "<h2>" + title + "</h2>" + content;
  $("#modal").showModal();
}
function menu(open) {
  document.body.classList.toggle("nav-open", open);
  $("#menu").setAttribute("aria-expanded", open);
  if (open) $("#search").focus();
  else if (matchMedia("(max-width:850px)").matches) $("#menu").focus();
}
$("#menu").onclick = () => menu(true);
$("#close-menu").onclick = () => menu(false);
$("#categories").onclick = (e) => {
  const item = e.target.closest("[data-group]");
  if (!item) return;
  group = Number(item.dataset.group);
  $("#search").value = "";
  menu(false);
  render();
  $("#catalog").focus();
  $("#catalog").scrollIntoView();
};
$("#search").oninput = render;
$("#search").onkeydown = (e) => {
  if (e.key === "Enter") {
    menu(false);
    $("#catalog").focus();
    $("#catalog").scrollIntoView();
  }
};
document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    if (matchMedia("(max-width:850px)").matches) menu(true);
    $("#search").focus();
    $("#search").select();
  }
  if (e.key === "Escape") {
    if (document.body.classList.contains("nav-open")) menu(false);
    $("#theme-menu").open = false;
  }
});
$("#system").innerHTML = systems
  .map((s) => '<option value="' + s.id + '">' + s.shortName + "</option>")
  .join("");
$("#system").value = "beyonders";
$("#system").onchange = () => paintTheme(system().defaultTheme);
$("#themes").innerHTML = themes
  .map(
    (t) =>
      '<button data-theme-id="' +
      t.id +
      '"><i style="--swatch:' +
      t.swatchPrimary +
      '"></i>' +
      t.name +
      "</button>",
  )
  .join("");
$("#themes").onclick = (e) => {
  const b = e.target.closest("button");
  if (b) {
    paintTheme(b.dataset.themeId);
    $("#theme-label").focus();
  }
};
$("#density").onchange = (e) => (root.dataset.density = e.target.value);
$("#width").onchange = (e) =>
  root.style.setProperty("--stage-width", e.target.value);
document.addEventListener(
  "error",
  (e) => {
    if (e.target.matches?.("img")) e.target.hidden = true;
  },
  true,
);
document.addEventListener("input", (e) => {
  if (e.target.closest(".humanity") && e.target.type === "range") {
    const n = Number(e.target.value);
    e.target.previousElementSibling.value = n + " ◆ " + (10 - n);
    e.target.style.setProperty("--pct", n * 10 + "%");
  } else if (e.target.type === "range")
    e.target.nextElementSibling.value = e.target.value + " / " + e.target.max;
});
document.addEventListener("change", (e) => {
  if (e.target.matches(".sheet-bar input"))
    syncBar(e.target.closest(".sheet-bar"));
});
document.addEventListener("click", (e) => {
  if (!e.target.closest("#theme-menu")) $("#theme-menu").open = false;
  const b = e.target.closest("[data-action]");
  if (!b) return;
  const article = b.closest("article"),
    c = catalog[article?.dataset.id],
    sample = article?.querySelector(".sample");
  switch (b.dataset.action) {
    case "act": {
      const page = b.closest(".ritual-page");
      const next = Number(page.dataset.act) + Number(b.dataset.offset);
      page.outerHTML = ritualHeading(next);
      const buttons = sample.querySelectorAll("[data-action=act]");
      const preferred = b.dataset.offset === "1" ? buttons[1] : buttons[0];
      (preferred.disabled
        ? sample.querySelector("[data-action=act]:enabled")
        : preferred
      ).focus();
      break;
    }
    case "sheet-step":
      syncBar(b.closest(".sheet-bar"), Number(b.dataset.delta));
      break;
    case "view": {
      const mode = b.textContent,
        pre = article.querySelector("pre");
      b.parentElement
        .querySelectorAll("button")
        .forEach((x) => x.setAttribute("aria-pressed", x === b));
      article.querySelector(".stage").hidden = mode !== "Preview";
      pre.hidden = mode === "Preview";
      pre.textContent =
        mode === "Código"
          ? snippet(c)
          : c.tokens.map((k) => "--" + k + ": " + css(k) + ";").join("\n");
      break;
    }
    case "copy-code":
      copy(snippet(c));
      break;
    case "copy-prompt":
      copy(
        "Aplique o componente " +
          c.name +
          " do public/devkit respeitando seus tokens, alturas e regras. Sistema " +
          system().shortName +
          ", tema " +
          theme().id +
          ", densidade " +
          root.dataset.density +
          ". Tokens: " +
          c.tokens.map(token).join(", ") +
          "." +
          (system().id === "beyonders" && beyondersExamples[c.name]
            ? " Referência: " + beyondersExamples[c.name][0]
            : ""),
      );
      break;
    case "copy-value":
      copy(b.dataset.value);
      break;
    case "step": {
      const meter = b.closest(".meter"),
        out = meter.querySelector("output"),
        max = Number(meter.dataset.max);
      const n = Math.max(
        0,
        Math.min(max, parseInt(out.value) + Number(b.dataset.delta)),
      );
      out.value = n + " / " + max;
      meter
        .querySelectorAll(".crystals i")
        .forEach((p, i) => (p.dataset.filled = i < n));
      meter.style.setProperty("--fill", (100 * n) / max + "%");
      break;
    }
    case "choose":
      b.parentElement
        .querySelectorAll("button")
        .forEach((x) => x.setAttribute("aria-pressed", x === b));
      if (sample.querySelector(".selection"))
        sample.querySelector(".selection").value = b.textContent;
      break;
    case "organize": {
      const bar = b.parentElement;
      bar.insertBefore(bar.children[1], bar.children[0]);
      break;
    }
    case "expand":
      if (!document.fullscreenElement)
        article
          .requestFullscreen()
          .catch(() => notify("Tela cheia indisponível"));
      else document.exitFullscreen();
      break;
    case "initiative":
      b.textContent = String(Number(b.textContent) + 1);
      b.setAttribute("aria-label", "Iniciativa " + b.textContent);
      break;
    case "kpi":
      b.querySelector("b").textContent = String(
        Number(b.querySelector("b").textContent) + 1,
      );
      break;
    case "remove":
      sample.innerHTML = btn("Restaurar agente", "restore");
      break;
    case "restore":
      sample.innerHTML = c.preview();
      break;
    case "round":
    case "turn":
    case "reserve":
      const last = b.lastChild;
      last.textContent = last.textContent.replace(/\d+$/, (n) =>
        String(Number(n) + 1),
      );
      break;
    case "damage": {
      const marks = ["□", "╱", "×"],
        states = ["intacto", "superficial", "agravado"];
      const next = (marks.indexOf(b.textContent) + 1) % 3;
      b.textContent = marks[next];
      b.setAttribute("aria-label", b.dataset.label + " · " + states[next]);
      break;
    }
    case "sheet":
      if (system().id === "beyonders") {
        showDialog("Klein Moretti", sheetBars.map(statusBar).join(""));
        break;
      }
      showDialog(
        "Agente Moretti",
        resources()
          .slice(0, 3)
          .map((n) => steps(n))
          .join(""),
      );
      break;
    case "conditions":
      showDialog(
        "Condições",
        '<label><input type="checkbox"> Em guarda</label>',
      );
      break;
    case "modal":
      if (system().id === "beyonders") {
        showDialog("O Abismo Observa", abyssCatalog());
        break;
      }
      showDialog(
        "O Abismo Observa",
        '<div class="columns">' +
          ["Presságio", "Escolha", "Consequência"]
            .map(
              (v, i) =>
                "<section>" +
                die(Object.keys(dice)[i]) +
                "<h3>" +
                v +
                "</h3><p>" +
                [
                  "Reconheça o sinal.",
                  "Escolha o dado do destino.",
                  "Registre o custo do ritual.",
                ][i] +
                "</p></section>",
            )
            .join("") +
          "</div>",
      );
      break;
    default:
      notify(b.textContent + " · ação executada");
  }
});
paintTheme("victorian-occult");
