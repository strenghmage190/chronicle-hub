// Gravuras de Game-icons.net via Iconify (CC BY 3.0). Cores adaptadas ao perfil.
// https://game-icons.net/ · https://creativecommons.org/licenses/by/3.0/
const engravings = "@@engravings@@";
function glyph(key) {
  return `<svg class="glyph" aria-hidden="true" viewBox="0 0 512 512">${engravings[key.slice(3)]}</svg>`;
}
const situations = {
  Acrobacia: ["gi:acrobatic", "Atravesse o tronco molhado sem cair no rio."],
  Atletismo: ["gi:sprint", "Alcance a margem antes que a correnteza leve a corda."],
  Crime: ["gi:lockpicks", "Abra o cadeado da caixa de ferramentas."],
  Furtividade: ["gi:hooded-figure", "Passe pela vegetação sem denunciar sua posição."],
  Luta: ["gi:punch", "Solte o braço da mão que emerge do rio."],
  Pontaria: ["gi:on-target", "Acerte a corrente que prende o barco ao cais."],
  Vigor: ["gi:strong", "Resista ao frio da água enquanto procura a chave."],
  Aptidão: ["gi:open-book", "Use seu conhecimento para decifrar o caderno molhado."],
  Inspecionar: ["gi:magnifying-glass", "Examine as marcas de unhas na pedra da margem."],
  Máquinas: ["gi:gears", "Faça o motor do barco voltar a funcionar."],
  Medicina: ["gi:medical-pack", "Examine a ferida no pulso do barqueiro."],
  Ocultismo: ["gi:pentagram-rose", "Reconheça o símbolo riscado na casca da árvore."],
  Percepção: ["gi:look-at", "Localize a origem do assobio entre as árvores."],
  Sobrevivência: ["gi:compass", "Siga as pegadas que saem da água."],
  Tecnologia: ["gi:microchip", "Recupere a última mensagem do rádio da van."],
  Carisma: ["gi:talk", "Convença o barqueiro a levar a equipe até a outra margem."],
  Disciplina: ["gi:meditation", "Mantenha a calma ao ouvir sua voz do outro lado do rio."],
  Enganação: ["gi:drama-masks", "Faça o vigia acreditar que vocês são da equipe de resgate."],
  Intimidar: ["gi:screaming", "Faça o vigia soltar a chave do portão."],
  Intuição: ["gi:brain", "Descubra o que o barqueiro escondeu no depoimento."],
};
const trained = () => Object.keys(sheet.skills).filter((s) => sheet.skills[s] >= 6);
const baseSkill = (name) => name.split(" (")[0];
const skillAttr = (name) => R.attributes[R.skills.find((s) => s.name === baseSkill(name)).attr];
let selectedSkill = "";
function trainingScene() {
  const list = trained();
  if (!list.includes(selectedSkill))
    selectedSkill = [sheet.specialty, "Inspecionar", "Percepção"].find((s) => list.includes(s)) || list[0];
  const groups = attrs
    .map((a, i) => {
      const rows = list.filter((name) => skillAttr(name) === a);
      if (!rows.length) return "";
      return `<section><h3>${a} <span>d${values[i]}</span></h3>${rows
        .map(
          (name) =>
            `<button data-s="${name}" ${press(name === selectedSkill)} onclick="selectSkill(this)">
        ${glyph(situations[baseSkill(name)][0])}<span>${name.replace(/^Aptidão \((.+)\)$/, "$1")}</span><b>d${sheet.skills[name]}</b>
      </button>`,
        )
        .join("")}</section>`;
    })
    .join("");
  return (
    world() +
    `<div class="field">
    <div class="roster"><h1>Perícias</h1><p>${sheet.name} · ${list.length} treinos</p>
    <div class="training">${groups}</div></div>
    <div class="rehearse"><div class="pair" aria-live="polite">${pair()}</div>
    <button class="practice" onclick="practice()">${glyph("gi:perspective-dice-six-faces-random")}Rolar exemplo</button></div>
    ${action("Abrir o arsenal")}
  </div>`
  );
}
function pair(rolls) {
  const name = selectedSkill,
    a = skillAttr(name),
    d = values[attrs.indexOf(a)],
    k = sheet.skills[name];
  const result = rolls && R.evaluate(rolls, 0, 0, 7);
  const dieLabel = (label, face, index) =>
    `<div>${die(face, rolls?.[index] ?? face)}<span>${label} · d${face}</span></div>`;
  return `<div class="insignia">${dial()}${glyph(situations[baseSkill(name)][0])}</div>
    <h2>${name}</h2><p>${situations[baseSkill(name)][1]}</p>
    <div class="duet">${dieLabel(a, d, 0)}<i>+</i>${dieLabel(k === 8 ? "Especialista" : "Treino", k, 1)}</div>
    <div class="result">${result ? `<b>${result.total} · ${result.outcome}</b> · DT 7` : "Simulação · DT 7 · sem Pavor"}</div>`;
}
function selectSkill(el) {
  selectedSkill = el.dataset.s;
  for (const b of M.querySelectorAll(".training button")) b.setAttribute("aria-pressed", b === el);
  M.querySelector(".pair").innerHTML = pair();
  M.querySelector(".practice").lastChild.textContent = "Rolar exemplo";
  if (!still && !keyboard)
    artBeat(
      M.querySelector(".insignia .glyph"),
      { opacity: [0.25, 1], transform: ["scale(.72)", "none"] },
      240,
    );
}
function moveSkill(dir) {
  const buttons = [...M.querySelectorAll(".training button")];
  const i = buttons.findIndex((b) => b.dataset.s === selectedSkill);
  const next = buttons[(i + dir + buttons.length) % buttons.length];
  next.focus();
  selectSkill(next);
}
function practice() {
  const faces = [values[attrs.indexOf(skillAttr(selectedSkill))], sheet.skills[selectedSkill]];
  M.querySelector(".pair").innerHTML = pair(faces.map(R.rollFace));
  M.querySelector(".practice").lastChild.textContent = "Rolar de novo";
  if (still || keyboard) return;
  M.querySelectorAll(".duet .die").forEach((die, i) =>
    artBeat(
      die,
      [
        { transform: `translateY(-18%) rotate(${i ? 36 : -36}deg)`, opacity: 0.2 },
        { transform: "translateY(4%)", offset: 0.68 },
        { transform: "none", opacity: 1 },
      ],
      330,
      60 * i,
      artEase,
      "backwards",
    ),
  );
  artBeat(M.querySelector(".result"), { opacity: [0, 1] }, 180, 280, artEase, "backwards");
}

const marks = {
  "Soco-inglês": "gi:brass-knuckles",
  "Soqueira com Espinhos": "gi:mailed-fist",
  "Soqueira com Lâminas": "gi:wolverine-claws",
  Martelo: "gi:claw-hammer",
  Pistola: "gi:pistol-gun",
  Revólver: "gi:revolver",
  Arco: "gi:bow-arrow",
  Besta: "gi:crossbow",
  "Machado de bombeiro": "gi:fire-axe",
  Marreta: "gi:flat-hammer",
  Taser: "gi:tesla",
  Espingarda: "gi:winchester-rifle",
  "Faca Militar": "gi:trench-knife",
  Submetralhadora: "gi:m3-grease-gun",
  Espada: "gi:broadsword",
  Lança: "gi:thrown-spear",
  "Balas curtas (10)": "gi:bullets",
  "Balas longas (10)": "gi:heavy-bullets",
  "Cartuchos (10)": "gi:shotgun-rounds",
  "Flechas (10)": "gi:quiver",
  Mochila: "gi:knapsack",
  Amuleto: "gi:tribal-pendant",
  "Óculos Escuros": "gi:sunglasses",
  Bandoleira: "gi:belt",
  Coturno: "gi:steeltoe-boots",
  Jaleco: "gi:lab-coat",
  "Jaqueta de Couro": "gi:leather-vest",
  "Roupa de Ginástica": "gi:sleeveless-top",
  "Traje Social": "gi:bow-tie",
  "Proteção Antichama": "gi:fire-shield",
  "Proteção Anticorte": "gi:mail-shirt",
  "Proteção Antiperfuração": "gi:arrows-shield",
  "Proteção Balística": "gi:kevlar-vest",
  "Proteção de Choque": "gi:riot-shield",
  "Proteção Isolante": "gi:lightning-shield",
  "Proteção Química": "gi:gas-mask",
  "Proteção Radiológica": "gi:hazmat-suit",
  "Proteção Térmica": "gi:ice-shield",
  "Anti-Hemorrágico": "gi:bandage-roll",
  Betabloqueador: "gi:heart-beats",
  Cicatrizante: "gi:hand-bandage",
  Coagulante: "gi:heart-drop",
  Estimulante: "gi:syringe",
  Binóculos: "gi:binoculars",
  Celular: "gi:smartphone",
  Corda: "gi:rope-coil",
  "Decodificador Eletrônico": "gi:circuitry",
  "Estojo de Disfarces": "gi:domino-mask",
  Gazua: "gi:lockpicks",
  "Kit de Primeiros Socorros": "gi:first-aid-kit",
  Lanterna: "gi:flashlight",
  "Maleta de Medicamentos": "gi:medical-pack-alt",
  Notebook: "gi:laptop",
  "Armadilha de Presas Rubras": "gi:wolf-trap",
  "Bola de PEM": "gi:unstable-orb",
  "Fio Espiralado": "gi:wire-coil",
  "Máscara Espelhada": "gi:iron-mask",
  "Câmera Modificada": "gi:photo-camera",
  "Compêndio da Ordem": "gi:book-aura",
  "Lanterna de Estouro Ultravioleta": "gi:laser-burst",
  "Leitor Infravermelho": "gi:target-laser",
  "Medidor EMF": "gi:pulse",
  "Pó Revelador": "gi:powder",
  "Rádio Modificado": "gi:walkie-talkie",
  "Termômetro Diferencial": "gi:medical-thermometer",
  "Laboratório Portátil": "gi:test-tube-rack",
  "Laser de Varredura": "gi:laser-precision",
};

const shelfItems = (...groups) =>
  R.van.filter((group) => groups.includes(group.name)).flatMap((g) => g.items.map((item) => item.name));
const compartments = [
  ["À mão", "Mochila", "Espingarda", "Corda", "Lanterna", "Kit de Primeiros Socorros", "Rádio Modificado"],
  ["Armas", ...shelfItems("Simples", "Armas de dois espaços", "Táticas e históricas")],
  ["Munição", ...shelfItems("Munição")],
  ["Vestuário", ...shelfItems("Mochila", "Acessórios", "Vestuário")],
  ["Proteções", ...shelfItems("Proteções")],
  ["Medicamentos", ...shelfItems("Medicamentos")],
  ["Itens gerais", ...shelfItems("Itens gerais")],
  ["Paranormal", ...shelfItems("Paranormal")],
  ["Investigação", ...shelfItems("Investigação", "Instrumentos pesados")],
];
const normalize = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
let previousTray = 0,
  query = "";
function pack() {
  return (
    world() +
    `<div class="armory">
    <header><h1>Arsenal da van</h1>
    <label>${glyph("gi:magnifying-glass")}<input class="lookup" aria-label="Buscar em todo o arsenal" value="${html(query)}" type="search" placeholder="Buscar nos ${byName.length} itens" oninput="searchItems(this.value)"></label></header>
    <nav aria-label="Compartimentos">${compartments.map(([label, ...items], i) => `<button onclick="slide(${i})">${label}<span>${items.length}</span></button>`).join("")}</nav>
    <select class="shelfName" aria-label="Compartimento" onchange="slide(+this.value)">
    <option value="-2" disabled>Busca geral</option>${compartments.map(([label], i) => `<option value="${i}">${label}</option>`).join("")}<option value="-1">Minha carga</option></select>
    <div class="supply"><h2></h2><div class="pieces">${pieces()}</div></div>
    <div class="cargo"><button class="weight" onclick="slide(tray===-1?previousTray:-1)"></button>
    <div class="meter" aria-hidden="true"></div>
    <p class="warning" role="status"></p>
    <div class="manifest"></div></div>
    ${action("Ir até o rio", "if(cargo().valid)go(6)")}
 </div>`
  );
}
function searchItems(value) {
  query = value;
  slide(previousTray, true);
}
function slide(i, search = false) {
  if (!search) query = M.querySelector(".lookup").value = "";
  tray = i;
  if (i !== -1) previousTray = i;
  const list = M.querySelector(".pieces");
  list.innerHTML = pieces();
  list.scrollTop = 0;
  updateCargo();
}
function pieces() {
  const term = normalize(query);
  const names = term
    ? byName.map((x) => x.name).filter((s) => normalize(s).includes(term))
    : tray === -1
      ? Object.keys(bag)
      : compartments[tray].slice(1);
  if (!names.length)
    return term
      ? "<p>Nenhum item encontrado. Tente outro nome.</p>"
      : '<p>Sua carga está vazia. <button onclick="slide(previousTray)">Voltar ao arsenal</button></p>';
  return names
    .map((name) => {
      const i = byName.findIndex((x) => x.name === name);
      const { cost } = byName[i];
      return `<div class="piece">
 <button class="take" data-add="${i}" aria-label="Levar ${name}" onclick="equip(${i},1)">
 ${glyph(marks[name])}<span><b>${name}</b><small>${name === "Mochila" ? "+2 espaços" : N(cost) + (cost === 1 ? " espaço" : " espaços")}</small></span></button>
 <div class="qty"><button aria-label="Retirar ${name}" onclick="equip(${i},-1)">−</button><b></b><button aria-label="Somar ${name}" onclick="equip(${i},1)">+</button></div></div>`;
    })
    .join("");
}
function slot(name, delta) {
  const next = { ...bag, [name]: (bag[name] || 0) + delta };
  if (next[name] === 0) delete next[name];
  return next;
}
function equip(i, delta) {
  const { name } = byName[i],
    next = slot(name, delta);
  if (next[name] < 0) return;
  if (!R.loadout(values[0], next).valid && (delta > 0 || name === "Mochila")) {
    M.querySelector(".warning").textContent = "Falta espaço. Retire outra peça primeiro.";
    return;
  }
  const piece = M.querySelector(`[data-add="${i}"]`)?.closest(".piece");
  const focused = document.activeElement;
  const side = focused.closest(".manifest");
  const near = piece?.nextElementSibling || piece?.previousElementSibling;
  bag = next;
  if (tray === -1 && !bag[name]) {
    piece.remove();
    if (!near) M.querySelector(".pieces").innerHTML = pieces();
  }
  updateCargo();
  if (focused.disabled || !focused.isConnected) {
    const target = piece?.isConnected ? piece : near;
    const fallback = side
      ? side.querySelector(`[data-id="${i}"]`) || side.querySelector("button")
      : target?.querySelector("button:enabled");
    (fallback || M.querySelector(".weight")).focus({ preventScroll: true });
  }
  if (!still && !keyboard) artBeat(M.querySelector(".weight b"), { transform: ["scale(1.12)", "none"] }, 190);
}
function updateCargo() {
  const c = cargo(),
    searching = !!normalize(query);
  const current = searching ? -2 : tray;
  M.querySelector(".shelfName").value = current;
  M.querySelectorAll("nav button").forEach((b, i) => b.setAttribute("aria-pressed", i === current));
  M.querySelector(".supply h2").textContent = searching
    ? "Resultados"
    : tray === -1
      ? "Minha carga"
      : compartments[tray][0];
  for (const el of M.querySelectorAll(".piece")) {
    const add = el.querySelector(".take");
    const { name } = byName[add.dataset.add],
      count = bag[name] || 0;
    const blocked = !R.loadout(values[0], slot(name, 1)).valid;
    add.disabled = blocked;
    el.querySelector(".qty button:last-child").disabled = blocked;
    el.querySelector(".qty button:first-child").disabled = !count;
    el.classList.toggle("has", !!count);
    el.querySelector(".qty b").textContent = count;
  }
  const weight = M.querySelector(".weight");
  weight.innerHTML = `${glyph("gi:backpack")}${tray === -1 ? "Ver arsenal" : "Minha carga"}<b>${N(c.used)} / ${c.max}</b>`;
  weight.setAttribute("aria-pressed", tray === -1);
  const meter = M.querySelector(".meter");
  meter.style.setProperty("--limit", (c.normal / c.max) * 100 + "%");
  meter.style.setProperty("--used", Math.min(100, (c.used / c.max) * 100) + "%");
  meter.style.setProperty("--max", c.max);
  const warning = M.querySelector(".warning");
  warning.classList.toggle("over", c.slow);
  warning.textContent = !c.valid
    ? `Excesso de carga. Retire ${N(c.used - c.max)} para seguir.`
    : c.slow
      ? `Lento · ${N(c.used - c.normal)} acima do limite normal`
      : `Até ${c.normal} espaços sem penalidade`;
  const manifest = M.querySelector(".manifest");
  const scroll = manifest.scrollTop;
  manifest.innerHTML =
    Object.entries(bag)
      .map(([name, q]) => {
        const i = byName.findIndex((x) => x.name === name);
        return `<button data-id="${i}" aria-label="Devolver ${name}" onclick="equip(${i},-1)"><span>${q}×</span>${name}<b>−</b></button>`;
      })
      .join("") || `<p>Selecione um item para levar.</p>`;
  manifest.scrollTop = scroll;
  M.querySelector(".action").disabled = !c.valid;
}
