import { expect, it } from "vitest";
import { providerJson } from "./providerJson";

it("conta bytes e preserva UTF-8 entre blocos", async () => {
  const bytes = new TextEncoder().encode('"á"');
  const stream = new ReadableStream({
    start(controller) {
      controller.enqueue(bytes.slice(0, 2));
      controller.enqueue(bytes.slice(2));
      controller.close();
    },
  });
  expect(await providerJson(new Response(stream), 4)).toBe("á");
});
it("limita respostas com ou sem tamanho declarado", async () => {
  await expect(providerJson(new Response('"á"'), 3)).rejects.toThrow();
  await expect(providerJson(new Response("0", { headers: { "Content-Length": "12" } }), 10)).rejects.toThrow();
});
it("recusa erros de provedor e JSON incompleto", async () => {
  await expect(providerJson(new Response("{}", { status: 503 }), 10)).rejects.toThrow();
  await expect(providerJson(new Response("{"), 10)).rejects.toThrow();
});
