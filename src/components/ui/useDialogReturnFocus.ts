"use client";

import { useEffect, useRef } from "react";

export function useDialogReturnFocus(open: boolean) {
  const trigger = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (!open) return;
    if (!trigger.current && document.activeElement instanceof HTMLElement) {
      trigger.current = document.activeElement;
    }
    return () => {
      const opener = trigger.current;
      queueMicrotask(() => {
        if (document.activeElement === document.body && opener?.isConnected) {
          opener.focus({ preventScroll: true });
        }
      });
    };
  }, [open]);
  return trigger;
}
