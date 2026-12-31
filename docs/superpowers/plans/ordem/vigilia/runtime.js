function draw(focus) {
  const c = tinctures[page ? role : 4],
    r = body.style;
  r.setProperty("--t", c[0]);
  r.setProperty("--deep", c[2]);
  r.setProperty("--haze", c[4]);
  r.setProperty("--ink", c[1]);
  M.className = ["intro", "reveal", "orbit", "triad", "skills", "pack", "sign", "final"][page];
  M.innerHTML = [intro, reveal, orbit, triad, trainingScene, pack, sign, final][page]();
  syncSound();
  $("#act").textContent = "Ato " + chapters[page];
  $("#back").hidden = !page;
  if (typeof sendActs === "function") $("#manual").hidden = !!page;
  if (page === 5) updateCargo();

  if (page === 6) $("input").value = agent;
  if (page === 7) {
    $(".pass strong").textContent = agent.trim();
    $("#echo").textContent = "“" + agent.trim() + "?” " + "A voz vem de trás da porta.";
  }
  M.setAttribute("aria-label", chapters[page]);
  if (focus || document.hasFocus()) (focus ? $(focus) : M)?.focus({ preventScroll: true });
}
let keyboard = false,
  manualPause = false,
  introAnim,
  arrivalId = 0;
// A cena já aceita gestos quando o corte abre, mas a marca ainda pode estar caindo.
function allowSkipUntilSettled() {
  const id = ++arrivalId;
  const beats = M.getAnimations({ subtree: true }).filter(
    (a) => a.id === "arrival" || (a.id === "vigilia" && a.effect.getTiming().iterations !== Infinity),
  );
  if (cutAnim) beats.push(cutAnim);
  Promise.allSettled(beats.map((a) => a.finished)).then(() => {
    if (id === arrivalId) $("#skip").hidden = true;
  });
}
function releaseScene() {
  if (!M.inert) return;
  M.inert = false;
  if (document.activeElement === body || document.activeElement === $("#skip"))
    M.focus({ preventScroll: true });
}
function stopCut() {
  arrivalId++;
  $("#prior")?.remove();
  if (cutAnim) {
    cutAnim.onfinish = null;
    cutAnim.cancel();
    cutAnim = null;
  }
  if (introAnim) {
    introAnim.onfinish = null;
    introAnim = null;
  }
  cut.hidden = true;
  cut.replaceChildren();
  for (const a of M.getAnimations({ subtree: true })) if (a.id === "arrival") a.finish();
  finishArt();
  releaseScene();
  $("#skip").hidden = true;
}
function arrive(el, poses, ms = 1100, delay = 0) {
  if (el && !still && !keyboard)
    return el.animate(poses, {
      id: "arrival",
      duration: ms,
      delay,
      easing: "cubic-bezier(.16,.71,.19,1)",
      fill: "backwards",
    });
}
function go(n) {
  if (n < 0 || n > 7 || (n === 6 && !cargo().valid)) return;
  if (n === 3) bind();
  // Congela a posição atual antes de desmontar a cena durante a piscada.
  const blink = !still && !keyboard && page === 0 && n === 1;
  if (blink) {
    for (const a of M.querySelector(".door").getAnimations({subtree: true})) {
      if (a.playState !== "idle") a.commitStyles();
    }
  }
  stopCut();
  completeDrag();
  const old = page,
    animate = !still && !keyboard;
  if (animate) {
    const prior = M.cloneNode(true);
    prior.inert = true;
    prior.id = "prior";
    prior.style.zIndex = "2";
    M.after(prior);
    if (blink) prior.animate([
      {clipPath: "ellipse(90% 80% at 60% 45%)"},
      {clipPath: "ellipse(75% 0% at 60% 45%)"},
    ], {duration: 205, easing: "ease-in", fill: "forwards"}).onfinish = () => prior.remove();
    else prior.animate([{ transform: "none" }, { transform: "scale(1.31)", opacity: 0 }], {
      duration: 430,
      fill: "forwards",
    }).onfinish = () => prior.remove();
  }
  page = n;
  if (n === 4 && old < 4) selectedSkill = "";
  if (n === 1 && old === 0) {
    tried = false;
  }
  turn = v * 36;
  M.inert = animate;
  $("#film").scrollTop = 0;
  draw();
  if (!animate) {
    sceneArt();
    return;
  }
  burst = performance.now();
  const gesture = page === 1 ? role : [1, 0, 3, 3, 0, 1, 3, 2][page];
  const shape = [
    "ellipse(100% 100% at 50% 50%)",
    "polygon(-70% 100%,65% -70%,180% 0,35% 170%)",
    "inset(0% 0% 0% 0%)",
    "circle(90% at 50% 50%)",
  ][gesture];
  const close = [
    "ellipse(65% 0% at 50% 50%)",
    "polygon(-15% 107%,110% -12%,110% -12%,-15% 107%)",
    "inset(0% 49.99% 0% 49.99%)",
    "circle(0% at 50% 50%)",
  ][gesture];
  cut.hidden = false;
  $("#skip").hidden = false;
  if (page === 5 && old === 4) cutAnim = openVan();
  else {
    const bridge = n > old && [
      "", "", "As gotas desenham um mapa no teto.", "Alguém riscou seu nome do arquivo.",
      "Você reconhece as marcas no chão.", "", "O rádio chia. Há água correndo.", "Do outro lado, alguém responde.",
    ][n];
    const duration = bridge ? 1550 : 950;
    cut.innerHTML =
      '<div class="layer" style="background:radial-gradient(ellipse,var(--haze),var(--deep) 48%,#030303 95%)"></div><div class="mid" style="color:var(--ivory);width:110vmax;opacity:' + (bridge ? .21 : .6) + '">' +
      vision(role) +
      '</div><div class="mid" style="width:52vmin;color:var(--ivory)">' +
      (bridge ? `<div class="crossing">${seal(role)}<p class="script">${bridge}</p></div>` : seal(role)) +
      "</div>";
    cutAnim = cut.animate(
      [
        { clipPath: close, opacity: 0.9 },
        { clipPath: shape, opacity: 1, offset: bridge ? .17 : .28 },
        { clipPath: shape, opacity: 1, offset: bridge ? .72 : .47 },
        { clipPath: close, opacity: 0 },
      ],
      { duration, delay: blink ? 205 : 0, easing: "ease-in-out", fill: "backwards" },
    );
    cut.lastChild.animate(
      bridge ? [{opacity:0, scale:".83"}, {opacity:1,scale:"1",offset:.2}, {opacity:1,scale:"1.05",offset:.73}, {opacity:0,scale:"1.2"}] : [
        { transform: "scale(.15) rotate(-28deg)" },
        { transform: "scale(1) rotate(0deg)", offset: 0.48 },
        { transform: "scale(5) rotate(14deg)" },
      ],
      {duration, delay: blink ? 205 : 0},
    );
  }
  cutAnim.onfinish = () => {
    cut.hidden = true;
    cut.replaceChildren();
    releaseScene();
    cutAnim = null;
  };
  arrive(M, [{ opacity: 0 }, { opacity: 0, offset: 0.32 }, { opacity: 1 }], 820);
  arrive(
    $(".world"),
    [
      {
        transform: [
          "scale(1.45)",
          "scale(2.1)",
          "rotate(57deg) scale(2.35)",
          "scale(2.4) rotate(-30deg)",
          "scale(1.95)",
          "translateY(-32%) scale(1.7)",
          "rotate(52deg) scale(2.4)",
          "scale(1.6)",
        ][page],
      },
      { transform: "none" },
    ],
    1720,
    340,
  );
  arrive(
    $(".apparition,.instrument,.picture,.pass,.radio,.choices,.star"),
    [
      {
        transform: [
          "translateY(35%)",
          "scaleY(.01) scaleX(1.5)",
          "rotate(-91deg) scale(2.9)",
          "rotate(145deg) scale(.08)",
          "scale(2.3)",
          "translateY(-12%) scale(.55)",
          "rotate(-10deg) scale(.7)",
          "rotate(17deg) scale(2.6)",
        ][page],
        opacity: 0,
      },
      { transform: "none", opacity: 1 },
    ],
    900,
    440,
  );
  arrive(
    $(".stamp"),
    [
      { transform: "scale(5)", opacity: 0 },
      { transform: "scale(.94)", opacity: 1, offset: 0.65 },
      { transform: "none" },
    ],
    370,
    1020,
  );
  sceneArt();
  allowSkipUntilSettled();
}
function fullView() {
  (document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen()
  ).catch(() => {
    $("#full").title = "Use F11 no navegador";
  });
}
function pauseMotion() {
  if (mediaMotion.matches) return;
  manualPause = !manualPause;
  motionState();
}
function motionState() {
  const wasStill = still;
  still = mediaMotion.matches || manualPause;
  body.classList.toggle("still", still);
  const toggle = $("#motion");
  toggle.disabled = mediaMotion.matches;
  toggle.setAttribute("aria-pressed", still);
  toggle.setAttribute(
    "aria-label",
    mediaMotion.matches
      ? "Movimento reduzido pelo sistema"
      : still
        ? "Ativar movimento"
        : "Reduzir movimento",
  );
  $("#motion span").textContent = mediaMotion.matches ? "Reduzido" : still ? "Animar" : "Movimento";
  $("#motion path").setAttribute("d", still ? "M7 5L19 12L7 19Z" : "M8 5V19M16 5V19");
  cancelAnimationFrame(raf);
  if (still) {
    stopCut();
    document.getAnimations().forEach((a) => a.cancel());
    ctx.clearRect(0, 0, fx.width, fx.height);
  } else {
    if (wasStill && page === 0) drip();
    raf = requestAnimationFrame(paint);
  }
}
mediaMotion.addEventListener("change", motionState);
document.addEventListener(
  "pointerdown",
  () => {
    keyboard = false;
    body.classList.remove("keyboard");
  },
  true,
);
document.addEventListener("keydown", (e) => {
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  keyboard = true;
  body.classList.add("keyboard");
  if ($("dialog[open]")) {
    if (e.key === "Enter" && e.target.tagName === "INPUT") setSpecialty(0);
    return;
  }
  if (e.target.tagName === "SELECT") return;
  if (e.key === "Escape") {
    if (!$("#skip").hidden) stopCut();
    else if (page) go(page - 1);
    else if (typeof sendActs === "function") sendActs("exit");
    return;
  }
  if (M.inert) return;
  if (e.target.tagName === "INPUT") {
    if (page === 6 && e.key === "Enter") finish();
    return;
  }
  const dir = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
  if (!dir || page < 2 || page > 5) return;
  e.preventDefault();
  if (page === 2) {
    completeDrag();
    moveV(dir);
  }
  if (page === 3) updateJob(job + dir);
  if (page === 4) moveSkill(dir);
  if (page === 5) stepItem(dir);
});
let mx = 0.5,
  my = 0.44,
  drag = null;
frame.addEventListener("pointerdown", (e) => {
  if (
    M.inert ||
    !e.isPrimary ||
    e.button !== 0 ||
    $("dialog[open]") ||
    page !== 2 ||
    !e.target.closest(".instrument") ||
    e.target.closest(".reading")
  )
    return;
  drag = { x: e.clientX, y: e.clientY, start: false, id: e.pointerId };
});
function completeDrag(e) {
  if (!drag || (e && drag.id !== e.pointerId)) return;
  const { id, start } = drag;
  drag = null;
  if (frame.hasPointerCapture(id)) frame.releasePointerCapture(id);
  if (start) {
    M.classList.remove("dragging");
    selectV(v);
  }
}
frame.addEventListener("pointermove", (e) => {
  if (M.inert) return;
  if (drag && page === 2 && drag.id === e.pointerId) {
    if (!drag.start) {
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 10) return;
      frame.setPointerCapture(e.pointerId);
      drag.start = true;
      M.classList.add("dragging");
    }
    const rect = M.querySelector(".instrument").getBoundingClientRect();
    const x = e.clientX - rect.x - rect.width / 2,
      y = e.clientY - rect.y - rect.height / 2;
    if (Math.hypot(x, y) < rect.width * 0.24) return;
    const deg = (Math.atan2(x, -y) * 180) / Math.PI;
    selectV((Math.round(deg / 36) + 10) % 10, deg);
    return;
  }
  if (still) return;
  if (keyboard && (e.movementX || e.movementY)) {
    keyboard = false;
    body.classList.remove("keyboard");
  }
  mx = e.clientX / frame.clientWidth;
  my = (e.clientY + $("#film").scrollTop) / frame.clientHeight;
  if (page === 0) {
    const look = M.querySelector(".look");
    look.style.translate = `${(mx - .6)*6}px ${(my - .45)*6}px`;
  }
});
for (const event of ["pointerup", "pointercancel", "lostpointercapture"])
  frame.addEventListener(event, completeDrag);
function resize() {
  fx.width = frame.clientWidth;
  fx.height = frame.clientHeight;
}
new ResizeObserver(resize).observe(frame);
let last = 0;
function paint(t) {
  raf = requestAnimationFrame(paint);
  if (t - last < 30) return;
  last = t;
  let w = fx.width,
    h = fx.height,
    dt = (t - burst) / 1100,
    q = dt > 1 ? 0 : 1 - dt,
    c = tinctures[page ? role : 4][0];
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = c;
  ctx.strokeStyle = c;
  for (let i = 0; i < 152; i++) {
    let k = ((i * 523.42) % 11) / 11,
      s = ((i * 853.3) % 100) * 0.01,
      x = (s + 0.023 * Math.sin(t * 0.00029 + i)) * w + (mx - 0.5) * k * 42,
      y = h * ((i * 0.137 + t * (0.000009 + k * 0.000024)) % 1),
      z = 0.6 + k * 1.6;
    ctx.globalAlpha = 0.36 * k * (1 + 0.73 * Math.sin(t * 0.0018 + i));
    ctx.fillRect(x, y, z, z * (1 + q * 15));
  }
  if (q) {
    ctx.save();
    ctx.translate(w * 0.5, h * (page === 1 ? 0.33 : 0.5));
    for (let i = 0; i < 96; i++) {
      ctx.rotate(Math.PI / 48);
      let d = (0.22 + Math.sin(i * 142) * 0.08 + dt * 0.67) * Math.max(h, w);
      ctx.globalAlpha = 0.7 * q;
      ctx.fillRect(d, 0, 3 + q * d * 0.61, 1.2);
    }
    ctx.restore();
  }
  if (page === 6) {
    for (let j = 0; j < 7; j++) {
      const a = (j / 7 + t * 0.0001) % 1;
      ctx.globalAlpha = 0.52 * (1 - a);
      ctx.lineWidth = 1.7 - a;
      ctx.beginPath();
      ctx.ellipse(w * 0.5, h * 0.53, a * w * 0.85, a * h * 0.46, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}
// Atalhos da prévia para revisar o ato III com o perfil Executor.
if (location.hash === "#pericias" || location.hash === "#arsenal") {
  page = 4;
  role = 1;
}
draw();
motionState();
if (!still && page === 0) {
  M.inert = true;
  $("#skip").hidden = false;
  arrive(
    $(".door"),
    [
      { transform: "scale(.965)", opacity: 0 },
      { transform: "scale(1)", opacity: 1 },
    ],
    1900,
  );
  arrive(
    $(".hear"),
    [
      { opacity: 0, transform: "translateX(-12%)" },
      { opacity: 1, transform: "none" },
    ],
    720,
    220,
  );
  introAnim = arrive(
    $(".choices"),
    [
      { opacity: 0, transform: "translateY(14%)" },
      { opacity: 1, transform: "none" },
    ],
    440,
    340,
  );
  introAnim.onfinish = () => {
    introAnim = null;
    releaseScene();
  };
}
if (location.hash === "#arsenal") go(5);
else {
  if (page === 4 && !still) {
    arrive(
      M.querySelector(".map"),
      [
        { opacity: 0, transform: "rotate(-23deg) scale(.65)" },
        { opacity: 1, transform: "none" },
      ],
      610,
    );
    arrive(M.querySelector(".plate"), [{ scale: 1.18 }, { scale: 1 }], 1400);
  }
  sceneArt();
  if (!still) allowSkipUntilSettled();
}
