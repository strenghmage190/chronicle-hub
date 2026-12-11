import { verifyFirebaseIdToken } from "@/lib/server/firebaseIdentity";
import { consumeApiQuota } from "@/lib/server/apiQuota";
import { NextResponse } from "next/server";

export interface GeocodeResult {
  id: string;
  name: string;
  displayName: string;
  lat: number;
  lng: number;
  bounds: [number, number, number, number] | null;
  type: string;
}

interface NominatimItem {
  place_id?: number | string;
  name?: string;
  display_name?: string;
  lat?: string;
  lon?: string;
  boundingbox?: [string, string, string, string];
  addresstype?: string;
  type?: string;
}

export async function GET(req: Request) {

  const authHeader = req.headers.get("authorization") ?? "";
  const idToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!idToken) {
    return NextResponse.json({ error: "Autenticação necessária." }, { status: 401 });
  }

  const uid = await verifyFirebaseIdToken(idToken);
  if (!uid) {
    return NextResponse.json({ error: "Sessão inválida ou expirada." }, { status: 401 });
  }

  if (!(await consumeApiQuota(idToken, uid, "geocode", req.headers.get("X-Firebase-AppCheck")))) {
    return NextResponse.json({ error: "Muitas buscas em sequência. Aguarde um momento." }, { status: 429 });
  }

  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") ?? "").trim();

  if (q.length < 2 || q.length > 160) {
    return NextResponse.json({ results: [] satisfies GeocodeResult[] });
  }

  try {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&addressdetails=1&q=${encodeURIComponent(q)}`;
    const res = await fetch(url, {
      headers: {
        "User-Agent": "ChronicleHubRPG/1.0 (https://localhost)",
        "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.8",
      },
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      return NextResponse.json({ results: [] satisfies GeocodeResult[] });
    }

    const raw = (await res.json()) as NominatimItem[];
    if (!Array.isArray(raw)) {
      return NextResponse.json({ results: [] satisfies GeocodeResult[] });
    }

    const results: GeocodeResult[] = raw
      .map((item): GeocodeResult | null => {
        const lat = Number(item.lat);
        const lng = Number(item.lon);
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;

        const bbox = item.boundingbox;
        const parsedBounds: [number, number, number, number] | null =
          Array.isArray(bbox) && bbox.length === 4
            ? [Number(bbox[0]), Number(bbox[1]), Number(bbox[2]), Number(bbox[3])]
            : null;

        const displayName = String(item.display_name ?? "");
        const fallbackName = displayName.split(",")[0]?.trim() || q;

        return {
          id: String(item.place_id ?? `${lat},${lng}`),
          name: String(item.name || fallbackName),
          displayName,
          lat,
          lng,
          bounds:
            parsedBounds && parsedBounds.every((n) => Number.isFinite(n))
              ? parsedBounds
              : null,
          type: String(item.addresstype || item.type || ""),
        };
      })
      .filter((r): r is GeocodeResult => r !== null);

    return NextResponse.json({ results });
  } catch {
    return NextResponse.json({ results: [] satisfies GeocodeResult[] });
  }
}
