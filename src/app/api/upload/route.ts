import { consumeApiQuota } from "@/lib/server/apiQuota";
import sharp from "sharp";
import { createHash } from "crypto";
import { NextResponse } from "next/server";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

const MAX_BYTES = 4 * 1024 * 1024;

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

  if (!(await consumeApiQuota(idToken, uid, "upload"))) return NextResponse.json({error:"Limite de envios atingido. Aguarde um minuto."}, {status:429});
  const bodyLimit = MAX_BYTES + 64 * 1024;
  if (Number(request.headers.get("content-length")) > bodyLimit) return new Response(null, {status:413});
  const reader = request.body?.getReader();
  if (!reader) return new Response(null, {status:400});
  let size = 0;
  const chunks: ArrayBuffer[] = [];
  let formData: FormData;
  try {
    for (;;) {
      const {done, value} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > bodyLimit) {
        await reader.cancel();
        return new Response(null, {status:413});
      }
      chunks.push(new Uint8Array(value).buffer);
    }
    formData = await new Response(new Blob(chunks), {headers: {"content-type": request.headers.get("content-type") ?? ""}}).formData();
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
      { error: "Imagem muito grande (máximo 4 MB)." },
      { status: 400 }
    );
  }

  let image: Blob;
  try {
    const decoder = sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 24_000_000 });
    const metadata = await decoder.metadata();
    if (!metadata.format || !["jpeg", "png", "webp", "gif", "heif"].includes(metadata.format)) throw new Error("Formato");
    const encoded = await decoder.rotate().webp({quality: 86}).toBuffer();
    image = new Blob([new Uint8Array(encoded).buffer], {type:"image/webp"});
  } catch {
    return NextResponse.json({error:"O arquivo precisa ser uma imagem válida."}, {status:400});
  }
  const folder = "chronicle-hub";
  const timestamp = Math.floor(Date.now() / 1000).toString();
  const stringToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = createHash("sha1").update(stringToSign).digest("hex");

  const cloudinaryBody = new FormData();
  cloudinaryBody.append("file", image, "imagem.webp");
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
    console.error("Falha de upload no provedor", uploadRes.status);
    return NextResponse.json(
      { error: "Não foi possível salvar a imagem." },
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
