import { describe, expect, it, vi } from "vitest";
import { runOptimisticWrite } from "./optimisticWrite";

describe("runOptimisticWrite", () => {
  it("resolves silently without calling onError when task succeeds", async () => {
    const onError = vi.fn();
    runOptimisticWrite(Promise.resolve("ok"), onError);
    await Promise.resolve();
    expect(onError).not.toHaveBeenCalled();
  });

  it("forwards rejection to onError without throwing unhandled rejection", async () => {
    const onError = vi.fn();
    const error = new Error("permission-denied");
    runOptimisticWrite(Promise.reject(error), onError);
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(onError).toHaveBeenCalledWith(error);
  });
});
