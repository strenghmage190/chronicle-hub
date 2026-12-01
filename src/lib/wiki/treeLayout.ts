import type {
  FamilyTreeMember,
  FamilyTreeMode,
  FamilyTreeRecord,
  FamilyTreeSecretRecord,
  FamilyTreeUnion,
} from "@/lib/v5/types";

export const TREE_METRICS = {
  CARD_W: 204,
  CARD_H: 108,
  GAP_X: 34,
  PARTNER_GAP: 36,
  SUBTREE_GAP: 64,
  ROW_STEP: 196, // CARD_H (108) + espaço vertical (88) para conectores limpos
  PADDING: 48,
} as const;

export const CARD_WIDTH = TREE_METRICS.CARD_W;
export const CARD_HEIGHT = TREE_METRICS.CARD_H;

export interface LayoutNode {
  memberId: string;
  member: FamilyTreeMember;
  x: number;
  y: number;
  width: number;
  height: number;
  row: number;
  isSecret: boolean;
  isCollapsed: boolean;
  hiddenDescendantCount: number;
  hiddenDescendantsCount: number;
  hasChildren: boolean;
  inferredGeneration: number | null;
}

export interface LayoutUnionNode {
  unionId: string;
  union: FamilyTreeUnion;
  x: number;
  y: number;
  isSecret: boolean;
}

export interface LayoutEdge {
  id: string;
  kind: "parent-child" | "partner" | "cross-partner";
  path: string;
  fromId: string;
  toId: string;
  dashed: boolean;
  isSecret: boolean;
  label?: string;
}

export interface LayoutGenerationBand {
  generation: number;
  label: string;
  y: number;
  height: number;
}

export interface TreeLayoutInput {
  mode: FamilyTreeMode;
  members: FamilyTreeMember[];
  unions: FamilyTreeUnion[];
  secretMemberIds?: ReadonlySet<string>;
  secretUnionIds?: ReadonlySet<string>;
  collapsedMemberIds?: ReadonlySet<string>;
}

export interface TreeLayoutResult {
  width: number;
  height: number;
  nodes: LayoutNode[];
  unions: LayoutUnionNode[];
  edges: LayoutEdge[];
  generationBands: LayoutGenerationBand[];
}

/** Impede loops ao reatribuir parentMemberId (ex: colocar um filho como Senhor do próprio avô). */
export function wouldCreateMemberCycle(
  members: FamilyTreeMember[],
  memberId: string,
  candidateParentId: string | null
): boolean {
  if (!candidateParentId) return false;
  if (candidateParentId === memberId) return true;

  const byId = new Map(members.map((m) => [m.id, m]));
  const visited = new Set<string>([memberId]);
  let cursor: string | null = candidateParentId;

  while (cursor) {
    if (visited.has(cursor)) return true;
    visited.add(cursor);
    cursor = byId.get(cursor)?.parentMemberId ?? null;
  }
  return false;
}

/**
 * Remove um membro de forma segura: limpa referências em uniões, promove filhos
 * diretos para raiz (para nunca perder descendentes) e remove uniões vazias.
 */
export function deleteMemberAndCleanTree(
  members: FamilyTreeMember[],
  unions: FamilyTreeUnion[],
  memberId: string
): { members: FamilyTreeMember[]; unions: FamilyTreeUnion[] } {
  const removedUnionIds = new Set<string>();
  const nextUnions: FamilyTreeUnion[] = [];

  for (const u of unions) {
    const remainingPartners = u.partnerIds.filter((pid) => pid !== memberId);
    if (remainingPartners.length === 0) {
      removedUnionIds.add(u.id);
    } else {
      nextUnions.push({ ...u, partnerIds: remainingPartners });
    }
  }

  const nextMembers = members
    .filter((m) => m.id !== memberId)
    .map((m) => ({
      ...m,
      parentMemberId: m.parentMemberId === memberId ? null : m.parentMemberId,
      parentUnionId:
        m.parentUnionId && removedUnionIds.has(m.parentUnionId)
          ? null
          : m.parentUnionId,
    }));

  return { members: nextMembers, unions: nextUnions };
}

/**
 * Retorna todos os membros ligados à ancestralidade e descendência direta
 * da pessoa selecionada (para destacar o caminho e reduzir opacidade do resto).
 */
export function getHighlightedLineage(
  mode: FamilyTreeMode,
  members: FamilyTreeMember[],
  unions: FamilyTreeUnion[],
  selectedMemberId: string | null
): Set<string> {
  const result = new Set<string>();
  if (!selectedMemberId) return result;

  const byId = new Map(members.map((m) => [m.id, m]));
  if (!byId.has(selectedMemberId)) return result;

  const unionById = new Map(unions.map((u) => [u.id, u]));
  result.add(selectedMemberId);

  if (mode !== "family") {
    // Sobe ancestrais
    let up = byId.get(selectedMemberId)?.parentMemberId ?? null;
    while (up && !result.has(up)) {
      result.add(up);
      up = byId.get(up)?.parentMemberId ?? null;
    }
    // Desce descendentes
    const queue = [selectedMemberId];
    while (queue.length > 0) {
      const curr = queue.shift()!;
      for (const m of members) {
        if (m.parentMemberId === curr && !result.has(m.id)) {
          result.add(m.id);
          queue.push(m.id);
        }
      }
    }
    return result;
  }

  // Modo family: sobe pelos parentUnionId -> parceiros
  const upQueue = [selectedMemberId];
  while (upQueue.length > 0) {
    const curr = upQueue.shift()!;
    const unionId = byId.get(curr)?.parentUnionId;
    if (!unionId) continue;
    const union = unionById.get(unionId);
    if (!union) continue;
    for (const pid of union.partnerIds) {
      if (!result.has(pid)) {
        result.add(pid);
        upQueue.push(pid);
      }
    }
  }

  // Desce pelas uniões do membro -> parceiros diretos e filhos recursivos
  const downQueue = [selectedMemberId];
  const visitedDown = new Set<string>([selectedMemberId]);
  while (downQueue.length > 0) {
    const curr = downQueue.shift()!;
    for (const u of unions) {
      if (!u.partnerIds.includes(curr)) continue;
      for (const pid of u.partnerIds) result.add(pid);
      for (const child of members) {
        if (child.parentUnionId === u.id && !visitedDown.has(child.id)) {
          visitedDown.add(child.id);
          result.add(child.id);
          downQueue.push(child.id);
        }
      }
    }
  }

  return result;
}

function orthogonalPath(x1: number, y1: number, x2: number, y2: number, railY: number): string {
  const rx1 = Math.round(x1);
  const ry1 = Math.round(y1);
  const rx2 = Math.round(x2);
  const ry2 = Math.round(y2);
  const rm = Math.round(railY);
  if (Math.abs(rx1 - rx2) <= 1) {
    return `M ${rx1} ${ry1} V ${ry2}`;
  }
  return `M ${rx1} ${ry1} V ${rm} H ${rx2} V ${ry2}`;
}

function countAllDirectDescendants(
  rootId: string,
  childrenMap: Map<string, string[]>,
  seen = new Set<string>()
): number {
  const kids = childrenMap.get(rootId) ?? [];
  let total = 0;
  for (const k of kids) {
    if (seen.has(k)) continue;
    seen.add(k);
    total += 1 + countAllDirectDescendants(k, childrenMap, seen);
  }
  return total;
}

// ============================================================================
// 1. Layout 1 -> N (Linhagem de Sangue / Hierarquia)
// ============================================================================

function layoutNaryTree(input: TreeLayoutInput): TreeLayoutResult {
  const { CARD_W, CARD_H, GAP_X, SUBTREE_GAP, ROW_STEP, PADDING } = TREE_METRICS;
  const { mode, members } = input;
  const secretMembers = input.secretMemberIds ?? new Set<string>();
  const collapsed = input.collapsedMemberIds ?? new Set<string>();

  if (members.length === 0) {
    return { width: 480, height: 320, nodes: [], unions: [], edges: [], generationBands: [] };
  }

  const byId = new Map(members.map((m) => [m.id, m]));
  const childrenMap = new Map<string, string[]>();
  const roots: string[] = [];

  for (const m of members) {
    if (m.parentMemberId && byId.has(m.parentMemberId) && !wouldCreateMemberCycle(members, m.id, m.parentMemberId)) {
      const list = childrenMap.get(m.parentMemberId) ?? [];
      list.push(m.id);
      childrenMap.set(m.parentMemberId, list);
    } else {
      roots.push(m.id);
    }
  }

  // Fallback se existir componente puramente cíclico
  if (roots.length === 0) roots.push(members[0].id);

  // Calcula profundidade/linha (em bloodline, alinha por geração quando disponível)
  const validGens =
    mode === "bloodline"
      ? members.map((m) => m.generation).filter((g): g is number => typeof g === "number")
      : [];
  const minGen = validGens.length > 0 ? Math.min(...validGens) : null;

  const rowOf = new Map<string, number>();
  const assignRows = (id: string, minRow: number, visited: Set<string>) => {
    if (visited.has(id)) return;
    visited.add(id);
    const member = byId.get(id)!;
    let row = minRow;
    if (mode === "bloodline" && minGen !== null && typeof member.generation === "number") {
      row = Math.max(minRow, member.generation - minGen);
    }
    rowOf.set(id, row);
    if (collapsed.has(id)) return;
    for (const childId of childrenMap.get(id) ?? []) {
      assignRows(childId, row + 1, visited);
    }
  };

  const rowVisited = new Set<string>();
  for (const r of roots) assignRows(r, 0, rowVisited);

  // Calcula largura da subárvore de baixo para cima
  const subtreeWidth = new Map<string, number>();
  const measureVisited = new Set<string>();
  const measure = (id: string): number => {
    if (measureVisited.has(id)) return CARD_W;
    measureVisited.add(id);
    if (collapsed.has(id)) {
      subtreeWidth.set(id, CARD_W);
      return CARD_W;
    }
    const kids = (childrenMap.get(id) ?? []).filter((k) => !measureVisited.has(k));
    if (kids.length === 0) {
      subtreeWidth.set(id, CARD_W);
      return CARD_W;
    }
    const totalKidsW = kids.reduce((acc, k) => acc + measure(k), 0) + (kids.length - 1) * GAP_X;
    const w = Math.max(CARD_W, totalKidsW);
    subtreeWidth.set(id, w);
    return w;
  };
  for (const r of roots) measure(r);

  // Posiciona nós e cria arestas
  const nodes: LayoutNode[] = [];
  const nodeMap = new Map<string, LayoutNode>();
  const edges: LayoutEdge[] = [];
  const placed = new Set<string>();

  const place = (id: string, leftX: number) => {
    if (placed.has(id)) return;
    placed.add(id);
    const member = byId.get(id)!;
    const width = subtreeWidth.get(id) ?? CARD_W;
    const row = rowOf.get(id) ?? 0;
    const x = leftX + (width - CARD_W) / 2;
    const y = PADDING + row * ROW_STEP;
    const isCollapsed = collapsed.has(id);
    const hiddenDescendantCount = isCollapsed
      ? countAllDirectDescendants(id, childrenMap, new Set([id]))
      : 0;
    const hasChildren = (childrenMap.get(id)?.length ?? 0) > 0;
    const inferredGeneration =
      member.generation ?? (minGen !== null ? minGen + row : null);

    const layoutNode: LayoutNode = {
      memberId: id,
      member,
      x,
      y,
      width: CARD_W,
      height: CARD_H,
      row,
      isSecret: secretMembers.has(id),
      isCollapsed,
      hiddenDescendantCount,
      hiddenDescendantsCount: hiddenDescendantCount,
      hasChildren,
      inferredGeneration,
    };
    nodes.push(layoutNode);
    nodeMap.set(id, layoutNode);

    if (isCollapsed) return;

    const kids = (childrenMap.get(id) ?? []).filter((k) => !placed.has(k));
    if (kids.length === 0) return;

    const totalKidsW =
      kids.reduce((acc, k) => acc + (subtreeWidth.get(k) ?? CARD_W), 0) +
      (kids.length - 1) * GAP_X;
    let cursorX = leftX + (width - totalKidsW) / 2;

    for (const childId of kids) {
      const cw = subtreeWidth.get(childId) ?? CARD_W;
      place(childId, cursorX);
      const childNode = nodeMap.get(childId);
      if (childNode) {
        const x1 = layoutNode.x + CARD_W / 2;
        const y1 = layoutNode.y + CARD_H;
        const x2 = childNode.x + CARD_W / 2;
        const y2 = childNode.y;
        const railY = y1 + (y2 - y1) * 0.5;
        edges.push({
          id: `edge-${id}-${childId}`,
          kind: "parent-child",
          path: orthogonalPath(x1, y1, x2, y2, railY),
          fromId: id,
          toId: childId,
          dashed: secretMembers.has(childId) || secretMembers.has(id),
          isSecret: secretMembers.has(childId) || secretMembers.has(id),
          label: childNode.member.relationTag || undefined,
        });
      }
      cursorX += cw + GAP_X;
    }
  };

  let rootX = PADDING;
  for (const r of roots) {
    place(r, rootX);
    rootX += (subtreeWidth.get(r) ?? CARD_W) + SUBTREE_GAP;
  }

  const maxX = nodes.reduce((acc, n) => Math.max(acc, n.x + n.width), 320);
  const maxY = nodes.reduce((acc, n) => Math.max(acc, n.y + n.height), 220);

  // Faixas horizontais de Geração (somente modo bloodline com gerações preenchidas)
  const generationBands: LayoutGenerationBand[] = [];
  if (mode === "bloodline" && minGen !== null) {
    const maxRow = nodes.reduce((acc, n) => Math.max(acc, n.row), 0);
    for (let r = 0; r <= maxRow; r++) {
      generationBands.push({
        generation: minGen + r,
        label: `${minGen + r}ª Geração`,
        y: PADDING + r * ROW_STEP - 18,
        height: CARD_H + 36,
      });
    }
  }

  return {
    width: Math.round(maxX + PADDING),
    height: Math.round(maxY + PADDING),
    nodes,
    unions: [],
    edges,
    generationBands,
  };
}

// ============================================================================
// 2. Layout Genealógico com Casais e Múltiplos Casamentos (modo "family")
// ============================================================================

interface FamilyCluster {
  anchorId: string;
  rowMemberIds: string[]; // ordem esquerda -> direita na linha do casal
  ownedUnions: FamilyTreeUnion[];
  childrenByUnion: Map<string, FamilyCluster[]>;
  rowWidth: number;
  width: number;
}

function layoutFamilyTree(input: TreeLayoutInput): TreeLayoutResult {
  const { CARD_W, CARD_H, GAP_X, PARTNER_GAP, SUBTREE_GAP, ROW_STEP, PADDING } = TREE_METRICS;
  const { members, unions } = input;
  const secretMembers = input.secretMemberIds ?? new Set<string>();
  const secretUnions = input.secretUnionIds ?? new Set<string>();
  const collapsed = input.collapsedMemberIds ?? new Set<string>();

  if (members.length === 0) {
    return { width: 480, height: 320, nodes: [], unions: [], edges: [], generationBands: [] };
  }

  const byId = new Map(members.map((m) => [m.id, m]));
  const unionById = new Map(unions.map((u) => [u.id, u]));

  const unionsOfMember = new Map<string, FamilyTreeUnion[]>();
  for (const u of unions) {
    const validPartners = u.partnerIds.filter((pid) => byId.has(pid));
    if (validPartners.length === 0) continue;
    for (const pid of validPartners) {
      const list = unionsOfMember.get(pid) ?? [];
      list.push({ ...u, partnerIds: validPartners });
      unionsOfMember.set(pid, list);
    }
  }

  const childrenOfUnion = new Map<string, string[]>();
  for (const m of members) {
    if (m.parentUnionId && unionById.has(m.parentUnionId)) {
      const list = childrenOfUnion.get(m.parentUnionId) ?? [];
      list.push(m.id);
      childrenOfUnion.set(m.parentUnionId, list);
    }
  }

  const hasParents = (id: string) => {
    const uId = byId.get(id)?.parentUnionId;
    return Boolean(uId && unionById.has(uId));
  };

  // Identifica raízes: membros sem pais (preferindo primeiro quem tem uniões/descendentes)
  const rootCandidates = members
    .filter((m) => !hasParents(m.id))
    .sort((a, b) => (unionsOfMember.get(b.id)?.length ?? 0) - (unionsOfMember.get(a.id)?.length ?? 0));

  const claimedMembers = new Set<string>();
  const claimedUnions = new Set<string>();
  const deferredCrossUnions: FamilyTreeUnion[] = [];

  const countHiddenFamilyDescendants = (anchorId: string, seen = new Set<string>()): number => {
    let total = 0;
    for (const u of unionsOfMember.get(anchorId) ?? []) {
      for (const childId of childrenOfUnion.get(u.id) ?? []) {
        if (seen.has(childId)) continue;
        seen.add(childId);
        total += 1 + countHiddenFamilyDescendants(childId, seen);
      }
    }
    return total;
  };

  const buildCluster = (anchorId: string): FamilyCluster | null => {
    if (claimedMembers.has(anchorId)) return null;
    claimedMembers.add(anchorId);

    const myUnions = (unionsOfMember.get(anchorId) ?? []).filter((u) => !claimedUnions.has(u.id));
    const ownedUnions: FamilyTreeUnion[] = [];
    const attachedPartners: Array<{ union: FamilyTreeUnion; partnerId: string | null }> = [];

    for (const u of myUnions) {
      const otherPartnerId = u.partnerIds.find((pid) => pid !== anchorId) ?? null;

      // Se o parceiro tem pais próprios na árvore e ainda não foi posicionado (ou já pertence a outro ramo),
      // tratamos como união cruzada para não duplicar o card.
      if (otherPartnerId && (claimedMembers.has(otherPartnerId) || hasParents(otherPartnerId))) {
        claimedUnions.add(u.id);
        deferredCrossUnions.push(u);
        continue;
      }

      claimedUnions.add(u.id);
      ownedUnions.push(u);
      if (otherPartnerId) {
        claimedMembers.add(otherPartnerId);
      }
      attachedPartners.push({ union: u, partnerId: otherPartnerId });
    }

    // Ordenação horizontal da linha do casal:
    // - 0 uniões: [anchor]
    // - 1 união: [anchor, partner1]
    // - 2+ uniões: [partner1, anchor, partner2, partner3...] -> evita cruzamento entre união 1 (esq) e união 2 (dir)!
    const rowMemberIds: string[] = [];
    const orderedUnions: FamilyTreeUnion[] = [];

    if (attachedPartners.length === 0) {
      rowMemberIds.push(anchorId);
    } else if (attachedPartners.length === 1) {
      rowMemberIds.push(anchorId);
      if (attachedPartners[0].partnerId) rowMemberIds.push(attachedPartners[0].partnerId);
      orderedUnions.push(attachedPartners[0].union);
    } else {
      const first = attachedPartners[0];
      if (first.partnerId) rowMemberIds.push(first.partnerId);
      rowMemberIds.push(anchorId);
      orderedUnions.push(first.union);

      for (let i = 1; i < attachedPartners.length; i++) {
        const item = attachedPartners[i];
        if (item.partnerId) rowMemberIds.push(item.partnerId);
        orderedUnions.push(item.union);
      }
    }

    const rowWidth =
      rowMemberIds.length * CARD_W + Math.max(0, rowMemberIds.length - 1) * PARTNER_GAP;

    const childrenByUnion = new Map<string, FamilyCluster[]>();
    let totalChildrenWidth = 0;

    if (!collapsed.has(anchorId)) {
      const nonEmptyUnionWidths: number[] = [];
      for (const u of orderedUnions) {
        const kidsClusters: FamilyCluster[] = [];
        for (const childId of childrenOfUnion.get(u.id) ?? []) {
          const c = buildCluster(childId);
          if (c) kidsClusters.push(c);
        }
        childrenByUnion.set(u.id, kidsClusters);
        if (kidsClusters.length > 0) {
          const uw =
            kidsClusters.reduce((acc, c) => acc + c.width, 0) +
            (kidsClusters.length - 1) * GAP_X;
          nonEmptyUnionWidths.push(uw);
        }
      }
      if (nonEmptyUnionWidths.length > 0) {
        totalChildrenWidth =
          nonEmptyUnionWidths.reduce((a, b) => a + b, 0) +
          (nonEmptyUnionWidths.length - 1) * GAP_X;
      }
    }

    return {
      anchorId,
      rowMemberIds,
      ownedUnions: orderedUnions,
      childrenByUnion,
      rowWidth,
      width: Math.max(rowWidth, totalChildrenWidth),
    };
  };

  const rootClusters: FamilyCluster[] = [];
  for (const candidate of rootCandidates) {
    const cluster = buildCluster(candidate.id);
    if (cluster) rootClusters.push(cluster);
  }
  // Garante que nenhum membro fique de fora (ex: ciclo ou órfão)
  for (const m of members) {
    if (!claimedMembers.has(m.id)) {
      const cluster = buildCluster(m.id);
      if (cluster) rootClusters.push(cluster);
    }
  }

  const nodes: LayoutNode[] = [];
  const nodeMap = new Map<string, LayoutNode>();
  const unionNodes: LayoutUnionNode[] = [];
  const edges: LayoutEdge[] = [];

  const placeCluster = (cluster: FamilyCluster, leftX: number, row: number) => {
    const y = PADDING + row * ROW_STEP;
    const rowStartX = leftX + (cluster.width - cluster.rowWidth) / 2;

    cluster.rowMemberIds.forEach((mid, idx) => {
      const member = byId.get(mid)!;
      const isAnchor = mid === cluster.anchorId;
      const isCollapsed = isAnchor && collapsed.has(mid);
      const hiddenDescendantCount = isCollapsed
        ? countHiddenFamilyDescendants(mid, new Set([mid]))
        : 0;
      const hasChildren =
        isAnchor &&
        (unionsOfMember.get(mid) ?? []).some(
          (u) => (childrenOfUnion.get(u.id)?.length ?? 0) > 0
        );

      const node: LayoutNode = {
        memberId: mid,
        member,
        x: rowStartX + idx * (CARD_W + PARTNER_GAP),
        y,
        width: CARD_W,
        height: CARD_H,
        row,
        isSecret: secretMembers.has(mid),
        isCollapsed,
        hiddenDescendantCount,
        hiddenDescendantsCount: hiddenDescendantCount,
        hasChildren,
        inferredGeneration: member.generation ?? null,
      };
      nodes.push(node);
      nodeMap.set(mid, node);
    });

    // Posiciona junções de união e arestas de casal
    const unionAnchors = new Map<string, { x: number; y: number }>();

    cluster.ownedUnions.forEach((u) => {
      const isSecret = secretUnions.has(u.id) || u.status === "secret";
      const pNodes = u.partnerIds
        .map((pid) => nodeMap.get(pid))
        .filter((n): n is LayoutNode => Boolean(n));

      if (pNodes.length === 1) {
        const ux = pNodes[0].x + CARD_W / 2;
        const uy = pNodes[0].y + CARD_H + 16;
        unionAnchors.set(u.id, { x: ux, y: uy });
        unionNodes.push({ unionId: u.id, union: u, x: ux, y: uy, isSecret });
      } else if (pNodes.length >= 2) {
        const [leftNode, rightNode] = pNodes[0].x <= pNodes[1].x ? [pNodes[0], pNodes[1]] : [pNodes[1], pNodes[0]];
        const x1 = leftNode.x + CARD_W;
        const x2 = rightNode.x;
        const cy = leftNode.y + CARD_H / 2;
        const ux = (x1 + x2) / 2;

        // Se houver um card intermediário (3º casamento em diante), faz um arco suave por baixo
        const hasCardBetween = x2 - x1 > PARTNER_GAP + 10;
        const path = hasCardBetween
          ? `M ${Math.round(leftNode.x + CARD_W / 2)} ${Math.round(leftNode.y + CARD_H)} V ${Math.round(leftNode.y + CARD_H + 20)} H ${Math.round(rightNode.x + CARD_W / 2)} V ${Math.round(rightNode.y + CARD_H)}`
          : `M ${Math.round(x1)} ${Math.round(cy)} H ${Math.round(x2)}`;

        const badgeY = hasCardBetween ? leftNode.y + CARD_H + 20 : cy;
        unionAnchors.set(u.id, { x: ux, y: badgeY });
        unionNodes.push({ unionId: u.id, union: u, x: ux, y: badgeY, isSecret });

        edges.push({
          id: `partner-${u.id}`,
          kind: "partner",
          path,
          fromId: leftNode.memberId,
          toId: rightNode.memberId,
          dashed: u.status === "divorced" || u.status === "secret" || isSecret,
          isSecret,
          label: u.label || undefined,
        });
      }
    });

    if (collapsed.has(cluster.anchorId)) return;

    // Posiciona filhos de cada união em sequência esquerda -> direita
    const unionBlocks = cluster.ownedUnions
      .map((u) => {
        const kids = cluster.childrenByUnion.get(u.id) ?? [];
        const bw =
          kids.length > 0
            ? kids.reduce((acc, c) => acc + c.width, 0) + (kids.length - 1) * GAP_X
            : 0;
        return { union: u, kids, bw };
      })
      .filter((b) => b.kids.length > 0);

    if (unionBlocks.length === 0) return;

    const totalBlocksW =
      unionBlocks.reduce((acc, b) => acc + b.bw, 0) + (unionBlocks.length - 1) * GAP_X;
    let blockX = leftX + (cluster.width - totalBlocksW) / 2;

    unionBlocks.forEach((block, blockIdx) => {
      const origin = unionAnchors.get(block.union.id);
      let childX = blockX;

      for (const childCluster of block.kids) {
        placeCluster(childCluster, childX, row + 1);
        const childNode = nodeMap.get(childCluster.anchorId);
        if (origin && childNode) {
          const x2 = childNode.x + CARD_W / 2;
          const y2 = childNode.y;
          // Escalonamento sutil do trilho horizontal evita sobreposição entre múltiplas uniões
          const railRatio = Math.min(0.72, 0.48 + blockIdx * 0.1);
          const railY = origin.y + (y2 - origin.y) * railRatio;
          const isSecret =
            secretMembers.has(childNode.memberId) || secretUnions.has(block.union.id);

          edges.push({
            id: `child-${block.union.id}-${childNode.memberId}`,
            kind: "parent-child",
            path: orthogonalPath(origin.x, origin.y, x2, y2, railY),
            fromId: block.union.id,
            toId: childNode.memberId,
            dashed: isSecret,
            isSecret,
            label: childNode.member.relationTag || undefined,
          });
        }
        childX += childCluster.width + GAP_X;
      }

      blockX += block.bw + GAP_X;
    });
  };

  let cursorX = PADDING;
  for (const rc of rootClusters) {
    placeCluster(rc, cursorX, 0);
    cursorX += rc.width + SUBTREE_GAP;
  }

  // Uniões cruzadas entre duas famílias já existentes (sem duplicar cards!)
  for (const u of deferredCrossUnions) {
    const pNodes = u.partnerIds
      .map((pid) => nodeMap.get(pid))
      .filter((n): n is LayoutNode => Boolean(n));
    if (pNodes.length < 2) continue;

    const [a, b] = pNodes[0].x <= pNodes[1].x ? [pNodes[0], pNodes[1]] : [pNodes[1], pNodes[0]];
    const x1 = a.x + CARD_W / 2;
    const y1 = a.y + CARD_H;
    const x2 = b.x + CARD_W / 2;
    const y2 = b.y + CARD_H;
    const midY = Math.max(y1, y2) + 28;
    const isSecret = secretUnions.has(u.id) || u.status === "secret";

    edges.push({
      id: `cross-${u.id}`,
      kind: "cross-partner",
      path: `M ${Math.round(x1)} ${Math.round(y1)} C ${Math.round(x1)} ${Math.round(midY)}, ${Math.round(x2)} ${Math.round(midY)}, ${Math.round(x2)} ${Math.round(y2)}`,
      fromId: a.memberId,
      toId: b.memberId,
      dashed: true,
      isSecret,
      label: u.label || undefined,
    });
  }

  const maxX = nodes.reduce((acc, n) => Math.max(acc, n.x + n.width), 320);
  const maxY = nodes.reduce((acc, n) => Math.max(acc, n.y + n.height), 220);

  return {
    width: Math.round(maxX + PADDING),
    height: Math.round(maxY + PADDING),
    nodes,
    unions: unionNodes,
    edges,
    generationBands: [],
  };
}

/** Ponto de entrada único do motor de layout para os 3 modos de árvore. */
export function computeFamilyTreeLayout(input: TreeLayoutInput): TreeLayoutResult {
  if (input.mode === "family") {
    return layoutFamilyTree(input);
  }
  return layoutNaryTree(input);
}

// ============================================================================
// 3. Compatibilidade com StructuredTreeCanvas e FamilyTreesHub
// ============================================================================

export interface LegacyLayoutEdge {
  id: string;
  sourceId: string;
  targetId: string;
  pathD: string;
  kind: "parent-child" | "union-link" | "divorced" | "secret";
  label?: string;
}

export interface LegacyTreeLayoutResult {
  nodes: LayoutNode[];
  unionNodes: LayoutUnionNode[];
  edges: LegacyLayoutEdge[];
  bands: Array<{ depth: number; label: string; y: number; height: number }>;
  bounds: {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
    width: number;
    height: number;
  };
}

export function computeTreeLayout(input: {
  members: FamilyTreeMember[];
  unions: FamilyTreeUnion[];
  mode: FamilyTreeMode;
  collapsedIds?: ReadonlySet<string>;
  secretMemberIds?: ReadonlySet<string>;
  secretUnionIds?: ReadonlySet<string>;
}): LegacyTreeLayoutResult {
  const result = computeFamilyTreeLayout({
    mode: input.mode,
    members: input.members,
    unions: input.unions,
    collapsedMemberIds: input.collapsedIds,
    secretMemberIds: input.secretMemberIds,
    secretUnionIds: input.secretUnionIds,
  });

  const minX =
    result.nodes.length > 0
      ? result.nodes.reduce((acc, n) => Math.min(acc, n.x), Infinity)
      : 0;
  const minY =
    result.nodes.length > 0
      ? result.nodes.reduce((acc, n) => Math.min(acc, n.y), Infinity)
      : 0;
  const maxX =
    result.nodes.length > 0
      ? result.nodes.reduce((acc, n) => Math.max(acc, n.x + n.width), 0)
      : result.width;
  const maxY =
    result.nodes.length > 0
      ? result.nodes.reduce((acc, n) => Math.max(acc, n.y + n.height), 0)
      : result.height;

  return {
    nodes: result.nodes,
    unionNodes: result.unions,
    edges: result.edges.map((e) => ({
      id: e.id,
      sourceId: e.fromId,
      targetId: e.toId,
      pathD: e.path,
      kind: e.isSecret
        ? "secret"
        : e.kind === "partner" || e.kind === "cross-partner"
          ? e.dashed
            ? "divorced"
            : "union-link"
          : "parent-child",
      label: e.label,
    })),
    bands: result.generationBands.map((b) => ({
      depth: b.generation,
      label: b.label,
      y: b.y,
      height: b.height,
    })),
    bounds: {
      minX,
      minY,
      maxX,
      maxY,
      width: Math.max(0, maxX - minX),
      height: Math.max(0, maxY - minY),
    },
  };
}

export function getAncestryAndDescendants(
  selectedMemberId: string | null,
  members: FamilyTreeMember[],
  unions: FamilyTreeUnion[]
): Set<string> {
  if (!selectedMemberId) return new Set<string>();
  const combined = getHighlightedLineage("bloodline", members, unions, selectedMemberId);
  const familySet = getHighlightedLineage("family", members, unions, selectedMemberId);
  for (const id of familySet) combined.add(id);
  return combined;
}

export function mergePublicAndSecretTree(
  tree: FamilyTreeRecord,
  secret: FamilyTreeSecretRecord | null
): {
  members: FamilyTreeMember[];
  unions: FamilyTreeUnion[];
  secretMemberIds: Set<string>;
  secretUnionIds: Set<string>;
} {
  const memberMap = new Map<string, FamilyTreeMember>();
  for (const m of tree.members) memberMap.set(m.id, m);

  const secretMemberIds = new Set<string>();
  if (secret) {
    for (const m of secret.members) {
      memberMap.set(m.id, m);
      secretMemberIds.add(m.id);
    }
  }

  const unionMap = new Map<string, FamilyTreeUnion>();
  for (const u of tree.unions) unionMap.set(u.id, u);

  const secretUnionIds = new Set<string>();
  if (secret) {
    for (const u of secret.unions) {
      unionMap.set(u.id, u);
      secretUnionIds.add(u.id);
    }
  }

  return {
    members: Array.from(memberMap.values()),
    unions: Array.from(unionMap.values()),
    secretMemberIds,
    secretUnionIds,
  };
}

export const removeMemberCleanly = deleteMemberAndCleanTree;
