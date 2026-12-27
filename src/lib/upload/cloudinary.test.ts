import { afterEach, expect, it, vi } from "vitest";

vi.mock("@/lib/firebase/config", () => ({
  getFirebaseAuth: () => ({ currentUser: { getIdToken: async () => "token" } }),
  appCheckHeaders: async () => ({ "X-Firebase-AppCheck": "app" }),
}));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});
it("informa progresso, envia credenciais e interrompe requisição sem publicar resposta atrasada", async () => {
  vi.stubEnv("NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME", "test");
  const { uploadImageToCloudinary } = await import("./cloudinary");
  const controller = new AbortController(),
    progress = vi.fn(),
    header = vi.fn(),
    abort = vi.fn();
  vi.stubGlobal(
    "fetch",
    vi.fn().mockRejectedValue(new Error("Não usar fetch para progresso")),
  );
  vi.stubGlobal(
    "XMLHttpRequest",
    class {
      upload = { onprogress: (_: unknown) => {} };
      open = vi.fn();
      setRequestHeader = header;
      send() {
        this.upload.onprogress({
          lengthComputable: true,
          loaded: 20,
          total: 40,
        });
        controller.abort();
      }
      onabort = () => {};
      abort() {
        abort();
        this.onabort();
      }
    },
  );
  await expect(
    uploadImageToCloudinary(new File(["a"], "a.png", { type: "image/png" }), {
      signal: controller.signal,
      progress,
    }),
  ).rejects.toMatchObject({ name: "AbortError" });
  expect(header).toHaveBeenCalledWith("Authorization", "Bearer token");
  expect(header).toHaveBeenCalledWith("X-Firebase-AppCheck", "app");
  expect(progress).toHaveBeenCalledWith(50);
  expect(abort).toHaveBeenCalledOnce();
});
