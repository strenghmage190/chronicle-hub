import { Firestore } from "@google-cloud/firestore";
import { acceptsApp } from "@/lib/server/apiAccess";
import { verifyFirebaseIdToken } from "@/lib/server/firebaseIdentity";
import {
  checkTvQuota,
  exchangeTv,
  issueTv,
  manageTv,
  readTv,
  TvDenied,
} from "@/lib/server/tv";

let store: Firestore | undefined;
const reply = (data: unknown, status = 200) =>
  Response.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });

export async function POST(request: Request) {
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId || process.env.TV_PAIRING_ENABLED !== "true")
    return reply({}, 503);
  const field = (key: string) => request.headers.get("X-TV-" + key) ?? "";
  const action = field("action");
  const id = field("id");
  try {
    const db = (store ??= new Firestore({ projectId }));
    if (action === "exchange") {
      // Use a trusted proxy header only when the deployment overwrites it.
      const header = process.env.TV_CLIENT_IP_HEADER;
      const ip = header && request.headers.get(header);
      await checkTvQuota(db, "exchange:" + (ip || "shared"));
      return reply(await exchangeTv(db, field("code")));
    }
    if (action === "read") return reply(await readTv(db, id, field("token")));
    const auth = request.headers.get("Authorization") ?? "";
    const uid =
      auth.startsWith("Bearer ") &&
      (await verifyFirebaseIdToken(auth.slice(7)));
    if (!uid || !(await acceptsApp(request.headers.get("X-Firebase-AppCheck"))))
      throw new TvDenied();
    const campaign = field("campaign");
    if (action === "issue") {
      await checkTvQuota(db, "issue:" + uid);
      return reply(await issueTv(db, campaign, uid));
    }
    if (action === "approve" || action === "revoke" || action === "status") {
      return reply(await manageTv(db, action, campaign, uid, id, field("pin")));
    }
    return reply({}, 400);
  } catch (error) {
    return reply({}, error instanceof TvDenied ? 403 : 503);
  }
}
