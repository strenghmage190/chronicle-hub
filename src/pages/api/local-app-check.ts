import type { NextApiRequest, NextApiResponse } from "next";

const loopback = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);

export default async function localAppCheck(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Cache-Control", "no-store");
  const host = req.headers.host ?? "";
  const secret = process.env.FIREBASE_LOCAL_APP_CHECK_DEBUG_TOKEN;
  if (process.env.NODE_ENV !== "development" || !secret ||
      !loopback.has(req.socket.remoteAddress ?? "") ||
      !/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host) ||
      req.headers.origin !== "http://" + host || req.method !== "POST" ||
      req.headers["x-local-app-check"] !== "1") {
    return res.status(404).end();
  }

  const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID ?? "";
  const projectNumber = appId.split(":")[1];
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY ?? "";
  const url = `https://firebaseappcheck.googleapis.com/v1/projects/${projectNumber}/apps/${encodeURIComponent(appId)}:exchangeDebugToken?key=${encodeURIComponent(apiKey)}`;
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Referer: `http://${host}/` },
      body: JSON.stringify({ debugToken: secret }),
    });
    if (response.ok) {
      const { token, ttl } = await response.json();
      const seconds = Number.parseFloat(ttl);
      if (typeof token === "string" && Number.isFinite(seconds) && seconds > 0) {
        return res.json({ token, expireTimeMillis: Date.now() + seconds * 1000 });
      }
    }
  } catch {
    // Keep upstream diagnostics and the development credential on the server.
  }
  return res.status(503).end();
}
