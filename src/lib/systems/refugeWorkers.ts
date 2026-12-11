export const REFUGE_ROLES = {
  idle: "Sem função",
  keeper: "Aguadeiro",
  hunter: "Caçador",
  farmer: "Agricultor",
  gatherer: "Coletor",
  builder: "Construtor",
  artisan: "Artesão",
  medic: "Médico",
  guard: "Vigia",
} as const;

export const REFUGE_HEALTH = {
  healthy: "Saudável",
  tired: "Cansado",
  injured: "Ferido",
  sick: "Doente",
} as const;

export type RefugeRole = keyof typeof REFUGE_ROLES;
export type RefugeHealth = keyof typeof REFUGE_HEALTH;
export type RefugeWorker = {
  id: string;
  npcId: string | null;
  name: string;
  role: RefugeRole;
  buildingId: string | null;
  sourceHexKey: string | null;
  status: RefugeHealth;
  expeditionId: string | null;
  skillBonus: number;
};

export const REFUGE_WORKER_LIMIT = 40;

export function normalizeRefugeWorkers(raw: unknown): RefugeWorker[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  return raw.slice(0, REFUGE_WORKER_LIMIT).flatMap((candidate) => {
    if (!candidate || typeof candidate !== "object") return [];
    const id = cleanId(candidate.id);
    if (!id || seen.has(id) || typeof candidate.name !== "string" || !candidate.name.trim()) return [];
    seen.add(id);
    return [{
      id,
      npcId: cleanId(candidate.npcId),
      name: candidate.name.trim().slice(0, 100),
      role: Object.hasOwn(REFUGE_ROLES, candidate.role) ? candidate.role as RefugeRole : "idle",
      buildingId: cleanId(candidate.buildingId),
      sourceHexKey: typeof candidate.sourceHexKey === "string" && /^-?\d{1,2}_-?\d{1,2}$/.test(candidate.sourceHexKey)
        ? candidate.sourceHexKey : null,
      status: Object.hasOwn(REFUGE_HEALTH, candidate.status) ? candidate.status as RefugeHealth : "healthy",
      expeditionId: cleanId(candidate.expeditionId),
      skillBonus: Number.isInteger(candidate.skillBonus) ? Math.max(0, Math.min(1, candidate.skillBonus)) : 0,
    }];
  });
}

function cleanId(value: unknown) {
  return typeof value === "string" && /^[a-zA-Z0-9_-]{1,128}$/.test(value) ? value : null;
}

export function expeditionWorkerId(workerId: string) {
  return `worker:${workerId}`;
}

export function refugeExpeditionParty(workers: RefugeWorker[] = []) {
  return workers.filter((worker) => !worker.expeditionId).map((worker) => ({
    id: expeditionWorkerId(worker.id),
    name: `${worker.name} (Refúgio)`,
  }));
}
