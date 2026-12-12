import { afterEach, beforeEach, expect, it, vi } from "vitest";
import sharp from "sharp";
import { checkApiAccess } from "./apiAccess";
import { GET } from "@/app/api/geocode/route";
import { POST } from "@/app/api/upload/route";

vi.mock("./apiAccess", () => ({ checkApiAccess: vi.fn() }));
const provider = vi.fn();
beforeEach(() => {
  vi.stubGlobal("fetch", provider);
  vi.stubEnv("NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME", "local");
  vi.stubEnv("CLOUDINARY_API_SECRET", "local");
  vi.stubEnv("CLOUDINARY_API_KEY", "local");
  vi.mocked(checkApiAccess).mockResolvedValue(null);
});
afterEach(() => { vi.unstubAllGlobals(); vi.unstubAllEnvs(); vi.resetAllMocks(); });

async function upload() {
  const pixels = await sharp({ create: { width: 2, height: 2, channels: 3, background: "black" } }).png().toBuffer();
  const form = new FormData();
  form.append("file", new Blob([new Uint8Array(pixels)], { type: "image/png" }), "teste.png");
  return POST(new Request("https://example.test/api/upload", { method: "POST", body: form }));
}

it("encerra as duas rotas antes de chamar provedores se o acesso for negado", async () => {
  vi.mocked(checkApiAccess).mockResolvedValue(new Response(null, { status: 403 }));
  expect((await GET(new Request("https://example.test/?q=local"))).status).toBe(403);
  expect((await upload()).status).toBe(403);
  expect(provider).not.toHaveBeenCalled();
});
it("aceita uma imagem da conta configurada e trata respostas inesperadas", async () => {
  const url = "https://res.cloudinary.com/local/image/upload/v1/teste.webp";
  provider.mockResolvedValueOnce(Response.json({ secure_url: url, public_id: "teste" }))
    .mockResolvedValueOnce(Response.json({ secure_url: "https://example.test/teste.webp", public_id: "teste" }))
    .mockRejectedValueOnce(new Error("interno"));
  expect(await (await upload()).json()).toEqual({ url, publicId: "teste" });
  expect(provider.mock.calls[0][1].redirect).toBe("error");
  expect((await upload()).status).toBe(502);
  expect((await upload()).status).toBe(502);
});
it("limita a busca e mantém a resposta vazia se o provedor falhar", async () => {
  const req = new Request("https://example.test/?q=local");
  provider.mockResolvedValueOnce(Response.json(Array(8).fill({ lat: "10", lon: "20" })))
    .mockRejectedValueOnce(new Error("interno"));
  expect((await (await GET(req)).json()).results).toHaveLength(6);
  expect(provider.mock.calls[0][1].redirect).toBe("error");
  expect(await (await GET(req)).json()).toEqual({ results: [] });
});
