import { expect, it } from "vitest";
import { arrangeTabs, copySection, linkedRecords } from "./wikiEditTools";

it("reconciles a saved order with the available sections only", () => {
  expect(
    arrangeTabs(
      ["general", "links", "story"],
      ["secret", "story", "story", "bad"],
    ),
  ).toEqual(["story", "general", "links"]);
  expect(arrangeTabs(["general"], null)).toEqual(["general"]);
});
it("keeps private and identity data out of the clipboard", () => {
  const a = {
    id: "a",
    name: "Jo",
    publicBio: "Bio",
    personality: "",
    visibilityState: "hidden" as const,
    notes: "reserved",
  };
  expect(copySection("story", "npc", a)).toEqual({
    publicBio: "Bio",
    personality: "",
  });
  expect(copySection("secret", "npc", a)).toEqual({});
});
it("resolves only linked records in the current lists, removing duplicates", () => {
  const a = {
    id: "a",
    name: "Jo",
    factionId: "b",
    secondaryFactionIds: ["b", "gone"],
  };
  expect(
    linkedRecords(a, {
      npc: [],
      location: [],
      faction: [{ id: "b", name: "Guild" }],
    }),
  ).toEqual([{ kind: "faction", id: "b", name: "Guild" }]);
});
