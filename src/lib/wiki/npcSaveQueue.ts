import type { NpcEnemyStatblock as Block } from "../v5/types";

export type NpcSave = {
  preview: (current: Block | null) => Block | null;
  write: () => Promise<void>;
  onError: (error: unknown) => void;
};

// A queue outlives the panel so switching initiative participants does not
// cancel a write. Its key includes the account, campaign and NPC.
export class NpcSaveQueue {
  readonly empty: readonly NpcSave[] = [];
  private queues = new Map<string, readonly NpcSave[]>();
  private listeners = new Set<() => void>();

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };

  pending(key: string) {
    return this.queues.get(key) ?? this.empty;
  }

  settled(key: string) {
    return new Promise<void>(resolve => {
      if (!this.pending(key).length) return resolve();
      const stop = this.subscribe(() => {
        if (this.pending(key).length) return;
        stop();
        resolve();
      });
    });
  }

  private publish(key: string, jobs: readonly NpcSave[]) {
    if (jobs.length) this.queues.set(key, jobs);
    else this.queues.delete(key);
    for (const listener of this.listeners) listener();
  }

  enqueue(key: string, job: NpcSave) {
    const queue = this.pending(key);
    this.publish(key, [...queue, job]);
    if (!queue.length) void this.drain(key);
  }

  private async drain(key: string) {
    while (this.queues.has(key)) {
      const job = this.pending(key)[0];
      try {
        await job.write();
      } catch (error) {
        job.onError(error);
      }
      this.publish(key, this.pending(key).slice(1));
    }
  }
}
