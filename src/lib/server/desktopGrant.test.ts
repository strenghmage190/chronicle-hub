import { it, expect, vi } from "vitest";
import { createHash, randomBytes } from "node:crypto";
import { grant } from "./desktopGrant";

it("exige conta, verificador original e uso único", async () => {
  const cache = new Map<string, string>();
  async function store(...args: (string | number)[]) {
    const [op, k, v] = args.map(String);
    if (op === "INCR") return 1;
    if (op === "SET") {
      expect(args.slice(3)).toEqual(["EX", 90, "NX"]);
      cache.set(k, v);
      return "OK";
    }
    const value = cache.get(k);
    cache.delete(k);
    return value;
  }
  const verifier = randomBytes(32).toString("base64url");
  const challenge = createHash("sha256").update(verifier).digest("base64url");
  const issue = vi.fn(async ({ uid }: { uid: string }) => ({ uid }));
  const identify = async () => ({ uid: "mestre" });
  expect(await grant({ challenge }, async () => null, issue, store)).toBeNull();
  expect(
    await grant({ challenge, uid: "outro" }, identify, issue, store),
  ).toBeNull();
  const ticket = await grant({ challenge }, identify, issue, store);
  const code = ticket?.code;
  expect(
    await grant({ code, verifier: challenge }, identify, issue, store),
  ).toBeNull();
  expect(await grant({ code, verifier }, identify, issue, store)).toEqual({
    uid: "mestre",
  });
  expect(await grant({ code, verifier }, identify, issue, store)).toBeNull();
  expect(issue).toHaveBeenCalledTimes(1);
});
