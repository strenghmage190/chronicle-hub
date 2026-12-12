import { useCallback, useState } from "react";
import { pendingKey, readPending, type AssimilationTray } from "@/lib/dice/pendingAssimilation";

export function usePendingAssimilation(
  enabled: boolean, campaign: string, uid: string, sheet: string | undefined, gm: boolean,
) {
  const key = enabled ? pendingKey(campaign, uid, sheet, gm) : null;
  const [initial] = useState(() => {
    if (!key) return null;
    try { return readPending(sessionStorage.getItem(key), sheet, gm); }
    catch { return null; }
  });
  const [unavailable, setUnavailable] = useState(false);

  const save = useCallback((roll: AssimilationTray | null, kept: number[]) => {
    if (!key) return;
    try {
      if (roll && !roll.confirmed) sessionStorage.setItem(key, JSON.stringify({ roll, kept }));
      else sessionStorage.removeItem(key);
      setUnavailable(false);
    } catch { setUnavailable(true); }
  }, [key]);
  return { initial, unavailable, save };
}
