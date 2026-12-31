// node conferir.cjs <pasta das prévias>
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const { chromium } = require("playwright");
const local = (name) => pathToFileURL(path.resolve(process.argv[2], name + ".html")).href;
async function check() {
  const browser = await chromium.launch();
  try {
    const errors = [];
    const page = await browser.newPage({
      viewport: { width: 1280, height: 720 },
      reducedMotion: "no-preference",
    });
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(4000);
    await page.goto(local("Atos"));
    await page.evaluate(() => document.fonts.ready);
    const tap = (selector) => page.locator(selector).first().click();
    const skip = () => page.evaluate(() => stopCut());
    const next = async () => {
      await tap("main .action");
      await skip();
    };
    assert.equal(await page.locator("main .tear").count(), 3);
    assert.equal(await page.locator(".waterline").count(), 1);
    assert.equal(await page.locator(".tear .thread").count(), 3);
    for (const part of [".iris", ".pupil"]) {
      const path = page.locator(".gaze " + part);
      assert.equal(await path.count(), 1);
      assert(await path.evaluate((el) => el.getAnimations().some((a) => a.id === "vigilia")));
    }
    assert.equal(await page.getAttribute("#sound", "aria-pressed"), "false");
    await tap("#sound");
    assert(await page.evaluate(() => ambience?.loop));
    const approach = await page.evaluate(() => {
      const sample = (time) => {
        for (const a of document.getAnimations().filter(a => a.id === "approach")) {
          a.pause();
          a.currentTime = time;
        }
        return [".hinge", ".approach", ".knuckle"].map(selector =>
          new DOMMatrix(getComputedStyle(document.querySelector(selector)).transform));
      };
      return [0, 15000, 30000, 60000].map(t => {
        const [leaf, eye, finger] = sample(t);
        return [-leaf.e, eye.a, 1 - finger.a];
      });
    });
    assert(approach[1].every((x, i) => approach[0][i] < x && x < approach[2][i]));
    assert.deepEqual(approach[2], approach[3], "A fresta não deve fechar no fim da aproximação");
    const cycle = await page.evaluate(() => {
      const pupil = document.querySelector(".pupil");
      const tear = document.querySelector(".tear");
      const animations = document.querySelector(".door svg").getAnimations({ subtree: true });
      const { duration, delay, iterations } = pupil.getAnimations()[0].effect.getTiming();
      if (iterations !== Infinity) return null;
      const sample = (t) => {
        for (const a of animations) {
          a.pause();
          a.currentTime = delay + t;
        }
        return [getComputedStyle(pupil).d, getComputedStyle(tear).opacity];
      };
      return [sample(800), sample(3000), sample(duration + 800), sample(2 * duration + 3000)];
    });
    assert(cycle, "A divisão deve continuar depois da terceira lágrima");
    assert.notEqual(cycle[0][0], cycle[1][0]);
    assert.equal(cycle[0][1], "1");
    assert.deepEqual(cycle.slice(0, 2), cycle.slice(2));
    await skip();
    assert(await page.evaluate(() => !ambience));
    assert(await page.locator(".tear, .waterline, .gaze").evaluateAll((els) => els.every((el) => getComputedStyle(el).opacity === "0")));
    await tap(".choices button");
    const blocked = await page.evaluate(() => {
      const b = document.querySelector("main .action");
      const r = b.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return +getComputedStyle(document.querySelector("main")).opacity > 0 || !b.contains(hit) || b.disabled;
    });
    assert(blocked, "Botão do ato seguinte ativo sob a transição");
    await skip();
    await next();
    await next();
    const disk = await page.locator("main .instrument").elementHandle();
    await page.keyboard.press("ArrowRight");
    assert(await disk.evaluate((el) => el.isConnected), "A troca recriou o disco");
    await page.keyboard.press("ArrowLeft");
    const point = async (i) => {
      const b = await page.locator("main .station").nth(i).boundingBox();
      await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 9 });
    };
    await point(5);
    await page.mouse.down();
    await point(6);
    await point(5);
    await page.mouse.up();
    assert.equal(await page.innerText("main h2"), "Observador");
    assert(await disk.evaluate((el) => el.isConnected));
    await next();
    await tap(".switch .minor:last-child");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForFunction(
      () => document.getAnimations().length === 0 && document.body.classList.contains("still"),
    );
    await next();
    assert.equal(await page.innerText("main h1").then((s) => s.toLowerCase()), "perícias");
    await tap('[data-s="Intimidar"]');
    assert.equal(await page.locator(".pair .die").count(), 2);
    assert.equal(await page.locator(".star [aria-pressed=true]").count(), 1);
    assert.match(await page.innerText(".insignia"), /Emoção/i);
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowLeft");
    assert.equal(await page.textContent(".pair h2"), "Intimidar");
    const before = await page.evaluate(() => JSON.stringify(sheet));
    await tap(".practice");
    const values = await page.locator(".duet .die span").allTextContents();
    assert.equal(values.length, 2);
    assert.equal(parseInt(await page.innerText(".result b")), Number(values[0]) + Number(values[1]));
    await tap(".training button");
    assert.equal(await page.evaluate(() => JSON.stringify(sheet)), before);
    assert.equal(await page.locator('.training [aria-pressed="true"]').count(), 1);
    await next();
    assert(await page.locator(".exhibit .subject").isVisible());
    await tap(".nextItem");
    assert.equal(await page.evaluate(() => cargo().used), 0);
    await page.fill(".lookup", "inexistente");
    assert.equal(await page.locator(".exhibit .subject").count(), 0);
    await page.fill(".lookup", "protecao");
    assert.equal(await page.locator(".piece").count(), 9);
    await page.fill(".lookup", "radio mo");
    assert.equal(await page.locator(".piece").count(), 1);
    await page.fill(".lookup", "");
    await page.evaluate(() => slide(8));
    for (let i = 0; i < 10; i++) {
      await page.locator(".exhibit .subject").evaluate((art) => {
        if (art instanceof HTMLImageElement) return art.decode();
        if (!art.querySelector("svg path")) throw Error("Gravura ausente");
      });
      await tap(".nextItem");
    }
    const furnished = await page.evaluate(() => {
      const seen = new Set();
      compartments.forEach((_, i) => {
        slide(i);
        for (const el of M.querySelectorAll(".take")) {
          if (!el.closest(".piece").querySelector("svg path")) throw Error(el.textContent);
          seen.add(el.dataset.add);
        }
      });
      slide(0);
      return seen.size;
    });
    assert.equal(furnished, 67);
    const first = page.locator(".pieces .piece:nth-child(2) .take");
    const old = await first.elementHandle();
    await first.focus();
    await page.keyboard.press("Enter");
    assert(
      await old.evaluate((el) => el.isConnected && document.activeElement === el),
      "A carga trocou o foco",
    );
    await next();
    await page.fill("main input", "Lia Moura");
    await next();
    assert((await page.innerText(".pass")).includes("Lia Moura"));
    assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.waitForFunction(() => !document.body.classList.contains("still"));
    await page.goto(local("Atos") + "?teste=portas#pericias");
    await tap("main .action");
    assert.equal(await page.locator(".van-door").count(), 2);
    await skip();
    assert.equal(await page.locator(".van-door").count(), 0);
    await page.evaluate(() => {
      stepItem(1);
      stepItem(-1);
    });
    assert.equal(await page.textContent(".caption h2"), "Rádio Modificado");
    await tap(".stow");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForFunction(() => !document.querySelector(".carry") && !document.getAnimations().length);
    assert.equal(await page.evaluate(() => cargo().used), 1);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(local("Ficha"));
    await page.getByRole("button", { name: "Ver dados", exact: true }).click();
    for (let i = 0; i < 3; i++) {
      const profiles = await page.evaluate(() =>
        [...document.querySelectorAll("#cast span b svg>g:first-child")].map(
          (g) => getComputedStyle(g).animationName,
        ),
      );
      assert.equal(profiles.length, 3);
      assert.equal(profiles[0], profiles[1]);
      assert.equal(profiles[2], "dread-etch", "Pavor precisa do seu próprio efeito");
      const mist = await page
        .locator("#cast .dread b")
        .evaluate((b) => ["::before", "::after"].map((p) => getComputedStyle(b, p).animationName));
      assert.deepEqual(mist, ["dread-mist", "dread-ash"]);
      await tap('#deck [aria-label="Próximo perfil"]');
    }
    await page.emulateMedia({ reducedMotion: "reduce" });
    await tap("#deck .test");
    assert.equal(
      await page.evaluate(() => document.querySelector("#cast").getAnimations({ subtree: true }).length),
      0,
    );
    const phone = await browser.newPage({ hasTouch: true, isMobile: true, reducedMotion: "reduce" });
    phone.on("pageerror", (e) => errors.push(e.message));
    phone.setDefaultTimeout(5000);

    for (const [width, height] of [
      [375, 812],
      [360, 640],
      [630, 630],
      [844, 390],
      [667, 375],
      [568, 320],
    ]) {
      await phone.setViewportSize({ width, height });
      await phone.goto(local("Atos") + "?largura=" + width + "#pericias");
      await phone.evaluate(() => document.fonts.ready);
      for (const selector of [
        ".training button:last-child",
        ".practice",
        "main .action",
        ".pieces .take",
        ".weight",
      ]) {
        await phone.locator(selector).last().tap();
        assert(
          await phone.evaluate(() => document.querySelector("main").scrollWidth <= innerWidth + 1),
          selector,
        );
      }
      assert(await phone.locator("main.pack").isVisible());
      assert((await phone.locator(".piece.has").count()) > 0);
    }
    assert.deepEqual(errors, []);
    console.log(
      "OK · cortes, disco, perícias, simulação, busca, 67 gravuras, foco, carga, credencial, Pavor, movimento reduzido e toque",
    );
  } finally {
    await browser.close();
  }
}
check().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
