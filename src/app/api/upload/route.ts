import { createHash } from "crypto";
import { NextResponse } from "next/server";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

const MAX_BYTES = 8 * 1024 * 1024; // 8 MB

async function verifyFirebaseIdToken(
  idToken: string,
  firebaseApiKey: string
): Promise<string | null> {
  try {
    const res = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseApiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as { users?: Array<{ localId?: string }> };
    return data.users?.[0]?.localId ?? null;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;
  const firebaseApiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;

  if (!cloudName || !apiKey || !apiSecret) {
    return NextResponse.json(
      { error: "Cloudinary não configurado no servidor." },
      { status: 503 }
    );
  }

  if (!firebaseApiKey) {
    return NextResponse.json(
      { error: "Firebase API Key ausente no servidor." },
      { status: 503 }
    );
  }

  const authHeader = request.headers.get("authorization") ?? "";
  const idToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!idToken) {
    return NextResponse.json(
      { error: "Autenticação obrigatória para enviar imagens." },
      { status: 401 }
    );
  }

  const uid = await verifyFirebaseIdToken(idToken, firebaseApiKey);
  if (!uid) {
    return NextResponse.json(
      { error: "Sessão expirada ou token inválido." },
      { status: 401 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Corpo da requisição inválido." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Nenhum arquivo de imagem enviado." },
      { status: 400 }
    );
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Formato inválido. Envie JPG, PNG, WebP, GIF ou AVIF." },
      { status: 400 }
    );
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { error: "Imagem muito grande (máximo 8 MB)." },
      { status: 400 }
    );
  }

  const folder = "chronicle-hub";
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const stringToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = createHash("sha1").update(stringToSign).digest("hex");

  const cloudinaryBody = new FormData();
  cloudinaryBody.append("file", file);
  cloudinaryBody.append("api_key", apiKey);
  cloudinaryBody.append("timestamp", timestamp);
  cloudinaryBody.append("folder", folder);
  cloudinaryBody.append("signature", signature);

  const uploadRes = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
    {
      method: "POST",
      body: cloudinaryBody,
    }
  );

  if (!uploadRes.ok) {
    const errText = await uploadRes.text().catch(() => "");
    return NextResponse.json(
      { error: `Erro no Cloudinary (${uploadRes.status}): ${errText.slice(0, 140)}` },
      { status: 502 }
    );
  }

  const result = (await uploadRes.json()) as { secure_url?: string };
  if (!result.secure_url) {
    return NextResponse.json(
      { error: "Cloudinary não retornou a URL da imagem." },
      { status: 502 }
    );
  }

  return NextResponse.json({ url: result.secure_url }, { status: 200 });
}
