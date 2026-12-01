import { describe, expect, it } from "vitest";
import {
  clearActiveCharacter,
  getActiveCharacter,
  setActiveCharacter,
} from "./activeCharacter";

describe("activeCharacter reactive store", () => {
  it("tracks active character including v5Hunger = 0 and clears only matching id", () => {
    clearActiveCharacter();
    expect(getActiveCharacter()).toBeNull();

    setActiveCharacter({
      id: "char-1",
      campaignId: "camp-1",
      name: "Helena",
      system: "vtm_v5",
      v5Hunger: 0,
      v5BloodPotency: 2,
      v5WillpowerFree: 5,
    });
    expect(getActiveCharacter()?.v5Hunger).toBe(0);

    setActiveCharacter({
      id: "char-1",
      campaignId: "camp-1",
      name: "Helena",
      system: "vtm_v5",
      v5Hunger: 5,
      v5BloodPotency: 2,
      v5WillpowerFree: 5,
    });
    expect(getActiveCharacter()?.v5Hunger).toBe(5);

    // Clearing another character ID should not clear char-1
    clearActiveCharacter("char-other");
    expect(getActiveCharacter()?.id).toBe("char-1");

    clearActiveCharacter("char-1");
    expect(getActiveCharacter()).toBeNull();
  });
});
