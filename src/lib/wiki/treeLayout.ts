import type {
  FamilyTreeMember,
  FamilyTreeMode,
  FamilyTreeRecord,
  FamilyTreeSecretRecord,
  FamilyTreeUnion,
} from "@/lib/v5/types";

export const CARD_WIDTH = 210;
export const CARD_HEIGHT = 96;
export const H_GAP = 36;
export const PARTNER_GAP = 28;
export const V_GAP = 92;

export interface LayoutNode {
  member: FamilyTreeMember;
  x: number;
  y: number;
  width: number;
  height: number;
  depth: number;
  inferredGeneration: number | null;
  hiddenDescendantsCount: number;
  hasChildren: boolean;
  isSecret: boolean;
}

export interface LayoutUnionNode {
  union: FamilyTreeUnion;
  x: number;
  y: number;
  leftPartnerId: string;
  rightPartnerId: string;
  isSecret: boolean;
}

export type LayoutEdgeKind = "parent-child" | "union-link" | "divorced" | "secret";

export interface LayoutEdge {
  id: string;
  kind: LayoutEdgeKind;
  pathD: string;
  sourceId: string;
  targetId: string;
}

export interface GenerationBand {
  depth: number;
  label: string;
  y: number;
  height: number;
}

export interface TreeLayoutBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
  width: number;
  height: number;
}

export interface TreeLayoutResult {
  nodes: LayoutNode[];
  unionNodes: LayoutUnionNode[];
  edges: LayoutEdge[];
  bands: GenerationBand[];
  bounds: TreeLayoutBounds;
}

export interface ComputeTreeLayoutInput {
  members: FamilyTreeMember[];
  unions: FamilyTreeUnion[];
  mode: FamilyTreeMode;
  collapsedIds?: Set<string>;
  secretMemberIds?: Set<string>;
  secretUnionIds?: Set<string>;
}

function buildOrthogonalPath(x1: number, y1: number, x2: number, y2: number): string {
  if (Math.abs(x1 - x2) < 1) {
    return `M ${x1} ${y1} L ${x2} ${y2}`;
  }
  const midY = y1 + (y2 - y1) * 0.5;
  const r = Math.min(10, Math.abs(x2 - x1) / 2, Math.abs(y2 - y1) / 4);
  const dir = x2 > x1 ? 1 : -1;
  return [
    `M ${x1} ${y1}`,
    `L ${x1} ${midY - r}`,
    `Q ${x1} ${midY} ${x1 + dir * r} ${midY}`,
    `L ${x2 - dir * r} ${midY}`,
    `Q ${x2} ${midY} ${x2} ${midY + r}`,
    `L ${x2} ${y2}`,
  ].join(" ");
}

function computeBounds(nodes: LayoutNode[]): TreeLayoutBounds {
  if (nodes.length === 0) {
    return { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0 };
  }
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const n of nodes) {
    if (n.x < minX) minX = n.x;
    if (n.y < minY) minY = n.y;
    if (n.x + n.width > maxX) maxX = n.x + n.width;
    if (n.y + n.height > maxY) maxY = n.y + n.height;
  }
  return {
    minX,
    minY,
    maxX,
    maxY,
    width: maxX - minX,
    height: maxY - minY,
  };
}

function countDescendants(
  rootId: string,
  childrenMap: Map<string, string[]>,
  visited = new Set<string>()
): number {
  let count = 0;
  const children = childrenMap.get(rootId) ?? [];
  for (const cid of children) {
    if (visited.has(cid)) continue;
    visited.add(cid);
    count += 1 + countDescendants(cid, childrenMap, visited);
  }
  return count;
}

function layoutTree1ToN(
  members: FamilyTreeMember[],
  mode: FamilyTreeMode,
  collapsedIds: Set<string>,
  secretMemberIds: Set<string>
): TreeLayoutResult {
  const byId = new Map(members.map((m) => [m.id, m]));
  const childrenMap = new Map<string, string[]>();
  const roots: string[] = [];

  for (const m of members) {
    const pid = m.parentMemberId && byId.has(m.parentMemberId) && m.parentMemberId !== m.id
      ? m.parentMemberId
      : null;
    if (!pid) {
      roots.push(m.id);
    } else {
      const list = childrenMap.get(pid) ?? [];
      list.push(m.id);
      childrenMap.set(pid, list);
    }
  }

  // Break cycles if all nodes are in a cycle (no roots)
  const placedInTree = new Set<string>();
  const markReachable = (id: string, stack = new Set<string>()) => {
    if (placedInTree.has(id) || stack.has(id)) return;
    stack.add(id);
    placedInTree.add(id);
    for (const cid of childrenMap.get(id) ?? []) {
      markReachable(cid, stack);
    }
  };
  for (const r of roots) markReachable(r);
  for (const m of members) {
    if (!placedInTree.has(m.id)) {
      roots.push(m.id);
      markReachable(m.id);
    }
  }

  const visitedWidth = new Set<string>();
  const subtreeWidth = new Map<string, number>();

  const calcWidth = (id: string): number => {
    if (visitedWidth.has(id)) return CARD_WIDTH;
    visitedWidth.add(id);
    const rawChildren = (childrenMap.get(id) ?? []).filter((cid) => !visitedWidth.has(cid));
    if (collapsedIds.has(id) || rawChildren.length === 0) {
      subtreeWidth.set(id, CARD_WIDTH);
      return CARD_WIDTH;
    }
    let total = 0;
    for (let i = 0; i < rawChildren.length; i++) {
      if (i > 0) total += H_GAP;
      total += calcWidth(rawChildren[i]);
    }
    const w = Math.max(CARD_WIDTH, total);
    subtreeWidth.set(id, w);
    return w;
  };

  for (const r of roots) calcWidth(r);

  const nodes: LayoutNode[] = [];
  const edges: LayoutEdge[] = [];
  const nodeMap = new Map<string, LayoutNode>();
  const visitedPlace = new Set<string>();

  const placeNode = (
    id: string,
    leftX: number,
    depth: number,
    parentInferredGen: number | null
  ) => {
    if (visitedPlace.has(id)) return;
    visitedPlace.add(id);
    const member = byId.get(id);
    if (!member) return;

    const w = subtreeWidth.get(id) ?? CARD_WIDTH;
    const x = leftX + (w - CARD_WIDTH) / 2;
    const y = depth * (CARD_HEIGHT + V_GAP);
    const allChildren = (childrenMap.get(id) ?? []).filter((cid) => !visitedPlace.has(cid));
    const isCollapsed = collapsedIds.has(id);
    const hiddenDescendantsCount = isCollapsed
      ? countDescendants(id, childrenMap, new Set([id]))
      : 0;

    const inferredGeneration =
      typeof member.generation === "number"
        ? member.generation
        : parentInferredGen !== null
          ? parentInferredGen + 1
          : null;

    const layoutNode: LayoutNode = {
      member,
      x,
      y,
      width: CARD_WIDTH,
      height: CARD_HEIGHT,
      depth,
      inferredGeneration,
      hiddenDescendantsCount,
      hasChildren: (childrenMap.get(id) ?? []).length > 0,
      isSecret: secretMemberIds.has(id),
    };
    nodes.push(layoutNode);
    nodeMap.set(id, layoutNode);

    if (isCollapsed || allChildren.length === 0) return;

    let childrenTotalW = 0;
    for (let i = 0; i < allChildren.length; i++) {
      if (i > 0) childrenTotalW += H_GAP;
      childrenTotalW += subtreeWidth.get(allChildren[i]) ?? CARD_WIDTH;
    }

    let cursorX = leftX + (w - childrenTotalW) / 2;
    for (const cid of allChildren) {
      const cw = subtreeWidth.get(cid) ?? CARD_WIDTH;
      placeNode(cid, cursorX, depth + 1, inferredGeneration);
      const childNode = nodeMap.get(cid);
      if (childNode) {
        const isSecretEdge = secretMemberIds.has(id) || secretMemberIds.has(cid);
        edges.push({
          id: `edge_${id}_${cid}`,
          kind: isSecretEdge ? "secret" : "parent-child",
          pathD: buildOrthogonalPath(
            x + CARD_WIDTH / 2,
            y + CARD_HEIGHT,
            childNode.x + CARD_WIDTH / 2,
            childNode.y
          ),
          sourceId: id,
          targetId: cid,
        });
      }
      cursorX += cw + H_GAP;
    }
  };

  let rootCursor = 0;
  for (let i = 0; i < roots.length; i++) {
    const r = roots[i];
    if (i > 0) rootCursor += H_GAP * 1.5;
    placeNode(r, rootCursor, 0, null);
    rootCursor += subtreeWidth.get(r) ?? CARD_WIDTH;
  }

  const bands: GenerationBand[] = [];
  if (mode === "bloodline" && nodes.length > 0) {
    const byDepth = new Map<number, LayoutNode[]>();
    for (const n of nodes) {
      const arr = byDepth.get(n.depth) ?? [];
      arr.push(n);
      byDepth.set(n.depth, arr);
    }
    const sortedDepths = Array.from(byDepth.keys()).sort((a, b) => a - b);
    for (const d of sortedDepths) {
      const row = byDepth.get(d)!;
      const gens = Array.from(
        new Set(
          row
            .map((n) => n.inferredGeneration)
            .filter((g): g is number => typeof g === "number")
        )
      ).sort((a, b) => a - b);
      const label =
        gens.length > 0
          ? gens.map((g) => `${g}ª Ger.`).join(" / ")
          : `Nível ${d + 1}`;
      bands.push({
        depth: d,
        label,
        y: d * (CARD_HEIGHT + V_GAP),
        height: CARD_HEIGHT,
      });
    }
  }

  return {
    nodes,
    unionNodes: [],
    edges,
    bands,
    bounds: computeBounds(nodes),
  };
}

function layoutFamilyMode(
  members: FamilyTreeMember[],
  unions: FamilyTreeUnion[],
  collapsedIds: Set<string>,
  secretMemberIds: Set<string>,
  secretUnionIds: Set<string>
): TreeLayoutResult {
  if (members.length === 0) {
    return {
      nodes: [],
      unionNodes: [],
      edges: [],
      bands: [],
      bounds: { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0 },
    };
  }

  const byId = new Map(members.map((m) => [m.id, m]));
  const unionById = new Map(unions.map((u) => [u.id, u]));

  // Map member -> unions they participate in
  const memberUnions = new Map<string, FamilyTreeUnion[]>();
  for (const u of unions) {
    const validPartners = u.partnerIds.filter((pid) => byId.has(pid));
    if (validPartners.length === 0) continue;
    for (const pid of validPartners) {
      const list = memberUnions.get(pid) ?? [];
      list.push(u);
      memberUnions.set(pid, list);
    }
  }

  // Children lookup: by parentUnionId or parentMemberId
  const childrenByUnion = new Map<string, string[]>();
  const childrenByMember = new Map<string, string[]>();
  for (const m of members) {
    if (m.parentUnionId && unionById.has(m.parentUnionId)) {
      const list = childrenByUnion.get(m.parentUnionId) ?? [];
      list.push(m.id);
      childrenByUnion.set(m.parentUnionId, list);
    } else if (m.parentMemberId && byId.has(m.parentMemberId) && m.parentMemberId !== m.id) {
      const list = childrenByMember.get(m.parentMemberId) ?? [];
      list.push(m.id);
      childrenByMember.set(m.parentMemberId, list);
    }
  }

  // Determine collapsed hidden members
  const hiddenMembers = new Set<string>();
  const hideDescendantsOf = (mid: string, stack = new Set<string>()) => {
    if (stack.has(mid)) return;
    stack.add(mid);
    for (const cid of childrenByMember.get(mid) ?? []) {
      if (!hiddenMembers.has(cid)) {
        hiddenMembers.add(cid);
        hideDescendantsOf(cid, stack);
      }
    }
    for (const u of memberUnions.get(mid) ?? []) {
      for (const cid of childrenByUnion.get(u.id) ?? []) {
        if (!hiddenMembers.has(cid)) {
          hiddenMembers.add(cid);
          hideDescendantsOf(cid, stack);
        }
      }
    }
  };
  for (const cid of collapsedIds) {
    if (byId.has(cid)) hideDescendantsOf(cid);
  }

  const visibleMembers = members.filter((m) => !hiddenMembers.has(m.id));
  const visibleSet = new Set(visibleMembers.map((m) => m.id));

  // Assign generation depth with cycle protection
  const depthMap = new Map<string, number>();
  for (const m of visibleMembers) depthMap.set(m.id, 0);

  for (let pass = 0; pass < visibleMembers.length + 2; pass++) {
    let changed = false;
    for (const m of visibleMembers) {
      let targetDepth = depthMap.get(m.id) ?? 0;
      if (m.parentUnionId && unionById.has(m.parentUnionId)) {
        const u = unionById.get(m.parentUnionId)!;
        const parentDepths = u.partnerIds
          .filter((pid) => visibleSet.has(pid))
          .map((pid) => depthMap.get(pid) ?? 0);
        if (parentDepths.length > 0) {
          targetDepth = Math.max(targetDepth, Math.max(...parentDepths) + 1);
        }
      } else if (m.parentMemberId && visibleSet.has(m.parentMemberId) && m.parentMemberId !== m.id) {
        targetDepth = Math.max(targetDepth, (depthMap.get(m.parentMemberId) ?? 0) + 1);
      }
      if (targetDepth > (depthMap.get(m.id) ?? 0)) {
        depthMap.set(m.id, targetDepth);
        changed = true;
      }
    }
    // Align partners in the same union to the same depth
    for (const u of unions) {
      const activePartners = u.partnerIds.filter((pid) => visibleSet.has(pid));
      if (activePartners.length < 2) continue;
      const maxD = Math.max(...activePartners.map((pid) => depthMap.get(pid) ?? 0));
      for (const pid of activePartners) {
        if ((depthMap.get(pid) ?? 0) !== maxD) {
          depthMap.set(pid, maxD);
          changed = true;
        }
      }
    }
    if (!changed) break;
  }

  // Group visible members by depth
  const rows = new Map<number, FamilyTreeMember[]>();
  for (const m of visibleMembers) {
    const d = depthMap.get(m.id) ?? 0;
    const arr = rows.get(d) ?? [];
    arr.push(m);
    rows.set(d, arr);
  }

  const sortedDepths = Array.from(rows.keys()).sort((a, b) => a - b);
  const nodeMap = new Map<string, LayoutNode>();
  const nodes: LayoutNode[] = [];
  const unionNodes: LayoutUnionNode[] = [];
  const edges: LayoutEdge[] = [];

  // Build ordered partner clusters per row so shared multi-union spouse sits in the center
  const orderRowMembers = (rowMembers: FamilyTreeMember[]): FamilyTreeMember[][] => {
    const rowSet = new Set(rowMembers.map((m) => m.id));
    const adj = new Map<string, Set<string>>();
    for (const m of rowMembers) adj.set(m.id, new Set());
    for (const u of unions) {
      const ps = u.partnerIds.filter((pid) => rowSet.has(pid));
      if (ps.length === 2) {
        adj.get(ps[0])!.add(ps[1]);
        adj.get(ps[1])!.add(ps[0]);
      }
    }

    const visited = new Set<string>();
    const clusters: FamilyTreeMember[][] = [];

    for (const m of rowMembers) {
      if (visited.has(m.id)) continue;
      // BFS component
      const comp: string[] = [];
      const queue = [m.id];
      visited.add(m.id);
      while (queue.length > 0) {
        const cur = queue.shift()!;
        comp.push(cur);
        for (const nxt of adj.get(cur) ?? []) {
          if (!visited.has(nxt)) {
            visited.add(nxt);
            queue.push(nxt);
          }
        }
      }

      if (comp.length <= 2) {
        clusters.push(comp.map((id) => byId.get(id)!));
      } else {
        // Hub person (highest degree, e.g. 2+ marriages) goes in the middle
        const sortedByDeg = [...comp].sort(
          (a, b) => (adj.get(b)?.size ?? 0) - (adj.get(a)?.size ?? 0)
        );
        const hub = sortedByDeg[0];
        const others = comp.filter((id) => id !== hub);
        const mid = Math.floor(others.length / 2);
        const ordered = [...others.slice(0, mid), hub, ...others.slice(mid)];
        clusters.push(ordered.map((id) => byId.get(id)!));
      }
    }

    return clusters;
  };

  // Position row by row, sorting clusters by parent X when available
  for (const d of sortedDepths) {
    const rowMembers = rows.get(d)!;
    const clusters = orderRowMembers(rowMembers);

    const getClusterDesiredCenter = (cluster: FamilyTreeMember[]): number | null => {
      const parentXs: number[] = [];
      for (const m of cluster) {
        if (m.parentUnionId) {
          const uNode = unionNodes.find((un) => un.union.id === m.parentUnionId);
          if (uNode) parentXs.push(uNode.x);
        } else if (m.parentMemberId && nodeMap.has(m.parentMemberId)) {
          const pn = nodeMap.get(m.parentMemberId)!;
          parentXs.push(pn.x + CARD_WIDTH / 2);
        }
      }
      if (parentXs.length === 0) return null;
      return parentXs.reduce((a, b) => a + b, 0) / parentXs.length;
    };

    clusters.sort((a, b) => {
      const ca = getClusterDesiredCenter(a);
      const cb = getClusterDesiredCenter(b);
      if (ca !== null && cb !== null) return ca - cb;
      if (ca !== null) return -1;
      if (cb !== null) return 1;
      return 0;
    });

    let cursorX = 0;
    const y = d * (CARD_HEIGHT + V_GAP);

    for (let ci = 0; ci < clusters.length; ci++) {
      const cluster = clusters[ci];
      const clusterWidth =
        cluster.length * CARD_WIDTH + Math.max(0, cluster.length - 1) * PARTNER_GAP;
      const desiredCenter = getClusterDesiredCenter(cluster);
      let startX = desiredCenter !== null ? desiredCenter - clusterWidth / 2 : cursorX;
      if (ci > 0 || startX < cursorX) {
        startX = Math.max(startX, cursorX);
      }

      for (let pi = 0; pi < cluster.length; pi++) {
        const m = cluster[pi];
        const x = startX + pi * (CARD_WIDTH + PARTNER_GAP);
        const hasDirectChildren =
          (childrenByMember.get(m.id)?.length ?? 0) > 0 ||
          (memberUnions.get(m.id) ?? []).some(
            (u) => (childrenByUnion.get(u.id)?.length ?? 0) > 0
          );

        const hiddenCount = collapsedIds.has(m.id)
          ? countDescendants(
              m.id,
              new Map(
                members.map((mem) => [
                  mem.id,
                  [
                    ...(childrenByMember.get(mem.id) ?? []),
                    ...(memberUnions.get(mem.id) ?? []).flatMap(
                      (u) => childrenByUnion.get(u.id) ?? []
                    ),
                  ],
                ])
              ),
              new Set([m.id])
            )
          : 0;

        const node: LayoutNode = {
          member: m,
          x,
          y,
          width: CARD_WIDTH,
          height: CARD_HEIGHT,
          depth: d,
          inferredGeneration: m.generation ?? null,
          hiddenDescendantsCount: hiddenCount,
          hasChildren: hasDirectChildren,
          isSecret: secretMemberIds.has(m.id),
        };
        nodes.push(node);
        nodeMap.set(m.id, node);
      }

      cursorX = startX + clusterWidth + H_GAP;
    }

    // Create union junctions for unions on this row
    const rowSet = new Set(rowMembers.map((m) => m.id));
    for (const u of unions) {
      const ps = u.partnerIds.filter((pid) => rowSet.has(pid));
      if (ps.length === 0) continue;
      if (ps.length === 1) {
        const n = nodeMap.get(ps[0])!;
        unionNodes.push({
          union: u,
          x: n.x + CARD_WIDTH / 2,
          y: n.y + CARD_HEIGHT,
          leftPartnerId: ps[0],
          rightPartnerId: ps[0],
          isSecret: secretUnionIds.has(u.id) || secretMemberIds.has(ps[0]),
        });
      } else {
        const n1 = nodeMap.get(ps[0])!;
        const n2 = nodeMap.get(ps[1])!;
        const [left, right] = n1.x <= n2.x ? [n1, n2] : [n2, n1];
        const ux = (left.x + CARD_WIDTH + right.x) / 2;
        const uy = left.y + CARD_HEIGHT / 2;
        const isSecret =
          secretUnionIds.has(u.id) ||
          secretMemberIds.has(left.member.id) ||
          secretMemberIds.has(right.member.id);

        unionNodes.push({
          union: u,
          x: ux,
          y: uy,
          leftPartnerId: left.member.id,
          rightPartnerId: right.member.id,
          isSecret,
        });

        edges.push({
          id: `union_${u.id}`,
          kind: isSecret ? "secret" : u.status === "divorced" ? "divorced" : "union-link",
          pathD: `M ${left.x + CARD_WIDTH} ${uy} L ${right.x} ${uy}`,
          sourceId: left.member.id,
          targetId: right.member.id,
        });
      }
    }
  }

  // Parent -> child edges
  const unionNodeMap = new Map(unionNodes.map((un) => [un.union.id, un]));
  for (const n of nodes) {
    const m = n.member;
    if (m.parentUnionId && unionNodeMap.has(m.parentUnionId)) {
      const un = unionNodeMap.get(m.parentUnionId)!;
      const isSecretEdge = un.isSecret || n.isSecret;
      edges.push({
        id: `edge_u_${un.union.id}_${m.id}`,
        kind: isSecretEdge ? "secret" : "parent-child",
        pathD: buildOrthogonalPath(un.x, un.y, n.x + CARD_WIDTH / 2, n.y),
        sourceId: un.union.id,
        targetId: m.id,
      });
    } else if (m.parentMemberId && nodeMap.has(m.parentMemberId)) {
      const pn = nodeMap.get(m.parentMemberId)!;
      const isSecretEdge = pn.isSecret || n.isSecret;
      edges.push({
        id: `edge_m_${pn.member.id}_${m.id}`,
        kind: isSecretEdge ? "secret" : "parent-child",
        pathD: buildOrthogonalPath(
          pn.x + CARD_WIDTH / 2,
          pn.y + CARD_HEIGHT,
          n.x + CARD_WIDTH / 2,
          n.y
        ),
        sourceId: pn.member.id,
        targetId: m.id,
      });
    }
  }

  return {
    nodes,
    unionNodes,
    edges,
    bands: [],
    bounds: computeBounds(nodes),
  };
}

export function computeTreeLayout(input: ComputeTreeLayoutInput): TreeLayoutResult {
  const collapsed = input.collapsedIds ?? new Set<string>();
  const secretMembers = input.secretMemberIds ?? new Set<string>();
  const secretUnions = input.secretUnionIds ?? new Set<string>();

  if (input.mode === "family") {
    return layoutFamilyMode(
      input.members,
      input.unions,
      collapsed,
      secretMembers,
      secretUnions
    );
  }
  return layoutTree1ToN(input.members, input.mode, collapsed, secretMembers);
}

export function getAncestryAndDescendants(
  memberId: string,
  members: FamilyTreeMember[],
  unions: FamilyTreeUnion[]
): Set<string> {
  const result = new Set<string>();
  const byId = new Map(members.map((m) => [m.id, m]));
  const unionById = new Map(unions.map((u) => [u.id, u]));
  if (!byId.has(memberId)) return result;

  // Walk ancestors up
  const upQueue = [memberId];
  while (upQueue.length > 0) {
    const cur = upQueue.shift()!;
    if (result.has(cur)) continue;
    result.add(cur);
    const m = byId.get(cur);
    if (!m) continue;
    if (m.parentMemberId && byId.has(m.parentMemberId)) {
      upQueue.push(m.parentMemberId);
    }
    if (m.parentUnionId && unionById.has(m.parentUnionId)) {
      for (const pid of unionById.get(m.parentUnionId)!.partnerIds) {
        if (byId.has(pid)) upQueue.push(pid);
      }
    }
  }

  // Direct partners
  for (const u of unions) {
    if (u.partnerIds.includes(memberId)) {
      for (const pid of u.partnerIds) {
        if (byId.has(pid)) result.add(pid);
      }
    }
  }

  // Direct children
  const ownUnionIds = new Set(
    unions.filter((u) => u.partnerIds.includes(memberId)).map((u) => u.id)
  );
  for (const m of members) {
    if (
      m.parentMemberId === memberId ||
      (m.parentUnionId && ownUnionIds.has(m.parentUnionId))
    ) {
      result.add(m.id);
    }
  }

  return result;
}

export function removeMemberCleanly(
  members: FamilyTreeMember[],
  unions: FamilyTreeUnion[],
  memberId: string
): { members: FamilyTreeMember[]; unions: FamilyTreeUnion[] } {
  const nextUnions: FamilyTreeUnion[] = [];
  const deletedUnionIds = new Set<string>();

  for (const u of unions) {
    const remainingPartners = u.partnerIds.filter((pid) => pid !== memberId);
    if (remainingPartners.length === 0) {
      deletedUnionIds.add(u.id);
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
        m.parentUnionId && deletedUnionIds.has(m.parentUnionId)
          ? null
          : m.parentUnionId,
    }));

  return { members: nextMembers, unions: nextUnions };
}

export function mergePublicAndSecretTree(
  tree: FamilyTreeRecord,
  secret?: FamilyTreeSecretRecord | null
): {
  members: FamilyTreeMember[];
  unions: FamilyTreeUnion[];
  secretMemberIds: Set<string>;
  secretUnionIds: Set<string>;
} {
  const publicMemberIds = new Set(tree.members.map((m) => m.id));
  const publicUnionIds = new Set(tree.unions.map((u) => u.id));
  const secretMemberIds = new Set<string>();
  const secretUnionIds = new Set<string>();

  const members = [...tree.members];
  const unions = [...tree.unions];

  if (secret) {
    for (const sm of secret.members ?? []) {
      secretMemberIds.add(sm.id);
      if (!publicMemberIds.has(sm.id)) {
        members.push(sm);
      }
    }
    for (const su of secret.unions ?? []) {
      secretUnionIds.add(su.id);
      if (!publicUnionIds.has(su.id)) {
        unions.push(su);
      }
    }
  }

  return { members, unions, secretMemberIds, secretUnionIds };
}
