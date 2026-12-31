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
          <stop stop-color="#fffddd"/><stop offset=".4" stop-color="#fad683"/>
          <stop offset="1" stop-color="#644527"/>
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
        ${each(3, i => `<g transform="translate(${[0, -4, 3][i]} 15)">
          <g class="tear" opacity="0">
            <path d="M0 -11C0 -6 -3 -3 -3 0A3 3 0 0 0 3 0C3 -3 0 -6 0 -11Z" fill="url(#glint)" stroke="#ffdf93" stroke-width=".45"/>
            <path d="M-1.5 -2q-1 2 .5 3" stroke="#fff"/>
          </g>
        </g>`)}
      </g>
    </svg></div>`;
}

function drip() {
  const start = cut.hidden ? 580 : 1000;
  const gaze = M.querySelector(".gaze");
  const beats = [0, 1040, 2280];
  M.querySelectorAll(".tear").forEach((tear, i) => {
    const delay = start + beats[i];
    artBeat(gaze, { translate: ["0px", "-1px", "1px", "0px"] }, 150, delay);
    artBeat(tear, [
      { opacity: 0, transform: "scale(.2)" },
      { opacity: 1, transform: "translateY(4px) scale(1, .65)", offset: .33 },
      { opacity: 1, transform: "translateY(12px) scale(1, 1.5)", offset: .5, easing: "cubic-bezier(.38,0,.78,.43)" },
      { opacity: 1, transform: "translateY(102px) scale(.9, 1.3)", offset: .92 },
      { opacity: 0, transform: "translateY(135px)" },
    ], 960, delay, "linear");
  });
  // Um só contorno se estreita no centro até coincidir com a pupila dupla da gravura.
  if (!CSS.supports("d", 'path("M0 0L1 1")')) return;
  const duration = beats[2] + 620;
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
    artBeat(gaze.querySelector(selector), [
      { d: shape(0, 4.7, 4.7) },
      { d: shape(3.5, 4.2, 3.9), offset: .33 },
      { d: shape(6.1, 3.9, 1.8), offset: .65 },
      { d: shape(8.4, 3.6, .75) },
    ], duration, start, "linear", "backwards");
  }
  // Pular ou reduzir movimento deixa apenas a imagem original.
  artBeat(gaze, [{ opacity: 1 }, { opacity: 1, offset: .84 }, { opacity: 0 }], duration, start, "linear", "backwards");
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
