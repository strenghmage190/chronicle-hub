const roles = [
  [
    "Analista",
    "Análise",
    "#8cb4ee",
    "#183e73",
    "Escuto o ritmo das batidas.",
    "A terceira batida vem de dentro do quarto. Você é a única pessoa que percebe.",
    "Você encontra o detalhe que muda a leitura da cena.",
    "Depois da rolagem, gaste 1 marcador para aumentar ou diminuir uma face em 1.",
    4,
    "Faltou um ponto para identificar de onde veio o som.",
    "Ajustar para 5",
    "Você ajustou o dado de 4 para 5. A voz sai do rádio no chão.",
  ],
  [
    "Executor",
    "Ímpeto",
    "#ed8881",
    "#822126",
    "Abro a porta antes da próxima batida.",
    "O corredor está vazio. A maçaneta resiste. Você toma distância para tentar de novo.",
    "Uma falha relevante dá impulso à sua próxima ação.",
    "Gaste 1 espaço para somar d4 ou 3 para elevar um atributo em um passo até o fim da cena.",
    3,
    "A porta emperrou. Você tem 1 espaço de Ímpeto.",
    "Somar um d4",
    "O d4 soma 3 ao seu 4. Com 7, a porta cede.",
  ],
  [
    "Vigilante",
    "Prontidão",
    "#86c59d",
    "#16533b",
    "Puxo minha equipe para trás.",
    "Uma mão atravessa a fresta. Seus companheiros já estão fora de alcance.",
    "Você reage a tempo de dar outra chance a alguém.",
    "Uma vez por rodada, gaste 2 PD para rerrolar um dado seu ou de outro ser em alcance curto. O dado precisa mostrar mais de 1.",
    1,
    "Sua parceira tirou 2 no dado. Ela ainda está ao seu alcance.",
    "Rerrolar por 2 PD",
    "O 2 virou 6. Sua parceira recua a tempo.",
  ],
];
const shapes = [
  '<path d="M19 50Q50 10 81 50Q50 90 19 50ZM29 64 50 21 71 64Z"/><circle cx="50" cy="50" r="13"/><path fill="currentColor" d="m50 43 5 7-5 7-5-7Z"/>',
  '<path d="M53 16 26 55 47 50 39 84 76 39 54 44 68 20ZM23 69 34 61M71 31 79 24"/>',
  '<path d="m50 19 24 12v17Q72 66 50 81 28 66 26 48V31Z M33 46Q50 25 67 46 50 67 33 46Z"/><circle cx="50" cy="46" r="6" fill="currentColor"/><path d="M50 57v13"/>',
];
function seal(i) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 100 100" class="seal" stroke="currentColor" fill="none"><circle cx="50" cy="50" r="43" stroke-dasharray="2 4"/><circle cx="50" cy="50" r="38" stroke-width=".8"/><path d="M50 1 99 50 50 99 1 50Z M16 16 84 84 M84 16 16 84" opacity=".48"/><path d="M50 1v17m0 64v17M1 50h17m64 0h17" stroke-width="2"/><g stroke-width="2.5" stroke-linejoin="round">' +
    shapes[i] +
    "</g></svg>"
  );
}

const faces = [4, 6, 8, 10, 12, 20];
const shapesV = {
  4: [
    [50, 6],
    [96, 89],
    [4, 89],
  ],
  6: [
    [11, 11],
    [89, 11],
    [89, 89],
    [11, 89],
  ],
  8: [
    [50, 3],
    [91, 26],
    [91, 74],
    [50, 97],
    [9, 74],
    [9, 26],
  ],
  10: [
    [50, 2],
    [97, 50],
    [50, 98],
    [3, 50],
  ],
  12: [
    [50, 4],
    [96, 37],
    [78, 92],
    [22, 92],
    [4, 37],
  ],
  20: [
    [50, 2],
    [94, 22],
    [99, 70],
    [50, 98],
    [1, 70],
    [6, 22],
  ],
};
const tinctures = [
  ["#9dc6fd", "#244d88", "#0a1529", "#ecf6ff", "#5e94dd"],
  ["#f79486", "#932435", "#260e12", "#fff0dd", "#d75443"],
  ["#91d8b9", "#1d694c", "#0a211d", "#ebfff0", "#429c74"],
  ["#d6acff", "#6b358a", "#21122c", "#fbecff", "#ad75cf"],
  ["#dfb76c", "#80521b", "#221c11", "#fff6db", "#bd8943"],
];
const profiles = ["Analista", "Executor", "Vigilante"];
const motifs = [
  '<path d="M2 50Q50 -8 98 50Q50 108 2 50ZM8 41Q50 -7 92 41M8 59Q50 107 92 59M50 5V17M50 83V95M15 21L24 30M85 21L76 30M15 79L24 70M85 79L76 70"/><circle cx="50" cy="50" r="42" stroke-dasharray="1 6.33" stroke-width="2"/><path d="M50 9L54 17L50 25L46 17ZM50 91L54 83L50 75L46 83Z" fill="currentColor"/>',
  '<path d="M3 70L24 36L12 43L45 4 32 31 41 27 16 61 25 57ZM97 30L76 64 88 57 55 96 68 69 59 73 84 39 75 43Z" fill="currentColor"/><path d="M15 76L35 46M65 54L85 24M4 53L17 29M83 71L96 47M25 79L39 58M61 42L75 21M39 19L51 3M61 81L49 97" stroke-width="2"/>',
  '<path d="M50 3L89 19V46Q89 76 50 97Q11 76 11 46V19ZM50 12L80 25V47Q80 72 50 87Q20 72 20 47V25Z" stroke-width="2"/><path d="M8 15L8 51 17 67 14 28 39 11ZM92 15L92 51 83 67 86 28 61 11Z M50 73L57 82L50 95L43 82Z" fill="currentColor"/><path d="M3 25V58L14 72M97 25V58L86 72M23 81L50 99L77 81"/>',
  '<path d="M9 29Q50 -10 91 29Q50 62 9 29ZM11 48L1 60 18 71 16 83 45 97M89 48L99 60 82 71 84 83 55 97M40 11L28 4 29 14M60 11L72 4 71 14"/><circle cx="50" cy="50" r="45" stroke-dasharray="1 5"/>',
  '<path d="M50 3L97 50 50 97 3 50ZM50 12L88 50 50 88 12 50Z"/><path d="M50 2V28M50 72V98M2 50H28M72 50H98" stroke-width="5"/>',
];
function dieArt(d, kind, light = false, large = false) {
  const [ice, ink, night, bone, glint] = tinctures[kind],
    color = light ? ink : ice;
  const pts = shapesV[d],
    cy = d === 4 ? 60 : d === 12 ? 54 : 50;
  const poly = (k) => pts.map(([x, y]) => [50 + (x - 50) * k, cy + (y - cy) * k]);
  const outer = poly(large ? 0.77 : 0.98),
    inner = poly(large ? 0.56 : 0.74),
    n = pts.length;
  const path = (arr) => "M" + arr.join("L") + "Z";
  const facet = outer
    .map(
      (p, i) =>
        '<path d="' +
        path([p, outer[(i + 1) % n], inner[(i + 1) % n], inner[i]]) +
        '" fill="' +
        (i % 2 ? ice : glint) +
        '" opacity="' +
        (i % 2 ? 0.62 : 0.32) +
        '"/><path d="' +
        path([p, inner[(i + 1) % n], inner[i]]) +
        '" fill="' +
        night +
        '" opacity=".52"/>',
    )
    .join("");
  const icon =
    '<g fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="1.4" color="' +
    color +
    '">' +
    motifs[kind] +
    "</g>";
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 100 100">' +
    (large ? icon : "") +
    '<path d="' +
    path(outer) +
    '" fill="' +
    night +
    '" stroke="' +
    color +
    '" stroke-linejoin="round" stroke-width="' +
    (large ? 1.7 : 4.7) +
    '"/>' +
    facet +
    '<path d="' +
    path(inner) +
    '" stroke="' +
    ice +
    '" stroke-opacity=".6" fill="' +
    night +
    '" stroke-width="' +
    (large ? 1.1 : 2.6) +
    '"/>' +
    (large
      ? '<g fill="' +
        bone +
        '">' +
        outer.map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="1.3"/>').join("") +
        "</g>"
      : "") +
    "</svg>"
  );
}

const steps = ["Perfil", "Vocação", "Atributos", "Perícias", "Credencial"];
const paths = [
  "M20 33Q1 20 8 12Q14 6 20 14Q26 6 32 12Q39 20 20 33ZM4 20H36",
  "M15 5H25V15H35V25H25V35H15V25H5V15H15Z M20 12V28M12 20H28",
  "M20 3V37M3 20H37M20 6L34 20L20 34L6 20Z M16 20L20 16L24 20L20 24Z",
  "M5 4L12 6L32 32M35 4L28 6L8 32M5 25L15 35M25 35L35 25M5 4L6 12L18 23M35 4L34 12L22 23",
  "M20 12Q12 5 4 8V29Q12 27 20 34Q28 27 36 29V8Q28 5 20 12V34M8 14L16 17M24 17L32 14",
  "M2 20Q20 -1 38 20Q20 41 2 20ZM20 13A7 7 0 1 0 20.01 13M20 2V8M20 32V38",
  "M20 4L36 20L20 36L4 20ZM20 10L30 20L20 30L10 20ZM3 20H37",
  "M20 4Q19 15 29 19L29 10Q42 31 20 36Q-2 30 12 14L13 22Q20 16 20 4ZM20 23L25 32H15Z",
  "M20 4L33 10V20Q33 29 20 36Q7 29 7 20V10ZM12 14L20 26L28 14M20 7V35",
  "M20 2L24 15L38 20L24 25L20 38L16 25L2 20L16 15ZM7 7L13 13M27 27L33 33M33 7L27 13M13 27L7 33",
];
const voc = [
  ["Cativante", "+1 ponto de relação. Pode começar com uma afinidade."],
  ["Curandeiro", "Ao curar, recupere mais 2 PV ou PD."],
  ["Focado", "Escolha um atributo para reforçar."],
  ["Marcial", "Ataque com +d6 por 2 PD. Escolha uma proficiência."],
  ["Mentor", "Ajudar com DT 7 e oferecer o resultado alto."],
  ["Observador", "Examinar ganha um d4. Você pode investigar com duas perícias."],
  ["Perito", "Escolha uma perícia para se especializar."],
  ["Resoluto", "Seus PD máximos aumentam em 3."],
  ["Robusto", "Seus PV máximos aumentam em 3."],
  ["Talentoso", "Escolha um poder."],
];
const attrs = ["Físico", "Mente", "Emoção"],
  skills = [
    ["Acrobacia", "Atletismo", "Crime", "Furtividade", "Luta", "Pontaria", "Vigor"],
    ["Aptidão", "Inspecionar", "Máquinas", "Medicina", "Ocultismo", "Percepção", "Sobrevivência", "Tecnologia"],
    ["Carisma", "Disciplina", "Enganação", "Intimidar", "Intuição"],
  ];

function icon(i) {
  return (
    '<svg aria-hidden="true" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="' +
    paths[i] +
    '"/></svg>'
  );
}

const $ = (s) => document.querySelector(s),
  M = $("main"),
  body = document.body,
  cut = $("#cut"),
  fx = $("#fx"),
  ctx = fx.getContext("2d"),
  frame = $("#frame");
// Carta celeste de Petrus Apianus, domínio público. https://commons.wikimedia.org/wiki/File:Constellation_Volvelle,_Petrus_Apianus.jpg
const chapters = [
  "I · A cabana",
  "I · Instinto",
  "I · Vocação",
  "II · Ocupação",
  "III · A quarta sombra",
  "III · Arsenal",
  "IV · Água parada",
  "IV · Credencial",
];
const mediaMotion = matchMedia("(prefers-reduced-motion: reduce)");
let found = false,
  page = 0,
  role = 0,
  v = 5,
  at = 1,
  agent = "",
  tried = false,
  turn = 0,
  still = mediaMotion.matches,
  burst = 0,
  cutAnim,
  raf = 0;
const jobs = R.occupations,
  byName = R.van.flatMap((g) => g.items);
let job = 6,
  sheet = R.createBeginner(jobs[job].name, "Observador"),
  values = sheet.attributes,
  choices = {},
  bag = {},
  tray = 0,
  bond = "",
  power = "";
const html = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const cargo = () => R.loadout(values[0], bag),
  packNames = () =>
    Object.entries(bag)
      .filter(([, q]) => q)
      .map(([s, q]) => (q > 1 ? q + "× " : "") + s)
      .join(", ");
const N = (n) => String(n).replace(".", ",");
const bind = () => {
  sheet = R.createBeginner(jobs[job].name, voc[v][0], choices[v]);
  values = sheet.attributes;
};
const mini = (a, b) => '<button class="minor" onclick="' + b + '">' + a + "</button>";
function engrave() {
  const name = voc[v][0],
    opts = R.specialties[name];
  if ((opts || v === 9) && !document.querySelector("main .rite")) {
    const box = document.createElement("dialog");
    box.className = "rite";
    box.innerHTML =
      "<small>Marca de " +
      name +
      "</small><h2>" +
      { 2: "Qual atributo?", 3: "Qual proficiência?", 6: "Qual perícia?", 9: "Qual poder da mesa?" }[v] +
      "</h2>" +
      (opts
        ? '<div class="options">' +
          opts
            .map(
              (s, i) =>
                "<button " + press(choices[v] === s) + ' onclick="setSpecialty(' + i + ')">' + s + "</button>",
            )
            .join("") +
          "</div>"
        : '<p>O Gamma deixa o catálogo de poderes para a mesa. Registre um poder acordado com o Mestre.</p><input aria-label="Poder geral" required maxlength="48" placeholder="Nome do poder" value="' +
          html(power) +
          '">' +
          action("Gravar poder", "setSpecialty(0)")) +
      mini("Voltar ao disco", "this.closest('dialog').close()");
    M.append(box);
    box.onclose = () => box.remove();
    box.oncancel = (e) => e.stopPropagation();
    box.showModal();
    return;
  }
  go(3);
}
function setSpecialty(i) {
  const input = $("dialog input");
  if (input) {
    power = input.value.trim();
    if (!power) {
      input.focus();
      return;
    }
  }
  choices[v] = input ? power : R.specialties[voc[v][0]][i];
  $("dialog").remove();
  go(3);
}
function updateJob(i) {
  job = (i + jobs.length) % jobs.length;
  bind();
  draw(".jobName");
  inkArms();
}
function attr(i) {
  at = i;
  draw(".attr[aria-pressed=true]");
  inkArms();
}
function rollJob() {
  updateJob(Math.floor(Math.random() * 12));
}
function showJobs() {
  const d = document.createElement("dialog");
  d.className = "rite";
  d.innerHTML =
    '<small>Ato II · Nível 1</small><h2>Ocupação</h2><div class="options">' +
    jobs
      .map(
        (x, i) =>
          "<button " +
          press(job === i) +
          ' onclick="updateJob(' +
          i +
          ')">' +
          (i + 1) +
          " · " +
          x.name +
          "</button>",
      )
      .join("") +
    "</div>" +
    mini("Voltar", "this.closest('dialog').close()");
  M.append(d);
  d.onclose = () => d.remove();
  d.showModal();
}
function training() {
  const trained = Object.keys(sheet.skills).filter((s) => sheet.skills[s] >= 6);
  return (
    '<div class="training">' +
    trained
      .map(
        (s) =>
          '<button onclick="showPair(this)" data-s="' +
          s +
          '">' +
          die(sheet.skills[s]) +
          s.replace("Aptidão (", "").replace(")", "") +
          "</button>",
      )
      .join("") +
    "</div>"
  );
}
function showPair(el) {
  const name = el.dataset.s,
    i = skills.findIndex((list) => list.includes(name.startsWith("Aptidão") ? "Aptidão" : name));
  $(".pair").textContent = attrs[i] + " d" + values[i] + " + " + name + " d" + sheet.skills[name];
  if (!keyboard) burst = performance.now();
}
const inventory = {
  Espada: "@@sword@@",
  Corda: "@@rope@@",
  Besta: "@@cross@@",
  Mochila: "@@bag@@",
  Pistola: "@@gun@@",
  Espingarda: "@@shot@@",
  Lanterna: "@@lamp@@",
  Binóculos: "@@binos@@",
  Arco: "@@arc@@",
  Revólver: "@@revolver@@",
  Martelo: "@@hammer@@",
  Marreta: "@@mallet@@",
  "Faca Militar": "@@knife@@",
  Submetralhadora: "@@sub@@",
  "Machado de bombeiro": "@@axe@@",
  Lança: "@@spear@@",
};
const compartments = [
  ["À mão", "Mochila", "Espingarda", "Corda", "Lanterna"],
  ["Armas simples", ...R.van[0].items.map((s) => s.name), "Besta"],
  ["Táticas e históricas", ...R.van[1].items.slice(1).map((s) => s.name), ...R.van[2].items.map((s) => s.name)],
  ...R.van
    .slice(3)
    .filter((s) => s.name !== "Mochila")
    .map((s) => [s.name, ...s.items.map((x) => x.name)]),
];
function slot(n, delta) {
  const copy = { ...bag, [n]: (bag[n] || 0) + delta };
  if (!copy[n]) delete copy[n];
  return copy;
}
function equip(i, delta) {
  const { name } = byName[i],
    next = slot(name, delta);
  if (next[name] < 0) return;
  if (!R.loadout(values[0], next).valid && (delta > 0 || name === "Mochila")) {
    M.querySelector(".warning").textContent = "Falta espaço. Retire outra peça primeiro.";
    return;
  }
  const list = M.querySelector(".pieces"),
    top = list.scrollTop;
  const piece = list.querySelector('[data-add="' + i + '"]').closest(".piece");
  const focused = document.activeElement;
  const near = piece.nextElementSibling || piece.previousElementSibling;
  bag = next;
  // A carga pode encolher até ficar vazia. Mantenha os demais controles estáveis.
  if (tray === -1 && !bag[name]) {
    piece.remove();
    if (!list.children.length) list.innerHTML = emptyBag;
  }
  updateCargo();
  if (focused.disabled || !focused.isConnected) {
    const target = piece.isConnected ? piece : near;
    const fallback = target?.querySelector("button:enabled") || M.querySelector(".weight");
    fallback.focus({ preventScroll: true });
  }
  list.scrollTop = top;
}
const emptyBag = "<p>Sua carga está vazia.</p>";
function pieces() {
  const names = tray === -1 ? Object.keys(bag) : compartments[tray].slice(1);
  if (!names.length) return emptyBag;
  return names
    .map((name) => {
      const i = byName.findIndex((x) => x.name === name);
      const image = inventory[name] ? '<img src="' + inventory[name] + '" alt="">' : "";
      return (
        '<div class="piece"><button class="take" data-add="' +
        i +
        '" aria-label="Levar ' +
        name +
        '" onclick="equip(' +
        i +
        ',1)">' +
        image +
        "<b>" +
        name +
        '</b><small></small></button><div class="qty"><button aria-label="Retirar ' +
        name +
        '" onclick="equip(' +
        i +
        ',-1)">−</button><b></b><button aria-label="Somar ' +
        name +
        '" onclick="equip(' +
        i +
        ',1)">+</button></div></div>'
      );
    })
    .join("");
}
function updateCargo() {
  const c = cargo(),
    list = M.querySelector(".pieces");
  list.classList.toggle("dense", list.children.length > 4);
  for (const el of list.querySelectorAll(".piece")) {
    const add = el.querySelector(".take");
    const { name, cost } = byName[add.dataset.add],
      count = bag[name] || 0;
    const blocked = !R.loadout(values[0], slot(name, 1)).valid;
    add.disabled = blocked;
    el.querySelector(".qty button:last-child").disabled = blocked;
    el.querySelector(".qty button:first-child").disabled = !count;
    el.classList.toggle("has", !!count);
    const qty = el.querySelector(".qty b");
    if (qty.textContent !== String(count)) {
      qty.textContent = count;
      el.querySelector("small").textContent =
        name === "Mochila"
          ? count
            ? "Vestida · +2"
            : "Vestir · +2"
          : N(cost) + (cost === 1 ? " espaço" : " espaços");
    }
  }
  M.querySelector(".weight").textContent =
    (tray === -1 ? "Ver arsenal" : "Minha carga") + " · " + N(c.used) + " / " + c.normal + " ◆";
  M.querySelector(".warning").textContent = !c.valid
    ? "Excesso de carga. Retire " + N(c.used - c.max) + " antes de seguir."
    : (c.slow ? "Lento · " : "") + "Até " + c.normal + " sem penalidade · máximo " + c.max;
  M.querySelector(".action").disabled = !c.valid;
}
function slide(i) {
  const list = M.querySelector(".pieces");
  tray = i;
  M.querySelector(".shelfName").value = tray;
  list.innerHTML = pieces();
  list.scrollTop = 0;
  updateCargo();
}
function pack() {
  const options = [[-1, "Minha carga"], ...compartments.map((s, i) => [i, s[0]])];
  const select =
    '<select aria-label="Compartimento" class="shelfName" onchange="slide(+this.value)">' +
    options
      .map(([i, s]) => '<option value="' + i + '" ' + (i === tray ? "selected" : "") + ">" + s + "</option>")
      .join("") +
    "</select>";
  const sort =
    mini("‹", "slide(tray>0?tray-1:compartments.length-1)") +
    select +
    mini("›", "slide((tray+1)%compartments.length)");
  return (
    world() +
    '<div class="headline"><h1>Arsenal da van</h1><div class="sort">' +
    sort +
    '</div></div><div class="pieces mid">' +
    pieces() +
    "</div>" +
    '<div class="foot"><button class="weight" onclick="slide(tray===-1?0:-1)"></button><p class="warning" role="status"></p>' +
    action("Ir até o rio", "if(cargo().valid)go(6)") +
    "</div>"
  );
}
function sign() {
  return (
    world() +
    '<div class="radio mid"><h1>Água parada</h1><p>Um relógio sobe à superfície, seco e funcionando.<br>De quem é o nome gravado na tampa?</p><input aria-label="Nome do agente" autocomplete="off" maxlength="26" placeholder="Assine seu nome" oninput="agent=this.value" onfocus="this.select()"><small>' +
    sheet.name +
    " · " +
    sheet.vocation +
    '</small><div class="counters"><b>' +
    sheet.pv +
    " PV</b><b>" +
    sheet.pd +
    " PD</b><b>" +
    sheet.relations +
    " PR</b></div>" +
    (v === 0
      ? '<input class="bond" aria-label="Afinidade inicial opcional" placeholder="Afinidade opcional · 1 PR" maxlength="28" value="' +
        html(bond) +
        '" oninput="bond=this.value">'
      : "") +
    '<span class="warning" role="status">Nível 1 · ' +
    sheet.nature +
    " · PR de relações</span>" +
    action("Imprimir a marca", "finish()") +
    "</div>"
  );
}
function finish() {
  if (!agent.trim()) {
    $(".warning").textContent = "Assine seu nome para imprimir a marca.";
    return $("input").focus();
  }
  if (!cargo().valid) return go(5);
  go(7);
}
function final() {
  const c = cargo(),
    started = v === 0 && bond.trim();
  return (
    world() +
    '<div class="pass"><div class="mono">Contos da Vigília · Nível 1</div><div class="stamp">' +
    seal(role) +
    icon(v) +
    "</div><strong></strong><h2>" +
    profiles[role] +
    " · " +
    sheet.vocation +
    "</h2><p>" +
    sheet.name +
    " · " +
    sheet.nature +
    (sheet.specialty ? " · " + html(sheet.specialty) + (v === 6 ? " d8" : "") : "") +
    "</p><p>" +
    attrs.map((s, i) => s + " d" + values[i]).join(" · ") +
    "</p><p>Treino — " +
    Object.keys(sheet.skills)
      .filter((s) => sheet.skills[s] >= 6)
      .map((s) => s + " d" + sheet.skills[s])
      .join(", ") +
    "</p><p>Carga " +
    N(c.used) +
    "/" +
    c.normal +
    (c.slow ? " · Lento" : "") +
    " — " +
    (packNames() || "vazia") +
    "</p>" +
    (started ? "<p>Afinidade · " + html(bond.trim()) + " · 1 PR</p>" : "") +
    '<div class="mono">' +
    sheet.pv +
    " PV · " +
    sheet.pd +
    " PD · " +
    (sheet.relations - (started ? 1 : 0)) +
    "/" +
    sheet.relations +
    ' PR</div></div><div class="foot"><p class="script" id="echo"></p>' +
    action("Voltar à cabana", "go(0)") +
    "</div>"
  );
}

const press = (b) => ' aria-pressed="' + b + '"',
  each = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
function die(n, val = n) {
  return (
    '<span class="die" style="--n:' +
    (n === 4 ? ".18em" : "0px") +
    '">' +
    dieArt(n, role, false, true) +
    "<span>" +
    val +
    "</span></span>"
  );
}
function action(label, cmd = "go(page+1)") {
  return '<button class="action" onclick="' + cmd + '">' + label + "</button>";
}
function world(more = "") {
  return '<div class="world" aria-hidden="true"><div class="plate breathe"></div>' + more + "</div>";
}
function dial() {
  return (
    '<svg viewBox="-300 -300 600 600" class="dial" stroke="currentColor" fill="none">' +
    [173, 178, 196, 218, 225, 281, 284, 293]
      .map(
        (r, i) =>
          '<circle r="' +
          r +
          '" opacity=".72" stroke-width="' +
          (i === 5 ? 4 : 1) +
          '" stroke-dasharray="' +
          (i === 5 ? "1 5" : "none") +
          '"/>',
      )
      .join("") +
    each(
      120,
      (i) => '<path transform="rotate(' + 3 * i + ')" d="M0 -222V-' + (i % 6 ? 213 : 197) + '" opacity=".7"/>',
    ) +
    each(
      10,
      (i) =>
        '<g transform="rotate(' +
        36 * i +
        ')"><path d="M0 -294L6 -284L0 -274L-6 -284Z M0 -173L9 -184L0 -196L-9 -184Z"/><path opacity=".55" d="M0 -229L134 185L-218 -71L218 -71L-134 185Z" stroke-width=".4" stroke-dasharray="1 6"/><path d="M-65 -240Q0 -331 65 -240Q0 -260 -65 -240Z" opacity=".5"/></g>',
    ) +
    "</svg>"
  );
}
function intro() {
  return (
    world('<img class="door breathe" src="@@door@@"><div class="knock mid">' + dial() + "</div>") +
    '<div class="hear"><div class="mono">Contos da Vigília &nbsp; / &nbsp; 03:17</div><h1>Três<br>batidas</h1><p class="script">Vieram de dentro da cabana.</p></div><div class="choices">' +
    roles
      .map(
        (r, i) =>
          '<button onclick="choose(' +
          i +
          ')" style="--h:' +
          tinctures[i][0] +
          ";--dark:" +
          tinctures[i][2] +
          '">' +
          seal(i) +
          "<b>" +
          ["Escutar a porta", "Forçar a entrada", "Proteger o grupo"][i] +
          "</b><small>" +
          r[0] +
          "</small></button>",
      )
      .join("") +
    "</div>"
  );
}
function choose(i) {
  role = i;
  tried = false;
  go(1);
}
function vision(i) {
  return (
    '<svg viewBox="-700 -330 1400 660" fill="none" stroke="currentColor" stroke-width="2">' +
    [
      '<path d="M-680 0Q0 -451 680 0Q0 451 -680 0ZM-660 0Q0 -420 660 0Q0 420 -660 0Z"/>' +
        each(
          2,
          (k) =>
            '<g transform="scale(1 ' +
            (k ? -1 : 1) +
            ')">' +
            each(66, (j) => {
              let x = j * 20 - 650,
                y = 221 * (1 - (x * x) / (680 * 680));
              return (
                '<path d="M' +
                x +
                " " +
                y +
                "l" +
                x * 0.071 +
                " " +
                (8 + Math.pow(Math.sin(j * 234), 6) * 87) +
                '" opacity=".55"/>'
              );
            }) +
            "</g>",
        ) +
        '<circle r="214"/><circle r="184" stroke-dasharray="2 5" stroke-width="21"/><circle r="140" stroke-width="5"/>' +
        each(
          99,
          (j) =>
            '<path d="M0 126L2 ' +
            (143 + Math.sin(j * 137) * 29) +
            '" transform="rotate(' +
            j * 3.636 +
            ')" opacity=".64"/>',
        ),
      each(
        2,
        (j) =>
          '<g transform="rotate(' +
          180 * j +
          ')">' +
          each(
            37,
            (i) =>
              '<path d="M90 -60L' +
              (155 + i * 8) +
              " -150L247 -92L700 " +
              (-205 - i * 5) +
              '" opacity="' +
              (i % 4 ? 0.15 : 0.8) +
              '"/>',
          ) +
          '<path d="M-122 99L289 -210L208 -104L620 -296L133 -26L160 -87Z" fill="currentColor"/></g>',
      ),
      each(
        12,
        (i) =>
          '<path d="M0 -' +
          (230 + i * 6) +
          "L" +
          (300 + i * 34) +
          " -110Q" +
          (304 + i * 12) +
          " 140 0 " +
          (230 + i * 8) +
          "Q-" +
          (304 + i * 12) +
          " 140 -" +
          (300 + i * 34) +
          ' -110Z" opacity="' +
          (i % 3 ? 0.23 : 0.8) +
          '"/>',
      ) +
        each(
          18,
          (j) =>
            '<path d="M0 -160L' +
            (304 + 22 * j) +
            " -57L120 38L0 180L-120 38L-" +
            (304 + 22 * j) +
            ' -57Z" opacity=".3"/>',
        ),
    ][i] +
    "</svg>"
  );
}
function reveal() {
  const r = roles[role];
  return (
    world() +
    '<div class="apparition mid">' +
    vision(role) +
    '</div><div class="proof mid">' +
    seal(role) +
    (role === 1 && tried ? die(6, 4) + " + " + die(4, 3) : die(6, (tried ? [5, 4, 6] : [4, 4, 2])[role])) +
    "<small>Exemplo · " +
    r[1] +
    " &nbsp; " +
    (tried ? ["1 marcador restante", "0 de 3", "−2 PD"][role] : ["2 de 4", "1 de 3", "1 vez por rodada"][role]) +
    '</small></div><div class="testimony"><h1>' +
    r[0] +
    "</h1><p>" +
    (tried
      ? [
          "Você ajusta o 4 para 5. A batida acompanha o seu pulso.",
          "O d4 soma 3 ao seu 4. A porta cede e a mata invade a sala.",
          "O 2 vira 6. Sua parceira recua antes que a mão a alcance.",
        ][role]
      : r[9]) +
    '</p><p class="tint">' +
    (tried ? "O assoalho afunda. Sob seus pés, dez marcas acendem." : r[7]) +
    "</p>" +
    action(tried ? "Examinar as marcas" : r[10], tried ? "go(2)" : "tryIt()") +
    "</div>"
  );
}
function tryIt() {
  tried = true;
  draw(".action");
  if (!keyboard) burst = performance.now();
  if (!still && !keyboard)
    $(".proof").animate([{ transform: "scale(1.9) rotate(-65deg)" }, { transform: "none" }], {
      duration: 440,
      easing: "ease-out",
    });
}
function orbit() {
  return (
    world('<img class="sky mid" src="@@stars@@">') +
    '<div class="instrument mid">' +
    dial() +
    '<svg class="needle" viewBox="-300 -300 600 600" style="transform:rotate(' +
    turn +
    'deg)" fill="currentColor"><path d="M0 -256L15 -164L0 -184L-15 -164Z M0 202L6 178H-6Z"/></svg>' +
    each(
      10,
      (i) =>
        '<button class="station" aria-label="' +
        voc[i][0] +
        '" style="--x:' +
        (50 + 42 * Math.sin((i * Math.PI) / 5)) +
        "%;--y:" +
        (50 - 42 * Math.cos((i * Math.PI) / 5)) +
        '%" onclick="selectV(' +
        i +
        ')" ' +
        press(i === v) +
        ">" +
        icon(i) +
        "</button>",
    ) +
    '<div class="reading mid">' +
    icon(v) +
    "<h2>" +
    voc[v][0] +
    "</h2><p>" +
    voc[v][1] +
    "</p>" +
    action("Gravar o selo", "engrave()") +
    '</div></div><div class="rotateHint mono">Arraste o ponteiro ou toque numa marca</div>' +
    [-1, 1]
      .map(
        (n) =>
          '<button class="edge ' +
          (n < 0 ? "prev" : "after") +
          '" onclick="moveV(' +
          n +
          ')"><b>' +
          (n < 0 ? "←" : "→") +
          "</b><small>" +
          voc[(v + n + 10) % 10][0] +
          "</small></button>",
      )
      .join("")
  );
}
function moveV(n) {
  selectV((v + n + voc.length) % voc.length);
}
function selectV(i, angle = i * 36) {
  const needle = M.querySelector(".needle");
  const delta = ((((angle - turn) % 360) + 540) % 360) - 180;
  turn += delta;
  needle.style.transform = "rotate(" + turn + "deg)";
  if (v === i) return;
  const stations = M.querySelectorAll(".station");
  stations[v].setAttribute("aria-pressed", "false");
  stations[i].setAttribute("aria-pressed", "true");
  v = i;
  M.querySelector(".reading path").setAttribute("d", paths[v]);
  M.querySelector(".reading h2").textContent = voc[v][0];
  M.querySelector(".reading p").textContent = voc[v][1];
  M.querySelector(".prev small").textContent = voc[(v + 9) % 10][0];
  M.querySelector(".after small").textContent = voc[(v + 1) % 10][0];
  if (keyboard && document.activeElement.classList.contains("station")) stations[i].focus({ preventScroll: true });
}
function triad() {
  return (
    world() +
    '<div class="instrument mid">' +
    dial() +
    '<svg class="arms" viewBox="0 0 240 240" stroke="currentColor" fill="none">' +
    each(
      3,
      (i) =>
        '<g transform="rotate(' +
        120 * i +
        ' 120 120)" opacity="' +
        (at === i ? 1 : 0.58) +
        '"><path d="M120 24 C203 61 179 149 132 153" stroke-width="' +
        (at === i ? 3 : 1.2) +
        '"/><path d="M142 45 C193 87 158 139 147 142 M150 40 Q183 66 181 108"/><path d="M120 76 A44 44 0 0 1 163 130" stroke-dasharray="1 4" stroke-width="3"/><path d="M191 79l-2 -6 6 3 2 6Z" fill="currentColor"/></g>',
    ) +
    "</svg>" +
    attrs
      .map(
        (a, i) =>
          '<button class="attr" style="left:' +
          [50, 84, 16][i] +
          "%;top:" +
          [12, 69, 69][i] +
          '%" onclick="attr(' +
          i +
          ')" ' +
          press(i === at) +
          ">" +
          die(values[i]) +
          '<b class="label">' +
          a +
          "</b></button>",
      )
      .join("") +
    '<div class="mid center job"><small>Ocupação · ' +
    (job + 1) +
    '/12</small><div class="switch">' +
    mini("‹", "updateJob(job-1)") +
    '<button class="jobName" onclick="showJobs()">' +
    sheet.name +
    "</button>" +
    mini("›", "updateJob(job+1)") +
    '</div><button class="rollJob" onclick="rollJob()">Rolar d12</button></div></div><div class="foot"><p class="instruction">' +
    sheet.trained.length +
    " treinos · " +
    sheet.pv +
    " PV · " +
    sheet.pd +
    " PD</p>" +
    action("Seguir a sombra") +
    "</div>"
  );
}
const clockMark =
  '<svg viewBox="0 0 64 64" fill="#0b0b09" stroke="currentColor" stroke-width="2"><circle cx="32" cy="7" r="5"/><circle cx="32" cy="36" r="23"/><circle cx="32" cy="36" r="19" stroke-dasharray="1 4"/><path d="M32 21v15l13 3" stroke-width="3"/></svg>';
function discover() {
  if (found || page !== 4 || M.inert) return;
  found = true;
  M.classList.add("found");
  $(".secret").innerHTML = clockMark;
  $(".hintLight").textContent = "A sombra segura um relógio. Ele marca 03:17.";
  revealTrail();
}
const clues = [
  "As pegadas saem da água. A lama ainda está morna.",
  "Marcas de unhas na pedra, acima dos seus olhos.",
  "Uma voz imita a sua. Até quando você se cala.",
];
function hunt() {
  return (
    world(
      '<svg class="shade" viewBox="0 0 100 320" aria-hidden="true"><path fill="#020204" d="M48 0q27 2 17 37l-6 9 28 21 10 103-18-68-7 80-12 138-5-111-24 105 4-132-7-78-23 76 9-113 28-21Q19 16 48 0Z"/></svg><div class="torch" style="--x:' +
        [20, 50, 80][at] +
        "%;--y:" +
        [46, 36, 46][at] +
        '%"></div>',
    ) +
    '<div class="headline"><h1>A quarta sombra</h1><p>Vocês param. Uma sombra continua até o rio.</p><div class="hintLight" aria-live="polite">' +
    (found ? "A sombra segura um relógio. Ele marca 03:17." : "Passe a luz pela sombra.") +
    '</div></div><svg class="thread" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M20 46L50 36L80 46" stroke="currentColor" stroke-dasharray=".2 .63" stroke-width=".15" fill="none"/></svg>' +
    ["Margem", "Marco", "Sussurro"]
      .map(
        (s, i) =>
          '<button class="trace" style="--x:' +
          [20, 50, 80][i] +
          "%;--y:" +
          [46, 36, 46][i] +
          '%" ' +
          press(i === at) +
          ' onclick="inspect(' +
          i +
          ')"><span>' +
          ["I", "II", "III"][i] +
          "</span><b>" +
          s +
          "</b></button>",
      )
      .join("") +
    '<button class="secret" aria-label="Iluminar a sombra" onclick="discover()">' +
    (found ? clockMark : "Ⅳ") +
    '</button><div class="foot"><p class="script">' +
    clues[at] +
    '</p><small class="pair" aria-live="polite">' +
    sheet.name +
    " · consulte os dados de treino</small>" +
    training() +
    action("Abrir o arsenal") +
    "</div>"
  );
}
function inspect(i) {
  at = i;
  const traces = M.querySelectorAll(".trace");
  traces.forEach((node, n) => node.setAttribute("aria-pressed", n === i));
  traces[i].focus({ preventScroll: true });
  M.querySelector(".script").textContent = clues[i];
  M.querySelector(".pair").textContent = sheet.name + " · consulte os dados de treino";
  if (!found) torchAt([0.2, 0.5, 0.8][i], [0.46, 0.36, 0.46][i]);
}
