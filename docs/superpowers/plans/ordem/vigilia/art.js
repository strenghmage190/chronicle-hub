// Cada cena mantém os valores e a arte final no DOM, mesmo se o corte for pulado.
const artEase = "cubic-bezier(.23, 1, .32, 1)";
function artBeat(el, frames, duration, delay = 0, easing = artEase, fill = "none") {
  return el.animate(frames, { id: "vigilia", duration, delay, easing, fill });
}

function finishArt() {
  for (const a of M.getAnimations({ subtree: true })) {
    if (a.id === "vigilia") a.cancel();
  }
}

function sceneArt() {
  if (still || keyboard) return;
  if (page === 0) drip();
  if (page === 3) inkArms(900);
  if (page === 7) impressPass();
}

// As coordenadas acompanham a fresta na gravura original de 540 × 724.
function watchingDoor() {
  return `<div class="door breathe"><img alt="" src="@@door@@">
    <svg viewBox="0 0 540 724" fill="none">
      <defs>
        <radialGradient id="sclera">
          <stop stop-color="#e9deb9"/><stop offset=".74" stop-color="#c6b990"/>
          <stop offset="1" stop-color="#9f8f61" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="iris">
          <stop stop-color="#fff092"/><stop offset=".68" stop-color="#eab14d"/>
          <stop offset="1" stop-color="#a9571a"/>
        </radialGradient>
        <radialGradient id="glint" cx=".32" cy=".35">
          <stop stop-color="white"/><stop offset=".55" stop-color="#f9fdff"/>
          <stop offset="1" stop-color="#e6f2ff" stop-opacity=".66"/>
        </radialGradient>
      </defs>
      <g transform="translate(336 308)">
        <g class="gaze" opacity="0">
          <ellipse rx="19" ry="16" fill="url(#sclera)"/>
          <g transform="rotate(-33)">
            <path class="iris" fill="url(#iris)" stroke="#774317" stroke-width=".55"/>
            <path class="pupil" fill="#231d13" stroke="#ffdc70" stroke-width=".45"/>
          </g>
          <circle cx="-10" cy="-6" r="2" fill="#fff" opacity=".86"/>
          <circle cx="-5" cy="-7" r=".8" fill="#fff"/>
        </g>
        <g class="moisture" fill="white">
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
    </svg></div>`;
}

function drip() {
  const start = cut.hidden ? 580 : 1000;
  const gaze = M.querySelector(".gaze");
  if (gaze.getAnimations().length) return;
  const beats = [0, 1080, 2380];
  const cycle = 5600;
  // Todos os movimentos repetem no mesmo relógio. A água só corre para baixo.
  function loop(el, frames, ms = cycle, delay = start) {
    const keys = frames.map((frame, i) => ({
      ...frame, offset: (frame.offset ?? i / (frames.length - 1)) * ms / cycle,
    }));
    el.animate(keys, { id: "vigilia", duration: cycle, delay, iterations: Infinity, fill: "backwards" });
  }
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
