import { expect, test } from "@playwright/test";

test("Operação Névoa · mesa cheia", async ({ page, baseURL }) => {
  await page.route("**/*", route => new URL(route.request().url()).origin === baseURL
    ? route.continue() : route.abort());
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/");
  const region = (name: string) => page.getByRole("region", { name, exact: true });
  const desk = region("Escudo");
  await expect(desk.getByText("6 AGENTES")).toBeVisible();
  for (const name of ["Combate", "Investigação"]) {
    const mode = desk.getByRole("button", { name, exact: true });
    await mode.click();
    await expect(mode).toHaveAttribute("aria-pressed", "true");
  }
  await desk.getByRole("button", { name: "+ Agentes" }).click();
  await expect(desk.getByLabel(/^Iniciativa de /)).toHaveCount(6);
  for (const clue of ["Gravação do último trem", "Correspondência sem remetente"]) {
    await desk.getByPlaceholder("Nova pista confidencial...").fill(clue);
    await desk.getByRole("button", { name: "Nova Pista" }).click();
  }
  await desk.getByRole("button", { name: "Revelar", exact: true }).first().click();
  await expect(desk.getByText("1/2 REVELADAS")).toBeVisible();
  await expect(region("Wiki").locator("strong[title]")).toHaveCount(12);
  await expect(region("Wiki").getByText("Oculto", { exact: true }).first()).toBeVisible();
  await expect(region("Wiki").getByText("Torpor")).toBeVisible();
  await expect(region("Rituais").getByText("Cicatrização").first()).toBeVisible();
  await region("Trilha e poderes").getByText("NEX 10%").click();
  await region("Trilha e poderes").getByRole("button", { name: /Especialista/ }).click();
  const feed = region("Rolagens");
  for (const button of await feed.locator(".journal-toggle").all()) {
    if (await button.getAttribute("aria-expanded") === "false") await button.click();
  }
  for (const name of ["Cicatrização", "Eletrocussão", "Translocação Sanguínea"]) {
    await region("Rituais").getByRole("button", { name: new RegExp(name) }).first().click();
  }
  await expect(region("Rituais").locator(".arcana:visible")).toHaveCount(3);
  await expect(feed.getByText("Falha por 5+", { exact: false }).first()).toBeVisible();
  await expect(feed.getByText("20 NATURAL", { exact: true })).toBeVisible();
  await expect(feed.getByText("Descartado").first()).toBeVisible();
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(Array.from(document.images, image => image.decode()));
  });
  const regions = ["Escudo", "Wiki", "Rituais", "Trilha e poderes", "Rolagens"];
  for (const name of regions) {
    const card = region(name);
    await expect.soft(card).toHaveScreenshot(name.toLowerCase().replaceAll(" ", "-") + ".png", {
      animations: "disabled", maxDiffPixels: 30,
    });
  }
  const viewport = page.viewportSize()!;
  for (const width of [viewport.width, viewport.width === 390 ? 375 : 1280]) {
    await page.setViewportSize({ ...viewport, width });
    for (const name of regions) {
      const excess = await region(name).evaluate(el => el.scrollWidth - el.clientWidth);
      expect.soft(excess, name + " a " + width + " px").toBeLessThanOrEqual(1);
    }
  }
  expect(errors).toEqual([]);
});
