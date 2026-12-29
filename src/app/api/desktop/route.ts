import { SignJWT, importPKCS8 } from "jose";
import { acceptsApp } from "@/lib/server/apiAccess";
import { verifyFirebaseIdToken } from "@/lib/server/firebaseIdentity";
import { grant, type Identity } from "@/lib/server/desktopGrant";

export const runtime = "nodejs";
const response = (value: unknown, status: number) =>
  Response.json(value, { status, headers: { "Cache-Control": "no-store" } });
async function identify(request: Request): Promise<Identity | null> {
  const auth = request.headers.get("authorization") ?? "";
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (
    !apiKey ||
    !auth.startsWith("Bearer ") ||
    !(await acceptsApp(request.headers.get("X-Firebase-AppCheck")))
  )
    return null;
  const idToken = auth.slice(7).trim();
  const uid = await verifyFirebaseIdToken(idToken);
  if (!uid) return null;
  const res = await fetch(
    "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" +
      encodeURIComponent(apiKey),
    {
      method: "POST",
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(5000),
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    },
  );
  if (!res.ok) return null;
  const user = (await res.json()).users?.[0];
  if (
    !user?.email ||
    user.disabled ||
    user.localId !== uid ||
    user.mfaInfo?.length
  )
    return null;
  return { uid };
}
async function issue({ uid }: Identity) {
  const email = process.env.DESKTOP_FIREBASE_CLIENT_EMAIL;
  const key = process.env.DESKTOP_FIREBASE_PRIVATE_KEY;
  if (!key || !email) throw Error("config");
  const customToken = await new SignJWT({ uid })
    .setProtectedHeader({ alg: "RS256", typ: "JWT" })
    .setIssuer(email)
    .setSubject(email)
    .setAudience(
      "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit",
    )
    .setIssuedAt()
    .setExpirationTime("90s")
    .sign(await importPKCS8(key.replace(/\\n/g, "\n"), "RS256"));
  return { customToken };
}
export async function POST(req: Request) {
  try {
    if (
      !process.env.DESKTOP_FIREBASE_PRIVATE_KEY ||
      !process.env.DESKTOP_FIREBASE_CLIENT_EMAIL
    )
      return response({}, 503);
    if (
      !req.headers
        .get("content-type")
        ?.toLowerCase()
        .startsWith("application/json")
    )
      return response({}, 415);
    const reader = req.body?.getReader();
    if (!reader) return response({}, 400);
    const decoder = new TextDecoder();
    let bytes = 0;
    let text = "";
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.length;
      if (bytes > 512) {
        await reader.cancel();
        return response({}, 413);
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    let parsed: unknown;
    try {
      parsed = JSON.parse(text);
    } catch {
      return response({}, 400);
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed))
      return response({}, 400);
    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip")?.trim() ||
      "shared";
    const result = await grant(
      parsed as Record<string, unknown>,
      () => identify(req),
      issue,
      undefined,
      clientIp,
    );
    return result ? response(result, 200) : response({}, 403);
  } catch {
    return response({}, 503);
  }
}
