import { afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest";
import { generateKeyPair, SignJWT } from "jose";
import { consumeApiQuota } from "./apiQuota";
import { verifyFirebaseIdToken } from "./firebaseIdentity";
import { checkApiAccess } from "./apiAccess";

const fixture = vi.hoisted(() => ({ key: null as CryptoKey | null }));
vi.mock("jose", async (original) => ({
  ...await original<typeof import("jose")>(),
  createRemoteJWKSet: () => async () => fixture.key,
}));
vi.mock("./apiQuota", () => ({ consumeApiQuota: vi.fn() }));
vi.mock("./firebaseIdentity", () => ({ verifyFirebaseIdToken: vi.fn() }));

let signingKey: CryptoKey;
const app = "1:123:web:local";
beforeAll(async () => {
  const pair = await generateKeyPair("RS256");
  signingKey = pair.privateKey;
  fixture.key = pair.publicKey;
});
beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_FIREBASE_APP_ID", app);
  vi.stubEnv("NEXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY", "local");
  vi.stubEnv("FIREBASE_REQUIRE_APP_CHECK", "false");
  vi.mocked(verifyFirebaseIdToken).mockResolvedValue("jogador");
  vi.mocked(consumeApiQuota).mockResolvedValue(true);
});
afterEach(() => { vi.unstubAllEnvs(); vi.resetAllMocks(); });

function proof(subject = app, audience = "projects/123", expiry = "2m") {
  return new SignJWT({}).setProtectedHeader({ alg: "RS256", typ: "JWT" })
    .setSubject(subject).setIssuer("https://firebaseappcheck.googleapis.com/123")
    .setAudience([audience]).setExpirationTime(expiry).sign(signingKey);
}
function request(token?: string) {
  const headers = new Headers({ Authorization: "Bearer local" });
  if (token) headers.set("X-Firebase-AppCheck", token);
  return new Request("https://example.test", { headers });
}

it("valida assinatura e aplicativo antes de consumir a quota", async () => {
  const token = await proof();
  expect(await checkApiAccess(request(token), "upload")).toBeNull();
  expect(consumeApiQuota).toHaveBeenCalledWith("local", "jogador", "upload", token);
});
it("recusa sessão inválida", async () => {
  vi.mocked(verifyFirebaseIdToken).mockResolvedValue(null);
  expect((await checkApiAccess(request(), "upload"))?.status).toBe(401);
  expect(consumeApiQuota).not.toHaveBeenCalled();
});
it("exige token válido e vigente para o aplicativo e o projeto configurados", async () => {
  for (const token of [undefined, "inválido", await proof("outra"), await proof(app, "projects/456"),
    await proof(app, "projects/123", "-1m")]) {
    expect((await checkApiAccess(request(token), "geocode"))?.status).toBe(403);
  }
  expect(consumeApiQuota).not.toHaveBeenCalled();
});
it("permite desenvolvimento sem provedor e respeita exigência explícita do servidor", async () => {
  vi.stubEnv("NEXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY", "");
  expect(await checkApiAccess(request(), "upload")).toBeNull();
  vi.stubEnv("FIREBASE_REQUIRE_APP_CHECK", "true");
  expect((await checkApiAccess(request(), "upload"))?.status).toBe(403);
});
it("distingue cota esgotada de indisponibilidade sem expor o erro", async () => {
  const token = await proof();
  vi.mocked(consumeApiQuota).mockResolvedValueOnce(false).mockRejectedValueOnce(new Error("interno"));
  expect((await checkApiAccess(request(token), "geocode"))?.status).toBe(429);
  const unavailable = await checkApiAccess(request(token), "geocode");
  expect(unavailable?.status).toBe(503);
  expect(await unavailable?.text()).not.toContain("interno");
});
