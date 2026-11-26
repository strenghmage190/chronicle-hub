const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "";
const UPLOAD_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET ?? "";

export const isCloudinaryConfigured = Boolean(CLOUD_NAME && UPLOAD_PRESET);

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
      "Cloudinary não configurado. Preencha NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME e NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET no .env.local ou cole a URL da imagem."
    );
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error("Formato inválido. Envie uma imagem JPG, PNG, WebP, GIF ou AVIF.");
  }

  if (file.size > MAX_BYTES) {
    throw new Error("Imagem muito grande (máximo 8 MB).");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(CLOUD_NAME)}/image/upload`,
    {
      method: "POST",
      body: formData,
    }
  );

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    throw new Error(`Falha no upload para o Cloudinary (${response.status}): ${text.slice(0, 120)}`);
  }

  const data = (await response.json()) as { secure_url?: string };
  if (!data.secure_url) {
    throw new Error("Resposta inválida do Cloudinary (secure_url ausente).");
  }

  return data.secure_url;
}
