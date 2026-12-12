import { normalizeEtmos, packEtmos, type Etmos } from "@/lib/systems/etmos";
import type { CharacterData } from "@/lib/v5/types";

export type ClassEdit = (d: Etmos) => Etmos;
type Job = {
  ids: string[];
  group?: "effort";
  edit: ClassEdit;
  resolve: (result: Map<string, Etmos>) => void;
  reject: (e: unknown) => void;
};
type Commit = (ids: string[], edit: ClassEdit) => Promise<Map<string, Etmos>>;

// A turma compartilha as duas telas do Escudo. Sobreponha apenas os campos
// pendentes para não repetir o ganho quando o listener antecipar a confirmação.
export function classQueue(commit: Commit, paint: (visible: Map<string, Partial<Etmos>>) => void) {
  const remote = new Map<string, Etmos>();
  let pending: Job[] = [];
  let preview = new Map<string, Partial<Etmos>>();
  function apply(job: Job) {
    const copy = new Map(preview);
    for (const id of job.ids) {
      const raw = remote.get(id);
      if (!raw) throw Error("Orador indisponível.");
      const changes = { ...copy.get(id) };
      const before = { ...raw, ...changes };
      const after = job.edit(before);
      for (const k of Object.keys(after) as (keyof Etmos)[]) {
        if (after[k] !== before[k]) Object.assign(changes, { [k]: after[k] });
      }
      copy.set(id, changes);
    }
    preview = copy;
  }
  async function drain() {
    while (pending.length) {
      const job = pending[0];
      // Agrupe apenas ajustes contíguos dos mesmos alunos. A ordem preserva o piso zero.
      let count = 1;
      while (
        job.group &&
        pending[count]?.group === job.group &&
        pending[count].ids.length === job.ids.length &&
        job.ids.every((id, i) => pending[count].ids[i] === id)
      )
        count++;
      const batch = pending.slice(0, count);
      try {
        const saved = await commit(job.ids, (d) => batch.reduce((data, item) => item.edit(data), d));
        for (const [id, d] of saved) remote.set(id, d);
        batch.forEach((item) => item.resolve(saved));
      } catch (e) {
        batch.forEach((item) => item.reject(e));
      }
      preview = new Map();
      pending = pending.slice(count).filter((item) => {
        try {
          apply(item);
          return true;
        } catch (e) {
          item.reject(e);
          return false;
        }
      });
      paint(preview);
    }
  }
  return {
    observe(chars: CharacterData[]) {
      remote.clear();
      for (const c of chars) if (c.system === "etmos") remote.set(c.id, normalizeEtmos(c.systemData));
    },
    add(ids: string[], edit: ClassEdit, group?: "effort") {
      return new Promise<Map<string, Etmos>>((resolve, reject) => {
        const job = { ids: [...new Set(ids)], edit, group, resolve, reject };
        apply(job);
        pending.push(job);
        paint(preview);
        if (pending.length === 1) void drain();
      });
    },
  };
}
export function classView(c: CharacterData, patch?: Partial<Etmos>): CharacterData {
  if (!patch) return c;
  return { ...c, systemData: packEtmos({ ...c.systemData, ...patch }) };
}
