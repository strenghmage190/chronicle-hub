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
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, reducedMotion: "no-preference" });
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
    await skip();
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
    await tap(".secret");
    await next();
    const first = page.locator(".pieces .piece:nth-child(2) .take");
    const old = await first.elementHandle();
    await first.focus();
    await page.keyboard.press("Enter");
    assert(await old.evaluate((el) => el.isConnected && document.activeElement === el), "A carga trocou o foco");
    await next();
    await page.fill("main input", "Lia Moura");
    await next();
    assert((await page.innerText(".pass")).includes("Lia Moura"));
    assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.waitForFunction(() => !document.body.classList.contains("still"));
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
    const cdp = await phone.context().newCDPSession(phone);
    for (const [width, height] of [
      [375, 812],
      [844, 390],
      [667, 375],
      [568, 320],
    ]) {
      await phone.setViewportSize({ width, height });
      await phone.goto(local("Atos"));
      await phone.evaluate(() => {
        go(4);
        return document.fonts.ready;
      });
      const action = phone.locator("main .action");
      if ((await action.boundingBox()).y + 40 > height) {
        const touch = (type, y) =>
          cdp.send("Input.dispatchTouchEvent", { type, touchPoints: y ? [{ x: 170, y, id: 1 }] : [] });
        await touch("touchStart", height - 30);
        for (let y = height - 40; y > 22; y -= 10) await touch("touchMove", y);
        await touch("touchEnd", 0);
        await phone.waitForFunction(
          () => document.querySelector("main .action").getBoundingClientRect().bottom <= innerHeight + 1,
        );
      }
      const rect = await action.boundingBox();
      assert(rect.y >= 0 && rect.y + rect.height <= height + 1, "Arsenal inacessível");
      await action.tap();
      assert(await phone.locator("main.pack").isVisible());
    }
    assert.deepEqual(errors, []);
    console.log("OK · cortes, disco, foco, carga, credencial, Pavor, movimento reduzido e toque");
  } finally {
    await browser.close();
  }
}
check().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
