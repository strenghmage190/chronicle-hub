import { createRemoteJWKSet, jwtVerify } from "jose";
import { consumeApiQuota } from "./apiQuota";
import { verifyFirebaseIdToken } from "./firebaseIdentity";

const keys = createRemoteJWKSet(new URL("https://firebaseappcheck.googleapis.com/v1/jwks"));

export async function acceptsApp(token: string | null) {
  // Match the client configuration. A server flag can also enforce this independently.
  if (!process.env.NEXT_PUBLIC_FIREBASE_APP_CHECK_SITE_KEY &&
      process.env.FIREBASE_REQUIRE_APP_CHECK !== "true" && !token) return true;

  const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID;
  const number = appId?.split(":")[1];
  if (!token || !appId || !number || !/^\d+$/.test(number)) return false;
  try {
    await jwtVerify(token, keys, {
      algorithms: ["RS256"],
      typ: "JWT",
      issuer: `https://firebaseappcheck.googleapis.com/${number}`,
      audience: `projects/${number}`,
      subject: appId,
      requiredClaims: ["exp"],
    });
    return true;
  } catch {
    return false;
  }
}

function deny(status: number, error: string) {
  return Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });
}

export async function checkApiAccess(request: Request, action: "upload" | "geocode") {
  const auth = request.headers.get("authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
  const uid = token && await verifyFirebaseIdToken(token);
  if (!uid) return deny(401, "Entre novamente para continuar.");

  const appToken = request.headers.get("X-Firebase-AppCheck");
  if (!await acceptsApp(appToken)) return deny(403, "Não foi possível verificar o aplicativo.");
  try {
    if (!await consumeApiQuota(token, uid, action, appToken)) {
      return deny(429, "Limite atingido. Aguarde um minuto.");
    }
  } catch {
    return deny(503, "Serviço temporariamente indisponível. Tente novamente.");
  }
  return null;
}
