import { appCheckHeaders, getFirebaseAuth } from "@/lib/firebase/config";

const CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME ?? "";

export const isCloudinaryConfigured = Boolean(CLOUD_NAME);

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

const MAX_BYTES = 4 * 1024 * 1024;

export async function uploadImageToCloudinary(
  file: File,
  options?: { signal: AbortSignal; progress: (percent: number) => void },
): Promise<string> {
  if (!isCloudinaryConfigured) {
    throw new Error(
      "Cloudinary não configurado. Verifique as variáveis do Cloudinary no .env.local ou cole uma URL.",
    );
  }

  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error(
      "Formato inválido. Envie uma imagem JPG, PNG, WebP, GIF ou AVIF.",
    );
  }

  if (file.size > MAX_BYTES) {
    throw new Error("Imagem muito grande (máximo 4 MB).");
  }

  const auth = getFirebaseAuth();
  const user = auth?.currentUser;
  if (!user) {
    throw new Error("Faça login para enviar imagens.");
  }

  const idToken = await user.getIdToken();
  const formData = new FormData();
  formData.append("file", file);

  const headers = {
    ...(await appCheckHeaders()),
    Authorization: `Bearer ${idToken}`,
  };
  if (options) {
    const { signal, progress } = options;
    signal.throwIfAborted();
    return new Promise<string>((resolve, reject) => {
      const request = new XMLHttpRequest();
      request.open("POST", "/api/upload");
      for (const [key, value] of Object.entries(headers))
        request.setRequestHeader(key, value);
      request.responseType = "json";
      request.timeout = 120000;
      request.upload.onprogress = (e) => {
        if (e.lengthComputable && e.total)
          progress(Math.min(99, Math.floor((e.loaded * 100) / e.total)));
      };
      const abort = () => request.abort();
      request.onloadend = () => signal.removeEventListener("abort", abort);
      request.onabort = () => reject(signal.reason);
      request.ontimeout = request.onerror = () =>
        reject(new Error("Não foi possível concluir o envio."));
      request.onload = () => {
        const url = request.response?.url;
        if (
          request.status >= 200 &&
          request.status < 300 &&
          typeof url === "string"
        )
          resolve(url);
        else reject(new Error("Falha no envio da imagem."));
      };
      signal.addEventListener("abort", abort, { once: true });
      request.send(formData);
    });
  }
  const response = await fetch("/api/upload", {
    method: "POST",
    headers,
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
