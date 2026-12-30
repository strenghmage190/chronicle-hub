import { afterEach, expect, it, vi } from "vitest";
import { countKey, clearCharacterCounts, rememberCharacterCount } from "./characterCountCache";
import { getCampaignCharacterCount } from "./characterCounts";

const count = vi.hoisted(() => vi.fn());
vi.mock("firebase/firestore", () => ({ collection: vi.fn(), query: vi.fn(), or: vi.fn(), where: vi.fn(), getCountFromServer: count }));
vi.mock("./config", () => ({ getFirebaseDb: () => ({}) }));
const snapshot = (n: number) => ({ data: () => ({ count: n }) });
afterEach(() => {
  clearCharacterCounts();
  count.mockReset();
  vi.useRealTimers();
});

it("compartilha consultas concorrentes, preserva zero e expira em 60 segundos", async () => {
  vi.useFakeTimers();
  count.mockResolvedValue(snapshot(0));
  const requests = Array.from({ length: 10 }, () => getCampaignCharacterCount("A", "player", false));
  expect(await Promise.all(requests)).toEqual(Array(10).fill(0));
  await getCampaignCharacterCount("A", "player", false);
  expect(count).toHaveBeenCalledTimes(1);
  vi.advanceTimersByTime(60_000);
  await getCampaignCharacterCount("A", "player", false);
  expect(count).toHaveBeenCalledTimes(2);
});
it("prioriza lista em tempo real e isola a campanha vizinha", async () => {
  count.mockResolvedValue(snapshot(1));
  const pending = getCampaignCharacterCount("A", "player", false);
  rememberCharacterCount(countKey("A", "player", false), 3);
  expect(await pending).toBe(3);
  expect(await getCampaignCharacterCount("B", "player", false)).toBe(1);
  expect(await getCampaignCharacterCount("A", "player", false)).toBe(3);
});
it("descarta resultado da conta anterior e tenta de novo após erro", async () => {
  count.mockResolvedValueOnce(snapshot(4)).mockRejectedValueOnce(new Error()).mockResolvedValue(snapshot(2));
  const pending = getCampaignCharacterCount("A", "player", false);
  clearCharacterCounts();
  expect(await pending).toBeNull();
  expect(await getCampaignCharacterCount("A", "player", false)).toBeNull();
  expect(await getCampaignCharacterCount("A", "player", false)).toBe(2);
});

it("separa a contagem de cada conta e perspectiva na mesma mesa", async () => {
  count.mockResolvedValueOnce(snapshot(6)).mockResolvedValueOnce(snapshot(2)).mockResolvedValueOnce(snapshot(0));
  expect(await getCampaignCharacterCount("A", "ana", true)).toBe(6);
  expect(await getCampaignCharacterCount("A", "ana", false)).toBe(2);
  expect(await getCampaignCharacterCount("A", "bia", false)).toBe(0);
});
