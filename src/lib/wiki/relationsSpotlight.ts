export type RelationEdgeTone = "alliance" | "conflict" | "mystery";

const MYSTERY_RE =
  /mist[eé]rio|segredo|suspeit|paranormal|ocult|ritual|desconhecid|enigma/i;
const CONFLICT_RE =
  /rival|inimig|conflito|sangue|d[ií]vida|hostil|traid|embosc|guerra|[oó]dio|ataque/i;

/**
 * Classifica o fio visual da conexão entre membros (aliança, conflito ou mistério).
 */
export function classifyRelationEdgeTone(input: {
  edgeKind: string;
  label?: string;
  isSecret?: boolean;
}): RelationEdgeTone {
  if (input.isSecret || input.edgeKind === "secret") return "mystery";
  const label = input.label ?? "";
  if (MYSTERY_RE.test(label)) return "mystery";
  if (input.edgeKind === "divorced" || CONFLICT_RE.test(label)) return "conflict";
  return "alliance";
}

/**
 * Calcula o conjunto de nós e arestas diretamente ligados ao nó em foco (Holofote de Teia).
 */
export function getWebSpotlight(
  focusId: string | null,
  edges: ReadonlyArray<{ id: string; sourceId: string; targetId: string }>
): { nodeIds: Set<string>; edgeIds: Set<string> } | null {
  if (!focusId) return null;
  const nodeIds = new Set<string>([focusId]);
  const edgeIds = new Set<string>();

  for (const edge of edges) {
    if (edge.sourceId === focusId || edge.targetId === focusId) {
      edgeIds.add(edge.id);
      nodeIds.add(edge.sourceId);
      nodeIds.add(edge.targetId);
    }
  }

  return { nodeIds, edgeIds };
}

/**
 * Calcula o ponto médio aproximado entre o início e o fim de um path SVG para posicionar etiquetas.
 */
export function computePathMidpoint(
  pathD: string
): { x: number; y: number } | null {
  const nums = pathD.match(/-?\d+(?:\.\d+)?/g);
  if (!nums || nums.length < 4) return null;
  const x1 = Number(nums[0]);
  const y1 = Number(nums[1]);
  const x2 = Number(nums[nums.length - 2]);
  const y2 = Number(nums[nums.length - 1]);
  if (![x1, y1, x2, y2].every(Number.isFinite)) return null;
  return {
    x: Number(((x1 + x2) / 2).toFixed(1)),
    y: Number(((y1 + y2) / 2).toFixed(1)),
  };
}

/**
 * Gera curva Bézier suave entre dois nós no modo Teia Livre.
 */
export function buildFreeWebPath(
  ax: number,
  ay: number,
  bx: number,
  by: number
): string {
  const dx = bx - ax;
  const dy = by - ay;
  const cx1 = ax + dx * 0.32;
  const cy1 = ay + dy * 0.08;
  const cx2 = ax + dx * 0.68;
  const cy2 = ay + dy * 0.92;
  return `M ${ax.toFixed(1)} ${ay.toFixed(1)} C ${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${cx2.toFixed(1)} ${cy2.toFixed(1)}, ${bx.toFixed(1)} ${by.toFixed(1)}`;
}
