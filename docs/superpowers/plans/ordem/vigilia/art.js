// Cada cena mantém os valores e a arte final no DOM, mesmo se o corte for pulado.
const artEase = "cubic-bezier(.23, 1, .32, 1)";
function artBeat(el, frames, duration, delay = 0, easing = artEase, fill = "none") {
  return el.animate(frames, { id: "vigilia", duration, delay, easing, fill });
}

function finishArt() {
  for (const a of M.getAnimations({ subtree: true })) {
    if (a.id === "vigilia" || a.id === "approach") a.cancel();
  }
  syncSound();
}

function sceneArt() {
  if (still || keyboard) return;
  if (page === 0) drip();
  if (page === 3) inkArms(900);
  if (page === 7) impressPass();
}

// As coordenadas acompanham a fresta na gravura original de 540 × 724.
function watchingDoor() {
  // Cada dedo gira no próprio nó, mantendo a raiz presa ao batente.
  const fingers = [
    "M535 665L569 664Q589 658 601 673Q629 690 614 693Q584 691 571 680L535 683Z",
    "M560 634L590 640Q604 662 620 653L649 655Q675 661 689 672L676 680L640 672L608 670L582 651L560 655Z",
    "M569 605Q590 590 608 613Q618 626 645 631L678 627Q745 654 719 664L686 654L667 646L633 656Q612 648 589 628L569 622Z",
    "M592 573L611 578Q624 550 641 581L659 599Q674 606 698 610Q725 623 715 633L676 624L650 619L621 595L608 603L590 595Z",
  ];
  return `<div class="door">
    <svg viewBox="0 0 540 724" fill="none">
      <defs>
        <image id="wood" href="@@door@@" width="540" height="724" preserveAspectRatio="none"/>
        <clipPath id="gap"><rect x="313" y="96" width="43" height="547"/></clipPath>
        <clipPath id="leaf"><rect width="313.5" height="724"/></clipPath>
        <clipPath id="wall"><path d="M595 574L620 562L642 578L665 598L710 610L726 635L729 664L695 664L686 684L625 678L624 699L566 690L564 600L593 600Z"/></clipPath>
        ${fingers.map((d, i) => `<clipPath id="joint${i}"><path d="${d}"/></clipPath>`).join("")}
        <radialGradient id="sclera">
          <stop stop-color="#c6bb99"/><stop offset=".74" stop-color="#c6b990"/>
          <stop offset="1" stop-color="#9f8f61" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="iris">
          <stop stop-color="#ffe483"/><stop offset=".68" stop-color="#ce9e4b"/>
          <stop offset="1" stop-color="#a9571a"/>
        </radialGradient>
        <radialGradient id="glint" cx=".32" cy=".35">
          <stop stop-color="white"/><stop offset=".55" stop-color="#f9fdff"/>
          <stop offset="1" stop-color="#e6f2ff" stop-opacity=".66"/>
        </radialGradient>
      </defs>
      <use href="#wood"/>
      <path fill="#090908" d="M249 98H356V639H249z"/>
      <g class="approach">
        <g clip-path="url(#gap)"><use href="#wood"/></g>
        <g transform="translate(336 308)">
        <g class="gaze" opacity="0">
          <ellipse rx="19" ry="16" fill="url(#sclera)"/>
          <g class="look"><g transform="rotate(-33)">
            <path class="iris" fill="url(#iris)" stroke="#774317" stroke-width=".55"/>
            <path class="pupil" fill="#191411" stroke="#ffdc70" stroke-width=".45"/>
          </g></g>
          <circle cx="-10" cy="-6" r="2" fill="#fff" opacity=".86"/>
          <circle cx="-5" cy="-7" r=".8" fill="#fff"/>
        </g>
        <g class="moisture" fill="white">
          <path class="wet" opacity="0" fill="#e1ecff" d="M-4 13C-8 24 -1 25 -4 35S-2 47 -4 55C-1 53 -4 43 -2 36S-5 23 -1 13ZM1 14Q4 19 2 28T2 42Q-1 39 1 28T0 14Z"/>
          <path class="waterline" opacity="0" d="M-12 10Q-8 12 -6 12Q-4 11.5 -2 12.7Q0 13 3 12Q6 11 7 11.3Q11 10 14 7Q11 12 6 13Q-3 17 -9 13Z"/>
          ${each(3, i => `<g transform="translate(${[-2, 1, -4][i]} 13.5)">
            <g class="tear" opacity="0">
              <path class="thread" d="M0 0C-1 4 1.6 6 .5 10S-1 14 0 19" fill="none" pathLength="1"
                stroke="white" stroke-linecap="round" stroke-dasharray="1 1"/>
              <ellipse class="bead" rx="1.95" ry="2.3" fill="url(#glint)"/>
            </g>
          </g>`)}
        </g>
        </g>
      </g>
      <g class="hinge"><g clip-path="url(#leaf)"><use href="#wood"/></g></g>
      <!-- A parede atrás dos dedos vem do trecho acima da mão. -->
      <g transform="scale(.666667)">
        <g clip-path="url(#wall)"><use href="#wood" transform="translate(0 170) scale(1.5)" opacity="1"/></g>
        ${fingers.map((_, i) => `<g class="knuckle" style="transform-origin:${[555,573,580,615][i]}px ${[675,641,617,584][i]}px">
          <g clip-path="url(#joint${i})"><use href="#wood" transform="scale(1.5)"/></g>
        </g>`).join("")}
      </g>
    </svg></div>`;
}

const drops = [0, 1080, 2380];
const cycle = 5600;
let room, ambience, audible = false;

// Uma volta da cena em mono. O ruído filtrado é a respiração, a madeira range na abertura.
function cabinSound(context) {
  const rate = 24000;
  const buffer = context.createBuffer(1, rate * cycle / 1000, rate);
  const data = buffer.getChannelData(0);
  let low = 0, high = 0, wood = 0, throat = 0;
  for (let i = 0; i < data.length; i++) {
    const t = i / rate;
    const noise = Math.random()*2 - 1;
    low += (noise - low)*.035;
    high += (noise - high)*.29;
    const wind = high - low;
    const breath = Math.sin(t*Math.PI/5.6)**2;
    throat += 2*Math.PI*(58 + 7*Math.sin(3*t) + low*9)/rate;
    wood += 2*Math.PI*(215 - 20*t + 11*Math.sin(9*t) + 34*low)/rate;
    const strain = Math.exp(-(((t-3.86)/.46)**2)) * (.56 + .44*Math.sin(32*t + 4*Math.sin(9*t)));
    data[i] = breath * (.067*wind + .19*low + (.018 + .028*wind)*Math.sin(throat))
      + strain * (.057*Math.sin(wood) + .024*Math.sin(2.03*wood) + .12*wind);
  }
  drops.forEach((beat, i) => {
    const start = Math.round(rate*(beat + [1660,1530,1720][i])/1000);
    let phase = 0;
    for (let j = 0; j < rate*.46; j++) {
      const t = j/rate;
      phase += 2*Math.PI*([435,503,369][i] + 400*(1-Math.exp(-t*38)))/rate;
      const sample = .33*Math.exp(-t*19)*(1-Math.exp(-t*1000))*(Math.sin(phase) + .22*Math.sin(phase*2.3));
      data[start+j] += sample;
      data[start+j+1920] += sample*.18;
    }
  });
  return buffer;
}
function syncSound() {
  ambience?.stop();
  ambience = null;
  const clock = M.querySelector(".waterline")?.getAnimations()[0];
  const button = $("#sound");
  button.hidden = !clock || still || !window.AudioContext;
  if (button.hidden || !audible || document.hidden) return;
  ambience = room.createBufferSource();
  ambience.buffer = cabinSound(room);
  ambience.loop = true;
  ambience.connect(room.destination);
  const ms = clock.currentTime - clock.effect.getTiming().delay;
  ambience.start(room.currentTime + Math.max(0,-ms)/1000, Math.max(0,ms%cycle)/1000);
}
function toggleSound() {
  room ??= new AudioContext();
  room.resume();
  audible = !audible;
  const button = $("#sound");
  button.setAttribute("aria-pressed", audible);
  button.title = audible ? "Silenciar a cabana" : "Ouvir a cabana";
  button.querySelector("path").setAttribute("d", audible ? "M16 8Q20 12 16 16M19 5Q26 12 19 19" : "M16 9L22 15M16 15L22 9");
  syncSound();
}
document.addEventListener("visibilitychange", syncSound);

function drip() {
  const start = cut.hidden ? 580 : 1000;
  const gaze = M.querySelector(".gaze");
  if (gaze.getAnimations().length) return;
  const beats = drops;
  // Todos os movimentos repetem no mesmo relógio. A água só corre para baixo.
  function loop(el, frames, ms = cycle, delay = start) {
    const keys = frames.map((frame, i) => ({
      ...frame, offset: (frame.offset ?? i / (frames.length - 1)) * ms / cycle,
    }));
    el.animate(keys, { id: "vigilia", duration: cycle, delay, iterations: Infinity, fill: "backwards" });
  }
  // A porta abre um pouco a cada respiração. No quinto ciclo ela para aberta.
  const advance = (el, pose) => el.animate(
    [0, .11, .26, .48, .73, 1].flatMap((p, i) => [
      { ...pose(p), offset: i / 5, easing: "ease-in-out" },
      ...(i < 5 ? [{ ...pose(p), offset: (i + .32) / 5, easing: "ease-in-out" }] : []),
    ]),
    { id: "approach", duration: cycle * 5, delay: start, fill: "both" },
  );
  advance(M.querySelector(".hinge"), p => ({ transform: `translateX(${-49*p}px)` }));
  advance(M.querySelector(".approach"), p => ({
    transform: `translate(${-24*p}px, ${-4*p}px) scale(${1 + 1.17*p})`,
  }));
  M.querySelector(".door").animate([{scale: "1"}, {scale: "1.24"}], {
    id: "approach", duration: 30000, easing: "ease-in-out", fill: "forwards",
  });
  M.querySelectorAll(".knuckle").forEach((finger, i) => {
    advance(finger, p => ({transform: `rotate(${p * [10, 6, 4, 6][i]}deg) scaleX(${1 - p * [.18,.21,.18,.23][i]})`}));
    loop(finger, [{rotate: "0deg"}, {rotate: "-2deg", offset: .42}, {rotate: "1deg", offset: .68}, {rotate: "0deg"}], cycle, start + 140*i);
  });
  loop(M.querySelector(".wet"), [
    {opacity: 0}, {opacity: .45, offset: .23}, {opacity: .16, offset: .54},
    {opacity: .52, offset: .76}, {opacity: .23, offset: .85}, {opacity: 0},
  ], cycle, start + 630);
  loop(gaze, beats.flatMap((beat) =>
    ["0px", "-.65px", ".55px", "0px"].map((translate, i) => ({
      translate, offset: (beat + 245 + i * 55) / cycle,
    })),
  ));
  // O reflexo da pálpebra permanece úmido entre as três quedas.
  loop(M.querySelector(".waterline"), [
    { opacity: 0, scale: ".15 .3" },
    { opacity: .95, scale: "1 1", offset: .16 },
    { opacity: .66, offset: .33 },
    { opacity: 1, offset: .46 },
    { opacity: .65, offset: .64 },
    { opacity: 1, offset: .79 },
    { opacity: 0, scale: ".82 .55" },
  ], beats[2] + 1450);
  M.querySelectorAll(".tear").forEach((tear, i) => {
    const delay = start + 245 + beats[i];
    const ms = [1510, 1370, 1580][i];
    loop(tear, [
      { opacity: 0 }, { opacity: 1, offset: .14 },
      { opacity: 1, offset: .88 }, { opacity: 0 },
    ], ms, delay);
    // O fio acompanha a gota até a ruptura e recua, deixando um rastro na pele.
    loop(tear.querySelector(".thread"), [
      { strokeDashoffset: 1, strokeWidth: 2 },
      { strokeDashoffset: .92, strokeWidth: 2.7, offset: .22 },
      { strokeDashoffset: .53, strokeWidth: 1.55, offset: .41 },
      { strokeDashoffset: 0, strokeWidth: .5, offset: .57 },
      { strokeDashoffset: .52, strokeWidth: .8, opacity: .55, offset: .64 },
      { strokeDashoffset: .84, strokeWidth: .5, opacity: 0 },
    ], ms, delay);
    loop(tear.querySelector(".bead"), [
      { transform: "scale(.3, .08)" },
      { transform: "translateY(1.4px) scale(1.65,.64)", offset: .22 },
      { transform: "translate(.5px,9px) scale(1,1.2)", offset: .41 },
      { transform: "translateY(19px) scale(.84,1.54)", offset: .57 },
      { transform: "translateY(22px) scale(1.03,.96)", offset: .64, easing: "cubic-bezier(.35,.08,.69,.4)" },
      { transform: "translateY(145px) scale(.78,1.9)" },
    ], ms, delay);
  });
  syncSound();
  // Um só contorno se estreita no centro até coincidir com a pupila dupla da gravura.
  if (!CSS.supports("d", 'path("M0 0L1 1")')) return;
  // x e r definem cada lóbulo, h é a metade da espessura da ligação.
  function contour(x, r, h) {
    const edge = x + r, bend = r * .56, neck = x * .53;
    return `path("M${-edge} 0
      C${-edge} ${-bend} ${-x-bend} ${-r} ${-x} ${-r} C${-neck} ${-r} ${-neck} ${-h} 0 ${-h}
      C${neck} ${-h} ${neck} ${-r} ${x} ${-r} C${x+bend} ${-r} ${edge} ${-bend} ${edge} 0
      C${edge} ${bend} ${x+bend} ${r} ${x} ${r} C${neck} ${r} ${neck} ${h} 0 ${h}
      C${-neck} ${h} ${-neck} ${r} ${-x} ${r} C${-x-bend} ${r} ${-edge} ${bend} ${-edge} 0Z")`.replace(/\s+/g, " ");
  }
  // A íris acompanha a constrição da pupila, com a mesma inclinação da fresta.
  for (const [selector, margin] of [[".iris", 3.6], [".pupil", 0]]) {
    const shape = (x, r, h) => contour(x, r + margin, h + margin);
    loop(gaze.querySelector(selector), [
      { d: shape(0, 4.7, 4.7) },
      { d: shape(3.5, 4.2, 3.9), offset: .20 },
      { d: shape(6.1, 3.9, 1.8), offset: .4 },
      { d: shape(8.4, 3.6, .75), offset: .62 },
      { d: shape(8.4, 3.6, .75), offset: .8, easing: "ease-in-out" },
      { d: shape(0, 4.7, 4.7) },
    ]);
  }
  // A gravura aparece no auge da divisão. A pupila volta a se unir antes do próximo ciclo.
  loop(gaze, [
    { opacity: 1 }, { opacity: 1, offset: .52 }, { opacity: 0, offset: .62 },
    { opacity: 0, offset: .72 }, { opacity: 1, offset: .8 }, { opacity: 1 },
  ]);
}

function inkArms(delay = 0) {
  if (still || keyboard) return;
  const dice = M.querySelectorAll(".attr .die");
  M.querySelectorAll(".arms g > path:first-child").forEach((path, i) => {
    const start = delay + ((i - at + 3) % 3) * 35;
    // O desenho original vai do dado ao núcleo. A tinta corre ao contrário.
    path.setAttribute("pathLength", "1");
    artBeat(
      path,
      [
        { strokeDasharray: "1 1", strokeDashoffset: "-1", stroke: "var(--ivory)" },
        { strokeDasharray: "1 1", strokeDashoffset: "0", stroke: "var(--t)" },
      ],
      245,
      start,
      "ease-out",
      "backwards",
    );
    artBeat(dice[i], { scale: [1, 1.08, 1] }, 160, start + 180);
  });
}

function impressPass() {
  const pass = M.querySelector(".pass");
  const name = pass.querySelector("strong");
  const stamp = pass.querySelector(".stamp");
  artBeat(pass.querySelector(".witness"), [
    {opacity: 0, scale: ".9 .08"}, {opacity: .44, scale: "1", offset: .28},
    {opacity: .24, scale: "1.1", offset: .76}, {opacity: 0, scale: "1 .08"},
  ], 1650, 1480, "ease-in-out");
  // A assinatura percorre cada linha já composta pela tipografia da ficha.
  const lines = Math.max(1, Math.round(name.offsetHeight / parseFloat(getComputedStyle(name).lineHeight)));
  const strokes = [];
  for (let i = 0; i < lines; i++) {
    const top = (i * 100) / lines;
    const bottom = ((i + 1) * 100) / lines;
    for (const x of [0, 22, 31, 57, 72, 78, 100]) {
      const clipPath =
        "polygon(0 0,100% 0,100% " +
        top +
        "%," +
        x +
        "% " +
        top +
        "%," +
        x +
        "% " +
        bottom +
        "%,0 " +
        bottom +
        "%)";
      strokes.push({ clipPath });
    }
  }
  artBeat(name, strokes, 520, 640, "linear", "backwards");
  // A curva do selo atinge o papel no primeiro quinto da queda.
  const fall = stamp
    .getAnimations()
    .find((a) => a.id === "arrival")
    ?.effect.getTiming();
  const contact = fall ? fall.delay + fall.duration / 5 : 1100;
  artBeat(pass, { scale: [1, 0.988, 1] }, 160, contact);
  artBeat(
    stamp,
    {
      filter: ["blur(1.6px) saturate(1.7)", "blur(0) saturate(1)"],
    },
    330,
    contact,
  );
}

// Duas portas articuladas sobre a cena. O controle Pular continua acima do corte.
function openVan() {
  cut.innerHTML = ["left", "right"]
    .map(
      (side) =>
        `<div class="van-door ${side}"><div class="vent"></div><div class="stripe"></div><div class="latch"></div>${seal(role)}</div>`,
    )
    .join("");
  [...cut.children].forEach((door, i) => {
    const sign = i ? -1 : 1;
    door.animate(
      [
        { transform: "none" },
        { transform: "none", offset: 0.32 },
        { transform: `perspective(160vw) rotateY(${sign * 6}deg)`, offset: 0.41 },
        { transform: `perspective(160vw) rotateY(${sign * 92}deg)`, offset: 0.94 },
        { transform: `perspective(160vw) rotateY(${sign * 94}deg)` },
      ],
      { duration: 1000, easing: "ease-in-out" },
    );
  });
  return cut.animate(
    [
      { opacity: 0, transform: "scale(1.24)" },
      { opacity: 1, transform: "none", offset: 0.19 },
      { opacity: 1, offset: 0.87 },
      { opacity: 0 },
    ],
    1000,
  );
}
