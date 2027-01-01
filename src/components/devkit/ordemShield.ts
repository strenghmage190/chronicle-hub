export function initialPressure(critical: boolean) {
  return { membrane: critical ? 4 : 0, current: critical ? 4 : 1, limit: 4 };
}
export type Pressure = ReturnType<typeof initialPressure>;

export function changePressure(state: Pressure, patch: Partial<Pressure>): Pressure {
  const limit = Math.min(8, Math.max(2, patch.limit ?? state.limit));
  return {
    limit,
    current: Math.min(limit, Math.max(0, patch.current ?? state.current)),
    membrane: Math.min(4, Math.max(0, patch.membrane ?? state.membrane)),
  };
}

export type MasterNote = { id: string; title: string; text: string; pinned: boolean };
export type Notes = { scratch: string; pages: MasterNote[] };

export function saveNote(notes: Notes, draft: MasterNote): Notes {
  if (!draft.text.trim()) return notes;
  const page = { ...draft, title: draft.title.trim(), text: draft.text.trim() };
  const editing = notes.pages.some(p => p.id === draft.id);
  const pages = editing ? notes.pages.map(p => p.id === page.id ? page : p) : [page, ...notes.pages];
  return { scratch: editing ? notes.scratch : "", pages };
}

export function readPressure(data?: Record<string, unknown>) {
  const fallback = initialPressure(false);
  return changePressure(fallback, {
    membrane: Number(data?.value ?? fallback.membrane),
    current: Number(data?.current ?? fallback.current),
    limit: Number(data?.limit ?? fallback.limit),
  });
}

// Sobrevivendo ao Horror, pp. 90–93. O mestre resolve os efeitos no fim da rodada.
export function stealthResults(values: number[], group: boolean) {
  const alert = group && values.reduce((sum,n)=>sum+n,0)>=5;
  return values.map(n=>n>=3 || (alert && n>0) ? "Visto" : "Oculto");
}
export function chaseResult(successes: number, failures: number, goal=3, limit=3) {
  return successes>=goal ? "Sucesso" : failures>=limit ? "Falha" : "Em curso";
}
