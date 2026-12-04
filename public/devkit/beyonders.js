// Ícones usados em App, HumanityBar, SetupPhase, CombatStatsHeader e BeyondersShieldOrnaments.
const sheetIcons = {
  Flame:
    '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path></svg>',
  Eye: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"></path><circle cx="12" cy="12" r="3"></circle></svg>',
  Swords:
    '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"></polyline><line x1="13" x2="19" y1="19" y2="13"></line><line x1="16" x2="20" y1="16" y2="20"></line><line x1="19" x2="21" y1="21" y2="19"></line><polyline points="14.5 6.5 18 3 21 3 21 6 17.5 9.5"></polyline><line x1="5" x2="9" y1="14" y2="18"></line><line x1="7" x2="4" y1="17" y2="20"></line><line x1="3" x2="5" y1="19" y2="21"></line></svg>',
  Sparkles:
    '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"></path><path d="M20 3v4"></path><path d="M22 5h-4"></path><path d="M4 17v2"></path><path d="M5 18H3"></path></svg>',
  Wand2:
    '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72"></path><path d="m14 7 3 3"></path><path d="M5 6v4"></path><path d="M19 14v4"></path><path d="M10 2v2"></path><path d="M7 8H3"></path><path d="M21 16h-4"></path><path d="M11 3H9"></path></svg>',
  Sword:
    '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"></polyline><line x1="13" x2="19" y1="19" y2="13"></line><line x1="16" x2="20" y1="16" y2="20"></line><line x1="19" x2="21" y1="21" y2="19"></line></svg>',
  Shield:
    '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path></svg>',
  Dice5:
    '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"></rect><path d="M16 8h.01"></path><path d="M8 8h.01"></path><path d="M8 16h.01"></path><path d="M16 16h.01"></path><path d="M12 12h.01"></path></svg>',
  Zap: '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"></path></svg>',
  Footprints:
    '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z"></path><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z"></path><path d="M16 17h4"></path><path d="M4 13h4"></path></svg>',
  seal: '<svg aria-hidden="true" viewBox="0 0 64 48" fill="none" stroke="currentColor" class="abyss-eye"><path d="M3 24Q32-5 61 24Q32 53 3 24ZM10 24Q32 6 54 24Q32 42 10 24Z"></path><circle cx="32" cy="24" r="9"></circle><path d="m32 15 3 9-3 9-3-9zM32 1v8m0 30v8M15 6l4 6m30-6-4 6"></path></svg>',
  divider:
    '<svg class="engraved-divider" aria-hidden="true" viewBox="0 0 400 8" preserveAspectRatio="none"><path fill="currentColor" d="M0 4l190-1v2zm400 0L210 3v2zM195 4l5-4 5 4-5 4z"></path></svg>',
  d6: '<svg aria-hidden="true" viewBox="0 0 32 32" class="die-engraving" fill="none" stroke="currentColor"><path d="M16 2 29 9v15l-13 7L3 24V9ZM3 9l13 7 13-7M16 16v15"></path></svg>',
  d10: '<svg aria-hidden="true" viewBox="0 0 32 32" class="die-engraving" fill="none" stroke="currentColor"><path d="M16 1 30 16 16 31 2 16ZM16 1l6 17-6 13-6-13ZM2 16l8 2 6-4 6 4 8-2"></path></svg>',
  d12: '<svg aria-hidden="true" viewBox="0 0 32 32" class="die-engraving" fill="none" stroke="currentColor"><path d="M9 2h14l8 12-5 13-10 4-12-6-3-12ZM16 8l9 6-4 10H11L7 14ZM9 2l7 6 7-6M1 13l6 1m18 0h6M11 24l-7 1m17-1 5 3"></path></svg>',
};

const sheetRoot = "packages/beyonders-sheet/";
const sheetComponents = sheetRoot + "styles/css/novo/app/components/";
const wizardSource = sheetRoot + "components/pages/CharacterCreationWizard.tsx";
const rollerSource = sheetRoot + "src/features/narrative-dice/components/";
const shieldSource = "src/components/storyteller/beyonders/";
const ritualActs = [
  "O Despertar",
  "O Altar dos Caminhos",
  "O Sangue Antigo",
  "Os Pilares do Ser",
  "As Artes do Mundo",
  "Fé & Influência",
  "A Maleta do Investigador",
  "O Santuário da Humanidade",
];
const romanActs = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

function ritualHeading(index = 0) {
  return `<section class="ritual-page" data-act="${index}"><p class="eyebrow">Clube do Tarô</p><h3>Ritual Acima da Névoa Cinza</h3>
    <p class="eyebrow">Ato ${romanActs[index]}</p><h4>${ritualActs[index]}</h4><footer>
    ${btn("Voltar", "act", "sm", `data-offset="-1" ${index === 0 ? "disabled" : ""}`)}
    <output>${index + 1} / 8</output>${btn("Avançar", "act", "sm primary", `data-offset="1" ${index === 7 ? "disabled" : ""}`)}</footer></section>`;
}
const sheetBars = [
  ["Vitalidade", 10, 15, "#dc2626", "#ef4444"],
  ["Espiritualidade", 8, 12, "#2563eb", "#3b82f6"],
  ["Vontade", 4, 5, "#b45309", "#fbbf24"],
];
function statusBar([label, value, max, from, to]) {
  return `<section class="sheet-bar" style="--from:${from};--to:${to};--pct:${(100 * value) / max}%">
    <strong>${label}</strong><div>${btn("−", "sheet-step", "icon", `aria-label="Diminuir ${label}" data-delta="-1"`)}
    <input aria-label="${label} atual" data-current type="number" value="${value}" min="0" max="${max}"> /
    <input aria-label="${label} máxima" data-limit type="number" value="${max}" min="1">
    ${btn("+", "sheet-step", "icon", `aria-label="Aumentar ${label}" data-delta="1"`)}</div>
    <span class="sheet-track" aria-hidden="true"><i></i></span></section>`;
}
function syncBar(bar, delta = 0) {
  const current = bar.querySelector("[data-current]"),
    limit = bar.querySelector("[data-limit]");
  const max = Math.max(1, Math.floor(Number(limit.value) || 1));
  limit.value = max;
  current.max = max;
  current.value = Math.min(
    max,
    Math.max(0, Math.floor(Number(current.value) || 0) + delta),
  );
  bar.style.setProperty("--pct", (100 * current.value) / max + "%");
}
function humanityBar() {
  return `<div class="humanity"><div><span>${sheetIcons.Flame} Humanidade</span><span>Divindade ${sheetIcons.Eye}</span></div>
    <output>9 ◆ 1</output><input type="range" value="9" min="0" max="10" aria-label="Distribuição de Humanidade e Divindade" style="--pct:90%"></div>`;
}
const sheetNav = (items, style) =>
  choice(
    items.map(([label, icon]) => sheetIcons[icon] + label),
    style,
  );
function ritualCard() {
  return `<div class="agent"><p class="eyebrow">Carta viva</p><div class="portrait">${picture("../images/beyonders/art/arte-013.webp", "Retrato do personagem")}<img class="tarot" src="../images/beyonders/tarot/major-arcana/The_Fool.webp" alt="Carta do Clube do Tarô: O Tolo"></div>
    <h3>Klein Moretti</h3><p>Adivinho · Sequência 9</p>${emblem()}<dl class="live-stats">${[
      ["Vitalidade", "10 / 15"],
      ["Espiritualidade", "8 / 12"],
      ["Humanidade", "9 ◆ 1"],
    ]
      .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
      .join("")}</dl>
    <div class="actions">${btn("Ver ficha", "sheet")}${btn("Condições", "conditions")}</div></div>`;
}
function pathwayFilter() {
  return choice(
    ["Fool", "Door", "Error"].map(
      (key, i) =>
        picture("../images/beyonders/pathways/" + key + "_Symbol2.webp", "") +
        ["Tolo", "Porta", "Erro"][i],
    ),
    "pathway-chips",
  );
}
const chaosTiers = [
  [
    "Distorção Menor · 1–2 C",
    "Falha Material",
    1,
    "Arma emperra, corda rompe ou item quebra.",
  ],
  [
    "Reação do Cosmos · 3–4 C",
    "Choque Psíquico",
    4,
    "Perde 1 de Vontade ou sofre 1d6 de Dano Mental direto.",
  ],
  [
    "Manifestação Mítica · 5+ C",
    "Intrusão do Abismo",
    8,
    "Espírito Maligno entra no combate como 3ª facção.",
  ],
];
function abyssCatalog() {
  return `<div class="abyss-seal">${sheetIcons.seal} Reserva do Caos</div>${sheetIcons.divider}
    <div class="columns">${chaosTiers.map(([tier, name, cost, effect], i) => `<section><h3>${tier}</h3><label><input type="radio" name="chaos-preset" ${i === 0 ? "checked" : ""}> ${name} · ${cost} C</label><p>${effect}</p></section>`).join("")}</div>`;
}
function crystalObjective() {
  return steps("Selar o portal", 5, 2).replace(
    "</strong>",
    '</strong><span class="crystals" aria-hidden="true">' +
      [0, 1, 2, 3, 4].map((i) => `<i data-filled="${i < 2}"></i>`).join("") +
      "</span>",
  );
}
function sheetPowers() {
  // Ações de Vontade do HumanityBar.
  return [
    [
      "Resistir ao Destino",
      "Relance até 3 dados de uma parada após a rolagem.",
      "🎲",
    ],
    [
      "Análise Fria",
      "+2d10 antes de um teste de investigação ou conhecimento.",
      "🔬",
    ],
    [
      "Bloqueio Emocional",
      "Gaste Reação: ignore completamente um efeito mental (medo, charme, confusão).",
      "🛡️",
    ],
  ]
    .map(
      ([name, rule, icon]) =>
        `<details class="power"><summary>${icon} ${name} <small>Vontade</small></summary><blockquote><b>Tática de Combate</b><p>${rule}</p></blockquote></details>`,
    )
    .join("");
}

// A origem acompanha o trecho copiado na aba Código.
const beyondersExamples = {
  "Hierarquia da ficha": [wizardSource, () => ritualHeading()],
  "Alturas e variantes": [
    wizardSource,
    (base) =>
      base()
        .replaceAll(">Primary<", ">Avançar<")
        .replaceAll(">Outline<", ">Voltar<"),
  ],
  "Abas sublinhadas": [
    sheetRoot + "styles/css/novo/app/App.tsx",
    () =>
      sheetNav(
        [
          ["Combate", "Swords"],
          ["Beyonder", "Sparkles"],
          ["Magia", "Wand2"],
        ],
        "underline",
      ) + '<output class="selection">Combate</output>',
  ],
  "Controle segmentado": [
    rollerSource + "SetupPhase.tsx",
    () =>
      sheetNav(
        [
          ["Padrão", "Sword"],
          ["Controle", "Shield"],
          ["Livre", "Dice5"],
          ["Iniciativa", "Zap"],
        ],
        "segmented",
      ),
  ],
  "Filtros rápidos": [wizardSource, pathwayFilter],
  "Faixa tática": [
    shieldSource + "BeyondersChaosOrb.tsx",
    (base) =>
      base().replace(
        "Espiritualidade · 3",
        sheetIcons.seal + " Reserva do Caos · 3",
      ),
  ],
  "Barra com steppers": [
    sheetComponents + "StatusBar.tsx",
    () => statusBar(sheetBars[0]),
  ],
  "Barra fina": [
    sheetComponents + "StatusBar.tsx",
    () => statusBar(sheetBars[1]),
  ],
  "Trackers do sistema": [
    sheetComponents + "StatusBar.tsx",
    () => sheetBars.map(statusBar).join(""),
  ],
  "Cabo de guerra": [sheetComponents + "HumanityBar.tsx", humanityBar],
  "Carta viva do agente": [wizardSource, ritualCard],
  "Linha de iniciativa": [
    wizardSource,
    (base) =>
      base()
        .replace("Agente Moretti", "Klein Moretti")
        .replace("10 / 15　·　6 / 8", "PV 10 / 15　·　PE 8 / 12"),
  ],
  "Indicadores de combate": [
    sheetComponents + "combat-organized/CombatStatsHeader.tsx",
    () =>
      '<div class="kpis">' +
      [
        ["Esquiva", "Footprints", 8],
        ["Absorção", "Shield", 3],
        ["Iniciativa", "Zap", 12],
      ]
        .map(([label, icon, n]) =>
          btn(sheetIcons[icon] + "<b>" + n + "</b>" + label, "kpi"),
        )
        .join("") +
      "</div>",
  ],
  "Bandeja de poliedros": [
    shieldSource + "BeyondersShieldOrnaments.tsx",
    () =>
      '<div class="dice">' +
      Object.keys(dice)
        .map(
          (n) =>
            "<div>" + (sheetIcons[n] || die(n)) + steps(n, 12, 0) + "</div>",
        )
        .join("") +
      "</div>",
  ],
  "Escolha do Tecelão": [
    rollerSource + "NarrativeSymbol.tsx",
    (base) => base(),
  ],
  "Acordeão de poderes": [sheetComponents + "HumanityBar.tsx", sheetPowers],
  "Objetivo de cena": [
    shieldSource + "BeyondersShieldOrnaments.tsx",
    crystalObjective,
  ],
  "O Abismo Observa": [
    shieldSource + "BeyondersChaosOrb.tsx",
    () => btn(sheetIcons.seal + " O Abismo Observa", "modal", "primary"),
  ],
  "Ornamentos e emblemas": [
    shieldSource + "BeyondersShieldOrnaments.tsx",
    () =>
      '<div class="ornaments">' +
      [
        [
          '<img src="symbols/cantoneira.svg" width="32" height="32" alt="">',
          "Cantoneira",
        ],
        [sheetIcons.divider, "Divisor"],
        [sheetIcons.seal, "Olho do Abismo"],
        [sheetIcons.d12, "d12"],
        [emblem(), "Tolo"],
        [
          picture("../images/beyonders/pathways/Abyss_Symbol2.webp", ""),
          "Abismo",
        ],
      ]
        .map(([s, n]) => `<figure>${s}<figcaption>${n}</figcaption></figure>`)
        .join("") +
      "</div>",
  ],
};
