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
function constellation(list) {
  const points = list.map((_, i) => {
    const theta = (2 * Math.PI * i) / list.length;
    return [50 + 38 * Math.sin(theta), 50 - 38 * Math.cos(theta)];
  });
  const paths = points
    .map((p, i) => `M${p}L${points[(i + 2) % list.length]} M${p}L${points[(i + 3) % list.length]}`)
    .join(" ");
  return `<div class="training star">
  <svg class="map" viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width=".25" aria-hidden="true">
    <circle cx="50" cy="50" r="38" stroke-dasharray=".25 1.2" stroke-width=".65"/>
    <circle cx="50" cy="50" r="40" opacity=".55"/>
    <path d="${paths}" opacity=".37"/>
    <circle cx="50" cy="50" r="23" stroke-dasharray=".45 1.6" stroke-width="1"/>
    <circle cx="50" cy="50" r="21.4"/>
    <path class="ray" pathLength="1" d="M${points[list.indexOf(selectedSkill)]}L50 50"/>
  </svg>
  <div class="insignia" aria-hidden="true">${emblem()}</div>
  ${list
    .map((name, i) => {
      const short = name.replace(/^Aptidão \((.+)\)$/, "$1");
      const d = sheet.skills[name];
      return `<button data-s="${name}" data-pt="${points[i]}" style="--aside:${Math.sign(points[i][0] - 50) * (points[i][1] > 76 ? 2.6 : points[i][1] < 38 ? 2 : 0)}cqw;left:${points[i][0]}%;top:${points[i][1]}%" aria-label="${name}, ${skillAttr(name)}, d${d}" ${press(name === selectedSkill)} onclick="selectSkill(this)">
      <span class="sigil">${glyph(situations[baseSkill(name)][0])}</span>
      <span class="starname">${short}${d === 8 ? "<sup>✦</sup>" : ""}</span></button>`;
    })
    .join("")}</div>`;
}
function emblem() {
  const attribute = skillAttr(selectedSkill);
  return `${glyph(situations[baseSkill(selectedSkill)][0])}<span>${attribute} · d${values[attrs.indexOf(attribute)]}</span>`;
}
function trainingScene() {
  const list = trained();
  if (!list.includes(selectedSkill))
    selectedSkill = [sheet.specialty, "Inspecionar", "Percepção"].find((s) => list.includes(s)) || list[0];
  return (
    world() +
    `<div class="field">
    <header><h1>Perícias</h1><p class="mono">${sheet.name} · ${list.length} treinos</p></header>
    ${constellation(list)}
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
    `<div>${die(face, rolls?.[index] ?? "d" + face)}<span>${label}${rolls ? " · d" + face : ""}</span></div>`;
  return `<h2>${name}</h2><p>${situations[baseSkill(name)][1]}</p>
  <div class="duet">${dieLabel(a, d, 0)}<i>+</i>${dieLabel(k === 8 ? "Especialista" : "Treino", k, 1)}</div>
  <div class="result">${result ? `<b>${result.total} · ${result.outcome}</b> · DT 7` : "Simulação · DT 7 · sem Pavor"}</div>`;
}
function selectSkill(el) {
  selectedSkill = el.dataset.s;
  for (const b of M.querySelectorAll(".training button")) b.setAttribute("aria-pressed", b === el);
  const ray = M.querySelector(".ray");
  ray.setAttribute("d", "M" + el.dataset.pt + "L50 50");
  M.querySelector(".insignia").innerHTML = emblem();
  M.querySelector(".pair").innerHTML = pair();
  M.querySelector(".practice").lastChild.textContent = "Rolar exemplo";
  if (still || keyboard) return;
  const mark = M.querySelector(".insignia");
  const attribute = skillAttr(selectedSkill);
  const lines = {
    Físico: "M50 24L54 11 50 13 53 0M68 36L83 25 80 33 99 18M72 62L86 64 83 59 100 70M50 74L46 88 53 86 49 100M30 64L13 78 17 70 0 80M30 35L14 30 17 37 1 23",
    Mente: "M50 4L90 73H10ZM50 96L10 27H90ZM50 3L97 50 50 97 3 50Z",
    Emoção: "M0 50Q50 -8 100 50Q50 108 0 50ZM8 50Q50 4 92 50Q50 96 8 50ZM50 22a28 28 0 1 0 .01 0",
  };
  mark.insertAdjacentHTML("afterbegin", `<svg class="trace" viewBox="0 0 100 100" fill="none" stroke="currentColor">
    <path d="${lines[attribute]}" pathLength="1" stroke-dasharray="1 1"/></svg>`);
  const trace = mark.firstElementChild;
  artBeat(trace.firstElementChild, {strokeDashoffset: [1, 0]}, 360, 30, "ease-out", "backwards");
  artBeat(trace, [
    {scale: ".62", rotate: attribute === "Mente" ? "-40deg" : "0deg", opacity: .8},
    {scale: "1", rotate: "0deg", opacity: 1, offset: .54},
    {scale: "1.13", opacity: 0},
  ], attribute === "Físico" ? 490 : 740, 0, "ease-out").finished.then(
    () => trace.remove(), () => trace.remove(),
  );
  ray.getAnimations().forEach((a) => a.cancel());
  artBeat(ray, { strokeDashoffset: [1, 0] }, 220);
  artBeat(
    M.querySelector(".insignia .glyph"),
    { opacity: [0.2, 1], transform: ["scale(.67)", "none"] },
    210,
    80,
    artEase,
    "backwards",
  );
  artBeat(M.querySelector(".duet"), { opacity: [0.45, 1], transform: ["translateY(-7px)", "none"] }, 220);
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
  artBeat(
    M.querySelector(".result"),
    { opacity: [0, 1], transform: ["scale(1.5)", "none"] },
    180,
    280,
    artEase,
    "backwards",
  );
  artBeat(
    M.querySelector(".insignia .glyph"),
    { filter: ["brightness(2.3)", "brightness(1)"], scale: [1.26, 1] },
    410,
  );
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
  ["À mão", "Rádio Modificado", "Espingarda", "Mochila", "Lanterna", "Corda", "Câmera Modificada"],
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
// Recortes da pasta Imagens do material Gamma. Os outros objetos usam as gravuras.
const props = {
  "Câmera Modificada": "@@artCA@@",
  "Compêndio da Ordem": "@@artCO@@",
  "Lanterna de Estouro Ultravioleta": "@@artLU@@",
  "Leitor Infravermelho": "@@artLE@@",
  "Medidor EMF": "@@artME@@",
  "Pó Revelador": "@@artPO@@",
  "Rádio Modificado": "@@artRA@@",
  "Termômetro Diferencial": "@@artTE@@",
  "Laboratório Portátil": "@@artLB@@",
  "Laser de Varredura": "@@artLA@@",
};
let inspected = byName.findIndex((x) => x.name === "Rádio Modificado");
function pack() {
  return (
    world('<div class="beam"></div>') +
    `<div class="armory">
  <header><h1>Arsenal da van</h1>
  <label>${glyph("gi:magnifying-glass")}<input class="lookup" aria-label="Buscar em todo o arsenal" value="${html(query)}" type="search" placeholder="Buscar item" oninput="searchItems(this.value)"></label></header>
  <nav aria-label="Compartimentos">${compartments.map(([label, ...items], i) => `<button onclick="slide(${i})">${label}<span>${items.length}</span></button>`).join("")}</nav>
  <select class="shelfName" aria-label="Compartimento" onchange="slide(+this.value)"><option value="-2" disabled>Busca geral</option>${compartments.map(([label], i) => `<option value="${i}">${label}</option>`).join("")}<option value="-1">Minha carga</option></select>
  <div class="supply">
    <div class="exhibit">
     <button class="prevItem" aria-label="Item anterior" onclick="stepItem(-1)">‹</button>
     <div class="picture"></div>
     <button class="nextItem" aria-label="Próximo item" onclick="stepItem(1)">›</button>
     <div class="caption" aria-live="polite"></div>
     <div class="handling"><button class="give" onclick="equip(inspected,-1)">−</button>
       <button class="stow" onclick="equip(inspected,1)">Levar</button></div>
    </div>
    <div class="pieces">${pieces()}</div>
  </div>
  <div class="cargo"><button class="weight" onclick="slide(tray===-1?previousTray:-1)"></button>
  <div class="meter" aria-hidden="true"></div>
  <p class="warning" role="status"></p><div class="manifest"></div></div>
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
  delete M.querySelector(".picture").dataset.item;
  list.innerHTML = pieces();
  list.scrollLeft = 0;
  inspected = -1;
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
      return `<div class="piece">
   <button class="inspect" aria-label="Examinar ${name}" onclick="examine(${i})">${glyph(marks[name])}<span>${name}</span></button>
   <div class="qty"><button aria-label="Retirar ${name}" onclick="equip(${i},-1)">−</button><b></b>
   <button class="take" data-add="${i}" aria-label="Levar ${name}" onclick="equip(${i},1)">+</button></div>
 </div>`;
    })
    .join("");
}
function stepItem(delta) {
  const buttons = [...M.querySelectorAll(".take")];
  if (!buttons.length) return;
  const index = buttons.findIndex((b) => +b.dataset.add === inspected);
  examine(+buttons[(index + delta + buttons.length) % buttons.length].dataset.add, delta);
}
function examine(i, dir = 1) {
  const list = M.querySelector(".pieces");
  const selected = list.querySelector(`[data-add="${i}"]`) || list.querySelector(".take");
  const exhibit = M.querySelector(".exhibit"),
    picture = exhibit.querySelector(".picture");
  exhibit.hidden = !selected;
  if (!selected) {
    picture.replaceChildren();
    delete picture.dataset.item;
    inspected = -1;
    return;
  }
  inspected = +selected.dataset.add;
  const { name, cost } = byName[inspected],
    count = bag[name] || 0;
  const item = selected.closest(".piece");
  for (const el of list.children) el.querySelector(".inspect").setAttribute("aria-pressed", el === item);
  const pos = item.offsetLeft + item.offsetWidth / 2 - list.clientWidth / 2;
  list.scrollTo({ left: pos, behavior: still || keyboard || M.inert ? "instant" : "smooth" });
  if (picture.dataset.item !== name) {
    picture.dataset.item = name;
    picture.innerHTML = props[name]
      ? `<img class="subject" src="${props[name]}" alt="">`
      : `<div class="subject print">${glyph(marks[name])}</div>`;
    const position = [...list.children].indexOf(item) + 1;
    exhibit.querySelector(".caption").innerHTML =
      `<h2>${name}</h2><small>${position} / ${list.children.length} &nbsp; · &nbsp; ${name === "Mochila" ? "Vestir · +2 espaços" : N(cost) + (cost === 1 ? " espaço" : " espaços")}</small>`;
    if (!still && !keyboard && !M.inert) {
      const beam = M.querySelector(".beam");
      beam.getAnimations().forEach((a) => a.cancel());
      artBeat(beam, { opacity: [0.55, 1], translate: [dir * 7 + "%", "0%"] }, 340);
      artBeat(
        picture.firstChild,
        {
          transform: [`translateX(${dir * 14}%) rotate(${dir * 7}deg) scale(.86)`, "none"],
          opacity: [0.18, 1],
        },
        290,
      );
    }
  }
  exhibit.querySelectorAll(".nextItem,.prevItem").forEach((b) => (b.disabled = list.children.length === 1));
  const stow = exhibit.querySelector(".stow"),
    give = exhibit.querySelector(".give");
  give.disabled = !count;
  give.setAttribute("aria-label", "Devolver uma unidade de " + name);
  stow.disabled = selected.disabled;
  stow.textContent =
    count && name === "Mochila"
      ? "Vestida"
      : selected.disabled
        ? "Sem espaço"
        : count
          ? "Levar mais · " + count + " na carga"
          : name === "Mochila"
            ? "Vestir mochila"
            : "Adicionar à carga";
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
  const origin = (
    focused.closest(".handling") || side ? M.querySelector(".subject") : piece?.querySelector(".glyph")
  )?.getBoundingClientRect();
  if (piece) inspected = i;
  bag = next;
  if (tray === -1 && !bag[name]) {
    piece.remove();
    if (near) inspected = +near.querySelector(".take").dataset.add;
    if (!near) M.querySelector(".pieces").innerHTML = pieces();
  }
  updateCargo();
  if (focused.disabled || !focused.isConnected || focused.closest("[hidden]")) {
    const target = piece?.isConnected ? piece : near;
    const fallback = focused.closest("[hidden]")
      ? M.querySelector(".weight")
      : focused.closest(".handling")
        ? M.querySelector(".handling button:enabled")
        : side
          ? side.querySelector(`[data-id="${i}"]`) || side.querySelector("button")
          : target?.querySelector("button:enabled");
    (fallback || M.querySelector(".weight")).focus({ preventScroll: true });
  }
  transfer(name, delta, origin);
}
function updateCargo() {
  const c = cargo(),
    searching = !!normalize(query);
  const current = searching ? -2 : tray;
  M.querySelector(".shelfName").value = current;
  M.querySelectorAll("nav button").forEach((b, i) => b.setAttribute("aria-pressed", i === current));
  for (const el of M.querySelectorAll(".piece")) {
    const add = el.querySelector(".take");
    const { name } = byName[add.dataset.add],
      count = bag[name] || 0;
    const blocked = !R.loadout(values[0], slot(name, 1)).valid;
    add.disabled = blocked;
    el.querySelector(".qty button:first-child").disabled = !count;
    el.classList.toggle("has", !!count);
    el.querySelector(".qty b").textContent = count;
  }
  examine(inspected);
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

// A carga muda imediatamente. A silhueta só indica o destino da peça.
function transfer(name, delta, origin) {
  if (still || keyboard || !origin) return;
  const weight = M.querySelector(".weight .glyph").getBoundingClientRect();
  const base = M.getBoundingClientRect();
  const sprite = document.createElement("div");
  sprite.className = "carry";
  sprite.setAttribute("aria-hidden", "true");
  sprite.innerHTML = glyph(marks[name]);
  M.append(sprite);
  const x = (box) => box.left + box.width / 2 - base.left;
  const y = (box) => box.top + box.height / 2 - base.top;
  const place = (a, b, s, angle) =>
    `translate(${a}px,${b}px) translate(-50%,-50%) rotate(${angle}deg) scale(${s})`;
  const lift = Math.min(88, Math.max(20, y(weight) - 32));
  const route = [
    { transform: place(x(origin), y(origin), 1, 0), opacity: 1 },
    { transform: place((x(origin)+x(weight))/2, Math.min(y(origin),y(weight)) - lift, 1.08, -24), offset: .46 },
    { transform: place(x(weight), y(weight) - 24, .58, 9), clipPath: "inset(0 0 0% 0)", opacity: 1, offset: .8 },
    { transform: place(x(weight), y(weight) + 6, .42, 0), clipPath: "inset(0 0 100% 0)", opacity: 0 },
  ];
  const pack = [
    { scale:"1", rotate:"0deg" }, { scale:"1.32 1.08", rotate:"-8deg", offset: .52 },
    { scale:"1.23 .8", rotate:"5deg", offset: .75 }, { scale:"1", rotate:"0deg" },
  ];
  artBeat(M.querySelector(".weight .glyph"), delta > 0 ? pack : pack.reverse(), 390, delta > 0 ? 205 : 0, "ease-in-out");
  artBeat(sprite, delta > 0 ? route : route.reverse(), 480, 0, "ease-in-out").finished.then(
    () => sprite.remove(),
    () => sprite.remove(),
  );
  artBeat(M.querySelector(".weight b"), { transform: ["scale(1.12)", "none"] }, 185, delta > 0 ? 410 : 0);
}
