// Cada cena mantém os valores e a arte final no DOM, mesmo se o corte for pulado.
const artEase = "cubic-bezier(.23, 1, .32, 1)";
const knockBeats = [0, 460, 1020];
let knockStart = -Infinity;

function artBeat(el, frames, duration, delay = 0, easing = artEase, fill = "none") {
  return el.animate(frames, { id: "vigilia", duration, delay, easing, fill });
}

function finishArt() {
  knockStart = -Infinity;
  for (const a of M.getAnimations({ subtree: true })) {
    if (a.id === "vigilia") a.cancel();
  }
}

function sceneArt() {
  if (still || keyboard) return;
  if (page === 0) {
    const door = M.querySelector(".door");
    const light = M.querySelector(".knock");
    const branches = M.querySelector(".plate");
    const onset = cut.hidden ? 460 : 820;
    knockStart = performance.now() + onset;
    knockBeats.forEach((beat, i) => {
      const delay = onset + beat;
      const step = i === 2 ? 4 : 2;
      const at = (x) => "calc(-62% + " + x + "px) -42%";
      artBeat(door, { translate: [at(0), at(step), at(-step / 2), at(0)] }, 160, delay);
      artBeat(
        branches,
        {
          translate: ["0px", -step * 2 + "px", "0px"],
          opacity: [0.28, 0.15, 0.28],
        },
        250,
        delay,
      );
      artBeat(
        light,
        {
          scale: [1, 1.16, 1],
          filter: ["brightness(1)", "brightness(2)", "brightness(1)"],
        },
        360,
        delay,
      );
    });
  }
  if (page === 3) inkArms(900);
  if (page === 7) impressPass();
}

function knockRings(ctx, t, w, h) {
  const elapsed = t - knockStart;
  if (elapsed < 0 || elapsed > knockBeats[2] + 900) return;
  const narrow = w / h <= 1.1;
  ctx.save();
  ctx.strokeStyle = "#ffe1a0";
  for (const beat of knockBeats) {
    const f = (elapsed - beat) / 900;
    if (f < 0 || f >= 1) continue;
    const radius = Math.min(w, h) * (0.065 + 0.85 * f * (2 - f));
    ctx.globalAlpha = 0.61 * (1 - f) ** 2;
    ctx.lineWidth = 2.5 - 2 * f;
    ctx.beginPath();
    ctx.ellipse(
      w * (narrow ? 0.59 : 0.64),
      h * (narrow ? 0.46 : 0.44),
      radius,
      radius * 0.94,
      0,
      0,
      Math.PI * 2,
    );
    ctx.stroke();
  }
  ctx.restore();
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
