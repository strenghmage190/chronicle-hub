import type { Etmos } from "@/lib/systems/etmos";

type Change = (sheet: Etmos) => Etmos;
type Commit = (change: Change) => Promise<{ current: Etmos; next: Etmos }>;
type Job = { change: Change; group?: string };
const diff = (a: Etmos, b: Etmos) =>
  (Object.keys(a) as (keyof Etmos)[]).filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]));

// A transaction may reach the listener before its promise resolves. Preserve the
// displayed value of touched fields, never apply a delta again to its own echo.
export function liveChanges(
  commit: Commit,
  render: (sheet: Etmos, pending: boolean) => void,
  fail: (error: unknown) => void,
) {
  let remote: Etmos | undefined, visible: Etmos | undefined;
  let jobs: Job[] = [];
  let sending: Promise<void> | undefined;
  const touched = new Set<keyof Etmos>();
  let generation = 0;
  function preview(job: Job) {
    if (!visible) return false;
    try {
      const next = job.change(visible);
      const fields = diff(visible, next);
      if (!fields.length && !job.group) return false;
      fields.forEach((k) => touched.add(k));
      visible = next;
      return true;
    } catch (e) {
      fail(e);
      return false;
    }
  }
  async function drain() {
    while (jobs.length && remote) {
      const version = generation;
      const first = jobs[0];
      let count = 1;
      while (first.group && jobs[count]?.group === first.group) count++;
      const batch = jobs.slice(0, count);
      try {
        const { current, next } = await commit((d) => batch.reduce((v, j) => j.change(v), d));
        if (version !== generation || !remote) continue;
        const latest = { ...remote };
        for (const k of diff(current, next)) Object.assign(latest, { [k]: next[k] });
        remote = latest;
      } catch (e) {
        if (version !== generation) continue;
        fail(e);
      }
      visible = remote;
      touched.clear();
      jobs = jobs.slice(count).filter(preview);
      if (visible) render(visible, !!jobs.length);
    }
  }
  function flush(): Promise<void> {
    if (!sending && jobs.length)
      sending = drain().finally(() => {
        sending = undefined;
        if (jobs.length) void flush();
      });
    return sending ?? Promise.resolve();
  }
  return {
    receive(data: Etmos) {
      remote = data;
      const next = { ...data };
      if (visible) for (const k of touched) Object.assign(next, { [k]: visible[k] });
      visible = next;
      render(next, !!jobs.length);
    },
    discard() {
      generation++;
      remote = visible = undefined;
      jobs = [];
      touched.clear();
    },
    add(change: Change, group?: string) {
      const job = { change, group };
      if (!preview(job) || !visible) return false;
      jobs.push(job);
      render(visible, true);
      void flush();
      return true;
    },
    flush,
  };
}
