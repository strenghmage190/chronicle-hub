/**
 * Dispatches a Firestore write in the background without blocking UI state
 * transitions, forwarding any server rejection to `onError`.
 */
export function runOptimisticWrite(
  task: Promise<unknown>,
  onError?: (err: unknown) => void
): void {
  void task.catch((err) => {
    onError?.(err);
  });
}

/**
 * Registers `visibilitychange` (hidden) and `pagehide` listeners to flush
 * pending debounced writes before a browser tab is backgrounded or unloaded.
 */
export function attachTabHideFlush(flush: () => void): () => void {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return () => {};
  }

  const onVisibilityChange = () => {
    if (document.visibilityState === "hidden") {
      flush();
    }
  };

  const onPageHide = () => {
    flush();
  };

  document.addEventListener("visibilitychange", onVisibilityChange);
  window.addEventListener("pagehide", onPageHide);

  return () => {
    document.removeEventListener("visibilitychange", onVisibilityChange);
    window.removeEventListener("pagehide", onPageHide);
  };
}
