"use client";

import { RedCap } from "@/components/character/etmos/Cordel";
import { Stamp } from "@/components/character/etmos/Stamp";
import { EtmosRootsHeader } from "./EtmosRootsHeader";
import "./etmos-roots.css";
import "./beyonders-world.css";
import "./v5-schrecknet.css";
import "./v20-codex-world.css";
import "./assimilacao-world.css";
import { safeUuid } from "@/lib/utils";
import {
  BookOpen,
  Edit3,
  Eye,
  EyeOff,
  GitFork,
  Lock,
  Network,
  Plus,
  Radio,
  Sparkles,
  Trash2,
  User,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { WodSymbol } from "@/components/rpg/WodSymbol";
import { WOD_LOGOS } from "@/lib/v5/wodAssets";
import { DetailDrawer, InfoboxRow } from "@/components/ui/DetailDrawer";
import { VvdStageFrame } from "@/components/shared/VvdStageFrame";
import { VvdTabBar } from "@/components/shared/VvdTabBar";
import dynamic from "next/dynamic";
import { Modal } from "@/components/ui/Modal";
import { PageHeroHeader } from "@/components/ui/PageHeroHeader";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { useToast } from "@/components/ui/ToastProvider";
import {
  StructuredTreeCanvas,
  STATUS_BADGE,
  type ResolvedMemberDisplay,
  type TreeQuickActionDirection,
} from "@/components/wiki/StructuredTreeCanvas";
import {
  TreeMemberModal,
  type TreeMemberSavePayload,
} from "@/components/wiki/TreeMemberModal";
import { subscribeCampaignCharacters } from "@/lib/firebase/characterSubscriptions";
import {
  createFamilyTree,
  deleteFamilyTree,
  saveFamilyTreeSecret,
  subscribeFamilyTreeSecrets,
  subscribeFamilyTrees,
  updateFamilyTree,
} from "@/lib/firebase/familyTrees";
import { publishSpotlight } from "@/lib/firebase/live";
import { subscribeTimelineEvents } from "@/lib/firebase/timeline";
import {
  createNpc,
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
  subscribeNpcDirectory,
} from "@/lib/firebase/wiki";
import { isCampaignStoryteller } from "@/lib/systems/permissions";
import type {
  CampaignFaction,
  CampaignLocation,
  CharacterData,
  FamilyTreeMember,
  FamilyTreeMode,
  FamilyTreeRecord,
  FamilyTreeScope,
  FamilyTreeSecretRecord,
  FamilyTreeUnion,
  NpcComposite,
  NpcPublic,
  TimelineEvent,
} from "@/lib/v5/types";
import { mergePublicAndSecretTree, removeMemberCleanly } from "@/lib/wiki/treeLayout";

const MODE_LABELS: Record<FamilyTreeMode, string> = {
  family: "Família (Casais)",
  bloodline: "Linhagem (Sangue)",
  hierarchy: "Hierarquia",
};

const NightMap=dynamic(()=>import("../v5/NightMap").then(m=>m.NightMap));
const WorldGraphCanvas = dynamic(
  () => import("./WorldGraphCanvas").then((m) => m.WorldGraphCanvas),
  { ssr: false }
);
function makeLocalId(prefix: string): string {
  return prefix + "_" + safeUuid();
}

export function FamilyTreesHub() {
  const { campaign, member } = useCampaign();
  const { user } = useAuth();
  return <TreesView key={JSON.stringify([campaign.id, user?.uid ?? member.uid, isCampaignStoryteller(campaign, member)])} />;
}

function TreesView() {
  const { campaign, member } = useCampaign();
  const { user } = useAuth();
  const night=(campaign.system??"vtm_v5")==="vtm_v5";
  const etmos = campaign.system === "etmos";
  const Header = etmos ? EtmosRootsHeader : PageHeroHeader;
  const { pushToast } = useToast();
  const searchParams = useSearchParams();
  const isStoryteller = isCampaignStoryteller(campaign, member);
  const currentUid = user?.uid ?? member.uid;

  const [trees, setTrees] = useState<FamilyTreeRecord[]>([]);
  const [secretsMap, setSecretsMap] = useState<Record<string, FamilyTreeSecretRecord>>({});
  const [characters, setCharacters] = useState<CharacterData[]>([]);
  const [npcs, setNpcs] = useState<NpcPublic[]>([]);
  const [factions, setFactions] = useState<CampaignFaction[]>([]);
  const [viewMode, setViewMode] = useState<"trees" | "graph">("trees");
  const [graphNpcs, setGraphNpcs] = useState<NpcComposite[]>([]);
  const [graphLocations, setGraphLocations] = useState<CampaignLocation[]>([]);
  const [graphEvents, setGraphEvents] = useState<TimelineEvent[]>([]);

  useEffect(() => {
    if (viewMode !== "graph") return;
    const u1 = subscribeCampaignNpcs(campaign.id, isStoryteller, setGraphNpcs);
    const u2 = subscribeCampaignLocations(campaign.id, isStoryteller, setGraphLocations);
    const u3 = subscribeTimelineEvents(campaign.id, isStoryteller, setGraphEvents);
    return () => {
      u1();
      u2();
      u3();
    };
  }, [viewMode, campaign.id, isStoryteller]);

  const [activeTreeId, setActiveTreeId] = useState<string | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [inspectedMemberId, setInspectedMemberId] = useState<string | null>(null);

  // New Tree Modal
  const [newTreeOpen, setNewTreeOpen] = useState(false);
  const [newTreeName, setNewTreeName] = useState("");
  const [newTreeDesc, setNewTreeDesc] = useState("");
  const [newTreeMode, setNewTreeMode] = useState<FamilyTreeMode>("family");
  const [newTreeScope, setNewTreeScope] = useState<FamilyTreeScope>(
    isStoryteller ? "campaign" : "character"
  );
  const [newTreeCharId, setNewTreeCharId] = useState<string>("");
  const [newTreeVisible, setNewTreeVisible] = useState<boolean>(isStoryteller);
  const [creatingTree, setCreatingTree] = useState(false);
  const [treeError, setTreeError] = useState("");
  const newTreeForm = useId();
  const creatingRef = useRef(false);
  const closeNewTree = () => {
    if (creatingRef.current) return;
    setTreeError("");
    setNewTreeOpen(false);
  };

  // Member Modal state
  const [memberModalState, setMemberModalState] = useState<{
    open: boolean;
    kind: "root" | "edit" | TreeQuickActionDirection;
    anchorMember?: FamilyTreeMember;
    editingMember?: FamilyTreeMember;
  }>({ open: false, kind: "root" });

  useEffect(() => {
    const unsubTrees = subscribeFamilyTrees(campaign.id, isStoryteller, currentUid, setTrees);
    const unsubSecrets = subscribeFamilyTreeSecrets(
      campaign.id,
      isStoryteller,
      setSecretsMap
    );
    const unsubChars = subscribeCampaignCharacters(campaign.id, setCharacters);
    const unsubNpcs = subscribeNpcDirectory(campaign.id, isStoryteller, setNpcs, error =>
          pushToast({ title: "Erro ao carregar NPCs", description: formatFirebaseError(error), variant: "error" }));
    const unsubFactions = subscribeCampaignFactions(
      campaign.id,
      isStoryteller,
      setFactions
    );

    return () => {
      unsubTrees();
      unsubSecrets();
      unsubChars();
      unsubNpcs();
      unsubFactions();
    };
  }, [campaign.id, isStoryteller, currentUid, pushToast]);

  // Sync deep link params (?tree=...&focus=...)
  useEffect(() => {
    const paramTree = searchParams?.get("tree");
    const paramFocus = searchParams?.get("focus");
    if (paramTree && trees.some((t) => t.id === paramTree)) {
      setActiveTreeId(paramTree);
    } else if (!activeTreeId && trees.length > 0) {
      setActiveTreeId(trees[0].id);
    } else if (activeTreeId && !trees.some((t) => t.id === activeTreeId)) {
      setActiveTreeId(trees[0]?.id ?? null);
    }
    if (paramFocus) {
      setSelectedMemberId(paramFocus);
    }
  }, [trees, searchParams, activeTreeId]);

  const activeTree = useMemo(
    () => trees.find((t) => t.id === activeTreeId) ?? null,
    [trees, activeTreeId]
  );

  const canEditActiveTree = useMemo(() => {
    if (!activeTree) return false;
    if (isStoryteller) return true;
    return activeTree.scope === "character" && activeTree.createdBy === currentUid;
  }, [activeTree, isStoryteller, currentUid]);

  useEffect(() => {
    if (!canEditActiveTree && editMode) {
      setEditMode(false);
    }
  }, [canEditActiveTree, editMode]);

  const mergedTree = useMemo(() => {
    if (!activeTree) {
      return {
        members: [] as FamilyTreeMember[],
        unions: [] as FamilyTreeUnion[],
        secretMemberIds: new Set<string>(),
        secretUnionIds: new Set<string>(),
      };
    }
    const secret = isStoryteller ? secretsMap[activeTree.id] : null;
    return mergePublicAndSecretTree(activeTree, secret);
  }, [activeTree, isStoryteller, secretsMap]);

  const charById = useMemo(
    () => new Map(characters.map((c) => [c.id, c])),
    [characters]
  );
  const npcById = useMemo(() => new Map(npcs.map((n) => [n.id, n])), [npcs]);
  const factionById = useMemo(
    () => new Map(factions.map((f) => [f.id, f])),
    [factions]
  );

  const resolveDisplay = useCallback(
    (m: FamilyTreeMember): ResolvedMemberDisplay => {
      if (m.linkedType === "character" && m.linkedId) {
        const c = charById.get(m.linkedId);
        if (c) {
          return {
            name: c.name,
            avatarUrl: c.avatarUrl ?? m.avatarUrl,
            subtitle: c.clan || "Personagem",
          };
        }
      }
      if (m.linkedType === "npc" && m.linkedId) {
        const n = npcById.get(m.linkedId);
        if (n) {
          return {
            name: n.name,
            avatarUrl: n.avatarUrl ?? m.avatarUrl,
            subtitle: "NPC",
          };
        }
      }
      if (m.linkedType === "faction" && m.linkedId) {
        const f = factionById.get(m.linkedId);
        if (f) {
          return {
            name: f.name,
            avatarUrl: f.crestUrl ?? m.avatarUrl,
            subtitle: "Facção",
          };
        }
      }
      return { name: m.name, avatarUrl: m.avatarUrl };
    },
    [charById, npcById, factionById]
  );

  const ownCharacters = useMemo(
    () =>
      isStoryteller
        ? characters
        : characters.filter((c) => c.userId === currentUid),
    [characters, isStoryteller, currentUid]
  );

  const campaignTrees = useMemo(
    () => trees.filter((t) => t.scope === "campaign"),
    [trees]
  );
  const characterTrees = useMemo(
    () => trees.filter((t) => t.scope === "character"),
    [trees]
  );

  const persistMergedChanges = async (
    nextMembers: FamilyTreeMember[],
    nextUnions: FamilyTreeUnion[],
    nextSecretMemberIds: Set<string>,
    nextSecretUnionIds: Set<string>
  ) => {
    if (!activeTree) return;
    if (night) {
      for (const edge of nextUnions) {
        if (edge.id.startsWith("v5-") && edge.partnerIds.some(id=>nextSecretMemberIds.has(id))) nextSecretUnionIds.add(edge.id);
      }
    }
    const publicMembers = nextMembers.filter((m) => !nextSecretMemberIds.has(m.id));
    const publicUnions = nextUnions.filter((u) => !nextSecretUnionIds.has(u.id));

    await Promise.all([
      updateFamilyTree(campaign.id, activeTree.id, {
        members: publicMembers,
        unions: publicUnions,
      }),
      isStoryteller
        ? saveFamilyTreeSecret(campaign.id, activeTree.id, {
            members: nextMembers.filter((m) => nextSecretMemberIds.has(m.id)),
            unions: nextUnions.filter((u) => nextSecretUnionIds.has(u.id)),
            updatedBy: currentUid,
          })
        : Promise.resolve(),
    ]);
  };

  const handleSaveMember = async (payload: TreeMemberSavePayload) => {
    if (!activeTree) return;
    const { kind, anchorMember, editingMember } = memberModalState;

    const nextMembers = [...mergedTree.members];
    const nextUnions = [...mergedTree.unions];
    const nextSecretMembers = new Set(mergedTree.secretMemberIds);
    const nextSecretUnions = new Set(mergedTree.secretUnionIds);

    if (kind === "edit" && editingMember) {
      const idx = nextMembers.findIndex((m) => m.id === editingMember.id);
      if (idx >= 0) {
        nextMembers[idx] = {
          ...nextMembers[idx],
          ...payload.member,
        };
      }
      if (isStoryteller) {
        if (payload.isSecret) nextSecretMembers.add(editingMember.id);
        else nextSecretMembers.delete(editingMember.id);
      }
    } else {
      const newId = makeLocalId("mem");
      if (isStoryteller && payload.isSecret) {
        nextSecretMembers.add(newId);
      }

      if (kind === "root") {
        nextMembers.push({
          id: newId,
          ...payload.member,
          parentMemberId: null,
          parentUnionId: null,
        });
      } else if (kind === "parent" && anchorMember) {
        const anchorIdx = nextMembers.findIndex((m) => m.id === anchorMember.id);
        nextMembers.push({
          id: newId,
          ...payload.member,
          parentMemberId: null,
          parentUnionId: null,
        });

        if (activeTree.mode === "family") {
          const unionId = makeLocalId("uni");
          nextUnions.push({
            id: unionId,
            partnerIds: [newId],
            status: "partners",
          });
          if (payload.isSecret) nextSecretUnions.add(unionId);
          if (anchorIdx >= 0) {
            nextMembers[anchorIdx] = {
              ...nextMembers[anchorIdx],
              parentMemberId: null,
              parentUnionId: unionId,
            };
          }
        } else if (anchorIdx >= 0) {
          nextMembers[anchorIdx] = {
            ...nextMembers[anchorIdx],
            parentMemberId: newId,
          };
        }
      } else if (kind === "partner" && anchorMember) {
        nextMembers.push({
          id: newId,
          ...payload.member,
          parentMemberId: null,
          parentUnionId: null,
        });

        // If anchor already has a solo union, complete it; otherwise create a new union
        const soloUnionIdx = nextUnions.findIndex(
          (u) => u.partnerIds.length === 1 && u.partnerIds.includes(anchorMember.id)
        );
        if (soloUnionIdx >= 0) {
          nextUnions[soloUnionIdx] = {
            ...nextUnions[soloUnionIdx],
            partnerIds: [anchorMember.id, newId],
            status: payload.unionStatus ?? nextUnions[soloUnionIdx].status,
          };
        } else {
          const unionId = makeLocalId("uni");
          nextUnions.push({
            id: unionId,
            partnerIds: [anchorMember.id, newId],
            status: payload.unionStatus ?? "married",
          });
          if (payload.isSecret) nextSecretUnions.add(unionId);
        }
      } else if (kind === "child" && anchorMember) {
        let parentUnionId: string | null = null;
        let parentMemberId: string | null = anchorMember.id;

        if (activeTree.mode === "family") {
          if (payload.selectedUnionId) {
            parentUnionId = payload.selectedUnionId;
            parentMemberId = null;
          } else {
            const existingUnion = nextUnions.find((u) =>
              u.partnerIds.includes(anchorMember.id)
            );
            if (existingUnion && payload.selectedUnionId !== "") {
              parentUnionId = existingUnion.id;
              parentMemberId = null;
            }
          }
        }

        const autoGen =
          activeTree.mode === "bloodline" &&
          payload.member.generation == null &&
          typeof anchorMember.generation === "number"
            ? anchorMember.generation + 1
            : payload.member.generation;

        nextMembers.push({
          id: newId,
          ...payload.member,
          generation: autoGen,
          parentMemberId,
          parentUnionId,
        });
      }

      setSelectedMemberId(newId);
    }

    await persistMergedChanges(
      nextMembers,
      nextUnions,
      nextSecretMembers,
      nextSecretUnions
    );
    pushToast({ title: "Árvore atualizada", variant: "success" });
  };

  const handleDeleteMember = async (target: FamilyTreeMember) => {
    if (!activeTree) return;
    const cleaned = removeMemberCleanly(
      mergedTree.members,
      mergedTree.unions,
      target.id
    );
    const nextSecretMembers = new Set(mergedTree.secretMemberIds);
    nextSecretMembers.delete(target.id);
    const remainingUnionIds = new Set(cleaned.unions.map((u) => u.id));
    const nextSecretUnions = new Set(
      Array.from(mergedTree.secretUnionIds).filter((uid) => remainingUnionIds.has(uid))
    );

    await persistMergedChanges(
      cleaned.members,
      cleaned.unions,
      nextSecretMembers,
      nextSecretUnions
    );
    if (selectedMemberId === target.id) setSelectedMemberId(null);
    if (inspectedMemberId === target.id) setInspectedMemberId(null);
    pushToast({ title: `${resolveDisplay(target).name} removido(a)`, variant: "info" });
  };

  const handlePromoteToNpc = async (target: FamilyTreeMember) => {
    if (!activeTree || !isStoryteller || target.linkedType !== "custom") return;
    try {
      const npcId = await createNpc(campaign.id, {
        name: target.name,
        avatarUrl: target.avatarUrl,
        visibilityState: mergedTree.secretMemberIds.has(target.id)
          ? "hidden"
          : "revealed",
        status: target.status === "unknown" ? "alive" : target.status,
        relationship: "neutral",
        roleTitle: target.roleLabel,
        affiliation: activeTree.name,
        factionId: null,
        locationId: null,
        publicBio: target.notes,
      });

      const nextMembers = mergedTree.members.map((m) =>
        m.id === target.id
          ? { ...m, linkedType: "npc" as const, linkedId: npcId }
          : m
      );
      await persistMergedChanges(
        nextMembers,
        mergedTree.unions,
        mergedTree.secretMemberIds,
        mergedTree.secretUnionIds
      );
      pushToast({
        title: "Promovido para NPC da Wiki",
        description: `${target.name} agora existe na aba NPCs.`,
        variant: "success",
      });
    } catch (err) {
      pushToast({
        title: "Erro ao promover NPC",
        description: err instanceof Error ? err.message : "Falha inesperada.",
        variant: "error",
      });
    }
  };

  const handleCreateTree = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTreeName.trim() || creatingRef.current) return;
    creatingRef.current = true;
    setTreeError("");
    setCreatingTree(true);
    try {
      const initialMembers: FamilyTreeMember[] = [];
      const effectiveScope: FamilyTreeScope = isStoryteller ? newTreeScope : "character";
      const ownerChar =
        effectiveScope === "character" && newTreeCharId
          ? charById.get(newTreeCharId) ?? null
          : null;

      if (ownerChar) {
        initialMembers.push({
          id: makeLocalId("mem"),
          linkedType: "character",
          linkedId: ownerChar.id,
          name: ownerChar.name,
          roleLabel: ownerChar.clan || "Personagem",
          avatarUrl: ownerChar.avatarUrl ?? null,
          status: "alive",
          generation:
            typeof ownerChar.generation === "number" ? ownerChar.generation : null,
          notes: "",
          parentMemberId: null,
          parentUnionId: null,
        });
      }

      const id = await createFamilyTree(campaign.id, {
        name: newTreeName.trim(),
        description: newTreeDesc.trim(),
        mode: newTreeMode,
        scope: effectiveScope,
        ownerCharacterId: ownerChar ? ownerChar.id : null,
        createdBy: currentUid,
        isVisible: newTreeVisible,
        members: initialMembers,
        unions: [],
      });
      setActiveTreeId(id);
      setEditMode(true);
      setNewTreeOpen(false);
      setNewTreeName("");
      setNewTreeDesc("");
      pushToast({ title: "Árvore criada", variant: "success" });
    } catch (err) {
      setTreeError("Não foi possível criar a árvore. " + formatFirebaseError(err));
    } finally {
      creatingRef.current = false;
      setCreatingTree(false);
    }
  };

  const handleToggleVisibility = async () => {
    if (!activeTree || !canEditActiveTree) return;
    await updateFamilyTree(campaign.id, activeTree.id, {
      isVisible: !activeTree.isVisible,
    });
    pushToast({
      title: activeTree.isVisible
        ? "Árvore agora está privada"
        : "Árvore visível para a mesa",
      variant: "info",
    });
  };

  const handleDeleteTree = async () => {
    if (!activeTree || !canEditActiveTree) return;
    await deleteFamilyTree(campaign.id, activeTree.id, isStoryteller);
    setActiveTreeId(null);
    pushToast({ title: "Árvore removida", variant: "info" });
  };

  const anchorUnionsForModal = useMemo(() => {
    if (
      memberModalState.kind !== "child" ||
      !memberModalState.anchorMember ||
      activeTree?.mode !== "family"
    ) {
      return [];
    }
    const anchor = memberModalState.anchorMember;
    return mergedTree.unions
      .filter((u) => u.partnerIds.includes(anchor.id))
      .map((u) => {
        const names = u.partnerIds
          .map((pid) => {
            const m = mergedTree.members.find((mem) => mem.id === pid);
            return m ? resolveDisplay(m).name : "?";
          })
          .join(" + ");
        return { union: u, label: names || "União" };
      });
  }, [memberModalState, activeTree?.mode, mergedTree, resolveDisplay]);

  const inspectedMember = useMemo(
    () => mergedTree.members.find((m) => m.id === inspectedMemberId) ?? null,
    [mergedTree.members, inspectedMemberId]
  );

  const canvas=activeTree&& (
          <StructuredTreeCanvas
            key={etmos ? activeTree.id : undefined}
            etmos={etmos}
            campaignSystem={campaign.system ?? "generic"}
            treeId={activeTree.id}
            members={mergedTree.members}
            unions={night?mergedTree.unions.filter(e=>!e.id.startsWith("v5-")):mergedTree.unions}
            mode={activeTree.mode}
            editMode={editMode && canEditActiveTree}
            isStoryteller={isStoryteller}
            secretMemberIds={mergedTree.secretMemberIds}
            secretUnionIds={mergedTree.secretUnionIds}
            selectedMemberId={selectedMemberId}
            onSelectMember={setSelectedMemberId}
            onInspectMember={(m) => setInspectedMemberId(m.id)}
            onQuickAdd={(anchor, direction) =>
              setMemberModalState({ open: true, kind: direction, anchorMember: anchor })
            }
            onEditMember={(m) =>
              setMemberModalState({ open: true, kind: "edit", editingMember: m })
            }
            onDeleteMember={handleDeleteMember}
            onPromoteToNpc={handlePromoteToNpc}
            onAddRootMember={() => setMemberModalState({ open: true, kind: "root" })}
            resolveDisplay={resolveDisplay}
          />
  );
  return (
    <div className={`mx-auto max-w-7xl ${night?"night-map":""} space-y-4 px-3 py-4 sm:px-6 sm:py-6 ${etmos ? "bv-roots" : ""}`}>
      <Header
        title="Árvores & Linhagens"
        subtitle="Monte árvores genealógicas com múltiplos casamentos, linhagens de sangue por geração ou hierarquias de facção."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {activeTree && canEditActiveTree && (
              <div className="inline-flex rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-1">
                <button
                  type="button"
                  aria-pressed={!editMode}
                  onClick={() => setEditMode(false)}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition ${
                    !editMode
                      ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {etmos ? <Stamp kind="livro" /> : <BookOpen className="h-3.5 w-3.5" />}
                  Leitura
                </button>
                <button
                  type="button"
                  aria-pressed={editMode}
                  onClick={() => setEditMode(true)}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition ${
                    editMode
                      ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {etmos ? <Stamp kind="pena" /> : <Edit3 className="h-3.5 w-3.5" />}
                  Edição
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setNewTreeScope(isStoryteller ? "campaign" : "character");
                setNewTreeVisible(isStoryteller);
                setNewTreeCharId(ownCharacters[0]?.id ?? "");
                setNewTreeOpen(true);
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3.5 text-xs font-semibold text-[var(--accent-foreground)] shadow-sm hover:opacity-90"
            >
              <Plus className="h-4 w-4" />
              Nova Árvore
            </button>
          </div>
        }
      />

      {/* Mode Switcher: Árvores vs Grafo do Mundo */}
      <VvdTabBar
        ariaLabel="Modo de visualização de relações"
        activeId={viewMode}
        onChange={setViewMode}
        tabs={[
          { id: "trees", label: "Árvores & Linhagens", icon: <GitFork className="h-3.5 w-3.5" /> },
          { id: "graph", label: "Grafo do Mundo", icon: <Network className="h-3.5 w-3.5" /> },
        ]}
      />

      {viewMode === "graph" ? (
        <VvdStageFrame
          title="Grafo do Mundo"
          subtitle="Rede orgânica de vínculos entre NPCs, facções, locais e eventos."
          icon={<Network className="h-4 w-4" />}
        >
          <WorldGraphCanvas
            campaignId={campaign.id}
            npcs={graphNpcs}
            factions={factions}
            locations={graphLocations}
            events={graphEvents}
            isStoryteller={isStoryteller}
          />
        </VvdStageFrame>
      ) : (
        <>
      {/* Horizontal Scrollable Tree Selector */}
      <div data-trees className="flex items-center gap-2 overflow-x-auto pb-1">
        {campaignTrees.map((t) => {
          const active = t.id === activeTree?.id;
          return (
            <button
              key={t.id}
              aria-pressed={active}
              type="button"
              onClick={() => {
                setActiveTreeId(t.id);
                setSelectedMemberId(null);
              }}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                active
                  ? "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--text-primary)]"
                  : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {etmos ? <Stamp kind="turma" /> : <GitFork className="h-3.5 w-3.5 text-[var(--accent)]" />}
              <span>{t.name}</span>
              {!t.isVisible && <Lock className="h-3 w-3 text-[var(--text-muted)]" />}
            </button>
          );
        })}

        {characterTrees.map((t) => {
          const active = t.id === activeTree?.id;
          return (
            <button
              key={t.id}
              aria-pressed={active}
              type="button"
              onClick={() => {
                setActiveTreeId(t.id);
                setSelectedMemberId(null);
              }}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                active
                  ? "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--text-primary)]"
                  : "border-[var(--border)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {etmos ? <Stamp kind="saci" /> : <User className="h-3.5 w-3.5 text-sky-400" />}
              <span>{t.name}</span>
              {!t.isVisible && <Lock className="h-3 w-3 text-[var(--text-muted)]" />}
            </button>
          );
        })}
      </div>

      {/* Active Tree Info & Controls Bar */}
      {activeTree ? (
        <div className="space-y-3">
          <div data-tree-info className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]/80 px-3 py-2.5">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-bold text-[var(--text-primary)]">
                  {activeTree.name}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-md bg-[var(--bg-raised)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-secondary)]">
                  {!etmos && activeTree.mode === "bloodline" ? (
                    <WodSymbol
                      src={WOD_LOGOS.vtmAnkhWhite}
                      className="h-3 w-3 text-[var(--accent-muted)]"
                    />
                  ) : null}
                  {etmos && activeTree.mode === "bloodline" ? "Linhagem" : MODE_LABELS[activeTree.mode]}
                </span>
                <span className="text-[11px] text-[var(--text-muted)]">
                  {mergedTree.members.length} {mergedTree.members.length === 1 ? "membro" : "membros"}
                </span>
              </div>
              {activeTree.description && (
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {activeTree.description}
                </p>
              )}
            </div>

            {canEditActiveTree && (
              <div className="flex flex-wrap items-center gap-1.5">
                {editMode && (
                  <button
                    type="button"
                    onClick={() => setMemberModalState({ open: true, kind: "root" })}
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-raised)] px-2.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Nova Raiz
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleToggleVisibility}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-raised)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  {activeTree.isVisible ? (
                    <>
                      <Eye className="h-3.5 w-3.5 text-emerald-400" />
                      Visível à mesa
                    </>
                  ) : (
                    <>
                      <EyeOff className="h-3.5 w-3.5 text-amber-400" />
                      {activeTree.scope === "character"
                        ? "Só Você + Mestre"
                        : "Oculta (Mestre)"}
                    </>
                  )}
                </button>

                {editMode && (
                  <button
                    type="button"
                    onClick={handleDeleteTree}
                    title="Apagar esta árvore"
                    className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 text-xs font-medium text-red-400 hover:bg-red-500/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>

          {night?<NightMap key={activeTree.id} members={mergedTree.members} edges={mergedTree.unions}
            hidden={mergedTree.secretMemberIds} privateEdges={mergedTree.secretUnionIds}
            resolve={resolveDisplay} edit={editMode&&canEditActiveTree}
            save={(edges,secrets)=>persistMergedChanges(mergedTree.members,edges,mergedTree.secretMemberIds,secrets)}
            create={()=>setMemberModalState({open:true,kind:"root"})}
            inspect={m=>editMode&&canEditActiveTree?setMemberModalState({open:true,kind:"edit",editingMember:m}):setInspectedMemberId(m.id)}>
            {canvas}
          </NightMap>:canvas}
        </div>
      ) : (
        <div data-roots-empty className="flex flex-col items-center justify-center rounded-[var(--radius-card)] border border-dashed border-[var(--border)] bg-[var(--bg-surface)]/50 p-10 text-center">
          {etmos ? <RedCap /> : <Users className="h-10 w-10 text-[var(--text-muted)]" />}
          <h3 className="mt-3 text-base font-semibold text-[var(--text-primary)]">
            Nenhuma árvore criada ainda
          </h3>
          <p className="mt-1 max-w-md text-xs text-[var(--text-secondary)]">
            {etmos ? "Ligue os membros de uma família, linhagem ou grupo de Brasilis." : "Crie a primeira árvore genealógica, linhagem vampírica ou organograma da campanha."} Jogadores também podem montar a árvore de seus personagens.
          </p>
          <button
            type="button"
            onClick={() => {
              setNewTreeScope(isStoryteller ? "campaign" : "character");
              setNewTreeVisible(isStoryteller);
              setNewTreeCharId(ownCharacters[0]?.id ?? "");
              setNewTreeOpen(true);
            }}
            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-foreground)] hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            Criar Primeira Árvore
          </button>
        </div>
      )}
        </>
      )}

      {/* Create New Tree Modal */}
      <Modal
        open={newTreeOpen}
        onClose={closeNewTree}
        title="Nova Árvore / Linhagem"
        maxWidthClass="max-w-lg"
        footer={
          <div className="space-y-2">
            {treeError && <p role="alert" className="text-sm">{treeError}</p>}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                disabled={creatingTree}
                onClick={closeNewTree}
                className="min-h-11 rounded-[var(--radius-control)] border border-[var(--border)] px-4 text-sm font-medium text-[var(--text-secondary)]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                form={newTreeForm}
                disabled={creatingTree || !newTreeName.trim()}
                className="min-h-11 rounded-[var(--radius-control)] bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-foreground)] hover:opacity-90 disabled:opacity-50"
              >
                {creatingTree ? "Criando..." : "Criar Árvore"}
              </button>
            </div>
          </div>
        }
      >
        <form id={newTreeForm} onSubmit={handleCreateTree} aria-busy={creatingTree}>
          <fieldset disabled={creatingTree} className="min-w-0 space-y-4 font-sans">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                Nome da Árvore *
              </span>
              <input
                type="text"
                required
                maxLength={120}
                value={newTreeName}
                onChange={(e) => setNewTreeName(e.target.value)}
                placeholder={etmos ? "Ex: Guardiões da Mata" : "Ex: Família Moretti ou Linhagem do Príncipe"}
                className="min-h-11 w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Modo</span>
              <select
                aria-describedby={newTreeForm + "-mode"}
                value={newTreeMode}
                onChange={(e) => setNewTreeMode(e.target.value as FamilyTreeMode)}
                className="min-h-11 w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
              >
                <option value="family">Família</option>
                <option value="bloodline">{etmos ? "Linhagem por geração" : "Linhagem de Sangue"}</option>
                {isStoryteller && (
                  <option value="hierarchy">Hierarquia de facção</option>
                )}
              </select>
            </label>
            <p id={newTreeForm + "-mode"} className="text-sm text-[var(--text-secondary)]">
              {newTreeMode === "family"
                ? "Organize casais, uniões e filhos de diferentes relacionamentos."
                : newTreeMode === "hierarchy"
                  ? "Mostre quem lidera cada ramo da organização."
                  : etmos ? "Ligue antecessores e sucessores por geração." : "Ligue cada Senhor às suas Crias por geração."}
            </p>

            {isStoryteller && (
              <label className="block space-y-1">
                <span className="text-xs font-medium text-[var(--text-secondary)]">Escopo</span>
                <select
                  value={newTreeScope}
                  onChange={(e) => setNewTreeScope(e.target.value as FamilyTreeScope)}
                  className="min-h-11 w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
                >
                  <option value="campaign">Árvore da Crônica (Mestre)</option>
                  <option value="character">Árvore de Personagem</option>
                </select>
              </label>
            )}

            {(newTreeScope === "character" || !isStoryteller) && ownCharacters.length > 0 && (
              <label className="block space-y-1">
                <span className="text-xs font-medium text-[var(--text-secondary)]">
                  Personagem (card inicial)
                </span>
                <select
                  value={newTreeCharId}
                  onChange={(e) => setNewTreeCharId(e.target.value)}
                  className="min-h-11 w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
                >
                  <option value="">Começar vazia</option>
                  {ownCharacters.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.clan || "Ficha"})
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label className="block space-y-1">
              <span className="text-xs font-medium text-[var(--text-secondary)]">
                Descrição (opcional)
              </span>
              <textarea
                rows={2}
                maxLength={1000}
                value={newTreeDesc}
                onChange={(e) => setNewTreeDesc(e.target.value)}
                className="min-h-11 w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
              />
            </label>

            <label className="flex min-h-11 cursor-pointer items-center justify-between rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2.5">
              <span className="text-xs font-medium text-[var(--text-primary)]">
                {newTreeVisible
                  ? "Visível para toda a mesa"
                  : "Privada (Só Você e o Mestre)"}
              </span>
              <input
                type="checkbox"
                checked={newTreeVisible}
                onChange={(e) => setNewTreeVisible(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
            </label>
          </fieldset>
        </form>
      </Modal>

      {/* Add / Edit Member Modal */}
      {activeTree && canEditActiveTree && (
        <TreeMemberModal key={activeTree.id} night={night}
          etmos={etmos}
          open={memberModalState.open}
          onClose={() => setMemberModalState({ open: false, kind: "root" })}
          title={
            memberModalState.kind === "edit"
              ? "Editar Membro"
              : memberModalState.kind === "parent"
                ? activeTree.mode === "family"
                  ? "Adicionar Pai / Mãe"
                  : activeTree.mode === "bloodline"
                    ? (etmos ? "Adicionar Antecessor" : "Adicionar Senhor")
                    : "Adicionar Superior"
                : memberModalState.kind === "partner"
                  ? "Adicionar Parceiro(a)"
                  : memberModalState.kind === "child"
                    ? activeTree.mode === "family"
                      ? "Adicionar Filho(a)"
                      : activeTree.mode === "bloodline"
                        ? (etmos ? "Adicionar Sucessor" : "Adicionar Cria")
                        : "Adicionar Subordinado"
                    : "Adicionar Membro Raiz"
          }
          mode={activeTree.mode}
          isStoryteller={isStoryteller}
          initialMember={memberModalState.editingMember ?? null}
          initialSecret={
            memberModalState.editingMember
              ? mergedTree.secretMemberIds.has(memberModalState.editingMember.id)
              : false
          }
          showUnionStatus={memberModalState.kind === "partner"}
          anchorUnions={anchorUnionsForModal}
          characters={characters}
          npcs={npcs}
          factions={factions}
          onSave={handleSaveMember}
        />
      )}

      {/* Read Mode Detail Drawer */}
      <DetailDrawer
        open={Boolean(inspectedMember)}
        onClose={() => setInspectedMemberId(null)}
        title={inspectedMember ? resolveDisplay(inspectedMember).name : ""}
        subtitle={
          inspectedMember?.roleLabel ||
          (inspectedMember ? resolveDisplay(inspectedMember).subtitle : undefined)
        }
        coverUrl={inspectedMember ? resolveDisplay(inspectedMember).avatarUrl : null}
        coverFallbackIcon={etmos ? <RedCap /> : undefined}
        seed={inspectedMember?.id}
        headerActions={
          inspectedMember && (
            <div data-member-links className="flex flex-wrap gap-2">
              {inspectedMember.linkedType === "character" && inspectedMember.linkedId && (
                <Link
                  href={`/c/${campaign.id}/characters/${inspectedMember.linkedId}`}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-raised)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)]"
                >
                  {etmos && <Stamp kind="livro" />}
                  Abrir Ficha
                </Link>
              )}
              {inspectedMember.linkedType === "npc" && inspectedMember.linkedId && (
                <Link
                  href={`/c/${campaign.id}/npcs`}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-raised)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)]"
                >
                  {etmos && <Stamp kind="turma" />}
                  Ver nos NPCs
                </Link>
              )}
              {isStoryteller && inspectedMember.linkedType === "custom" && (
                <button
                  type="button"
                  onClick={() => handlePromoteToNpc(inspectedMember)}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--accent)]/40 bg-[var(--accent)]/15 px-3 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)]/25"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Promover para NPC
                </button>
              )}
              {isStoryteller && (
                <button
                  type="button"
                  onClick={async () => {
                    const disp = resolveDisplay(inspectedMember);
                    await publishSpotlight(campaign.id, {
                      kind: "npc",
                      title: disp.name,
                      subtitle: inspectedMember.roleLabel || disp.subtitle,
                      imageUrl: disp.avatarUrl,
                      body: inspectedMember.notes,
                      triggeredBy: currentUid,
                    });
                    pushToast({ title: "Spotlight enviado para a mesa", variant: "success" });
                  }}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 text-xs font-semibold text-[var(--accent-foreground)] hover:opacity-90"
                >
                  <Radio className="h-3.5 w-3.5" />
                  Spotlight
                </button>
              )}
            </div>
          )
        }
        infobox={
          inspectedMember && (
            <>
              <InfoboxRow label="Status">
                {STATUS_BADGE[inspectedMember.status]?.label ?? inspectedMember.status}
              </InfoboxRow>
              {inspectedMember.generation && (
                <InfoboxRow label="Geração">{inspectedMember.generation}ª Geração</InfoboxRow>
              )}
              {inspectedMember.relationTag && (
                <InfoboxRow label="Vínculo">{inspectedMember.relationTag}</InfoboxRow>
              )}
            </>
          )
        }
      >
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--text-secondary)]">
          {inspectedMember?.notes || "Nenhuma nota registrada para este membro."}
        </p>
      </DetailDrawer>
    </div>
  );
}
