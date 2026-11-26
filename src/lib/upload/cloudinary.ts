import { getFirebaseAuth } from "@/lib/firebase/config";

const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "";

export const isCloudinaryConfigured = Boolean(CLOUD_NAME);

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

const MAX_BYTES = 8 * 1024 * 1024; // 8 MB

export async function uploadImageToCloudinary(file: File): Promise<string> {
  if (!isCloudinaryConfigured) {
    throw new Error(
      "Cloudinary não configurado. Verifique as variáveis do Cloudinary no .env.local ou cole uma URL."
    );
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error("Formato inválido. Envie uma imagem JPG, PNG, WebP, GIF ou AVIF.");
  }

  if (file.size > MAX_BYTES) {
    throw new Error("Imagem muito grande (máximo 8 MB).");
  }

  const auth = getFirebaseAuth();
  const user = auth?.currentUser;
  if (!user) {
    throw new Error("Faça login para enviar imagens.");
  }

  const idToken = await user.getIdToken();
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch("/api/upload", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
    body: formData,
  });

  const data = (await response.json().catch(() => ({}))) as {
    url?: string;
    error?: string;
  };

  if (!response.ok || !data.url) {
    throw new Error(data.error ?? `Falha no upload (${response.status}).`);
  }

  return data.url;
}
