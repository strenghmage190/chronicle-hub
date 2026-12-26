import { expect, it } from "vitest";
import { campaignTourSteps } from "./campaignTourSteps";

it.each([true, false])("mantém as ferramentas do Mestre fora do tour do jogador (mobile: %s)", mobile => {
  const targets = (master: boolean) => campaignTourSteps(mobile, master).map(step => step.target);
  const end = mobile ? ["documents", "menu"] : ["diary", "tour"];
  expect(targets(false)).toEqual(["search", "characters", "dice", "npcs", ...end]);
  expect(targets(true)).toEqual(["search", "characters", "dice", mobile ? "session" : "preview", ...end]);
});
