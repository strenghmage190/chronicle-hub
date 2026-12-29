import { createHash, randomBytes } from "node:crypto";

const namespace = "hub:desktop:v1:";
const token = /^[a-zA-Z0-9_-]{43}$/;
const digest = (value: string) =>
  createHash("sha256").update(value).digest("base64url");
export type Identity = { uid: string; email?: string };
type Command = (...args: (string | number)[]) => Promise<unknown>;

async function redis(...args: (string | number)[]) {
  const url = process.env.DESKTOP_REDIS_URL;
  const key = process.env.DESKTOP_REDIS_TOKEN;
  if (!url || !key || new URL(url).protocol !== "https:") throw Error("config");
  const res = await fetch(url, {
    method: "POST",
    redirect: "error",
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
    headers: {
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(args),
  });
  if (!res.ok) throw Error("cache");
  const data = await res.json();
  if (data.error) throw Error("cache");
  return data.result;
}

export async function grant(
  body: Record<string, unknown>,
  identify: () => Promise<Identity | null>,
  issue: (account: Identity) => Promise<Record<string, string>>,
  store: Command = redis,
  exchangeKey = "shared",
) {
  if (!body || typeof body !== "object" || Array.isArray(body)) return null;
  const { challenge, code, verifier } = body;
  if (
    typeof challenge === "string" &&
    token.test(challenge) &&
    Object.keys(body).length === 1
  ) {
    const account = await identify();
    if (!account?.uid) return null;
    const limit =
      namespace +
      "quota:" +
      digest(account.uid) +
      ":" +
      Math.floor(Date.now() / 60000);
    const attempts = await store("INCR", limit);
    if (attempts === 1) await store("EXPIRE", limit, 120);
    if (typeof attempts !== "number" || attempts > 5) return null;
    const ticket = randomBytes(32).toString("base64url");
    const ok = await store(
      "SET",
      namespace + digest(ticket) + ":" + challenge,
      JSON.stringify(account),
      "EX",
      90,
      "NX",
    );
    return ok === "OK" ? { code: ticket } : null;
  }
  if (
    typeof code !== "string" ||
    !token.test(code) ||
    typeof verifier !== "string" ||
    !token.test(verifier) ||
    Object.keys(body).length !== 2
  )
    return null;
  const exchangeLimit =
    namespace +
    "exchange:" +
    digest(exchangeKey || "shared") +
    ":" +
    Math.floor(Date.now() / 60000);
  const exchangeAttempts = await store("INCR", exchangeLimit);
  if (exchangeAttempts === 1) await store("EXPIRE", exchangeLimit, 120);
  if (typeof exchangeAttempts !== "number" || exchangeAttempts > 20)
    return null;
  // GETDEL vincula a autorização ao verificador do próprio Desktop em uma operação.
  const raw = await store(
    "GETDEL",
    namespace + digest(code) + ":" + digest(verifier),
  );
  if (typeof raw !== "string") return null;
  return issue(JSON.parse(raw));
}
