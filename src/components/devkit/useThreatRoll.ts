import { useState } from "react";

export type ThreatRoll = {
  element?: string; formula: string; rolls: number[]; faces: number[]; total: number;
  verdict: string; difficulty?: number; keptIndex?: number | null; damage?: number | null;
};
export type RecordAction = (actor: string, target: string, name: string, secret: boolean, roll: ThreatRoll) => Promise<void>;
export type Publish = (roll: ThreatRoll) => Promise<void>;

export function useThreatRoll(publish?: Publish) {
  const [pending, wait] = useState(false);
  const [failed, fail] = useState<ThreatRoll>();
  async function record(roll: ThreatRoll) {
    if (!publish) return;
    wait(true);
    fail(undefined);
    try { await publish(roll); }
    catch { fail(roll); }
    finally { wait(false); }
  }
  return { pending, failed, record };
}
