import type { CampaignInitiativeState as Scene } from "@/lib/v5/types";

// The two panels edit one versioned document. Never rebase a whole scene
// onto someone else's revision, even if our previous write succeeded.
export function initiativeQueue(
  write: (next: Scene, base: Scene) => Promise<void>,
  refresh: () => Promise<Scene>,
  matches: (a: Scene, b: Scene) => boolean,
  fail: (e: unknown) => void,
) {
  let remote: Scene | undefined;
  let view: { scene?: Scene; saving: boolean } = { saving: false };
  const listeners = new Set<() => void>();
  function show(scene: Scene | undefined, saving: boolean) {
    view = { scene, saving };
    listeners.forEach((fn) => fn());
  }
  function receive(scene: Scene) {
    remote = scene;
    if (!view.saving) show(scene, false);
  }
  async function drain(base: Scene) {
    try {
      while (view.scene) {
        const target = view.scene;
        await write(target, base);
        // Acknowledged snapshots normally arrive before the write promise.
        if (!remote?.updatedAt || remote.updatedAt === base.updatedAt || !matches(remote, target)) {
          const beforeRead = remote;
          const confirmed = await refresh();
          if (beforeRead === remote) remote = confirmed;
        }
        if (view.scene === target) break;
        if (!remote || !matches(remote, target))
          throw Error("A cena mudou em outra tela. Confira a ordem antes de continuar.");
        base = remote;
      }
      show(remote, false);
    } catch (error) {
      show(remote, false);
      fail(error);
    }
  }
  return {
    receive,
    subscribe(fn: () => void) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    snapshot: () => view,
    save(next: Scene) {
      if (!remote) return;
      if (next.entries.length > 60) {
        fail(Error("A cena comporta até 60 participantes."));
        return;
      }
      const sending = view.saving;
      show(next, true);
      if (!sending) void drain(remote);
    },
  };
}
