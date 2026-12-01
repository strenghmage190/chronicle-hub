"use client";

import { GitFork, Lock, Plus } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { subscribeCharacter } from "@/lib/firebase/characters";
import { createFamilyTree, subscribeFamilyTrees } from "@/lib/firebase/familyTrees";
import { isCampaignStoryteller } from "@/lib/systems/permissions";
import type {
  CharacterData,
  FamilyTreeMember,
  FamilyTreeMode,
  FamilyTreeRecord,
} from "@/lib/v5/types";

function makeId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}`;
}

export function CharacterTreeShortcut({ characterId }: { characterId: string }) {
  const { campaign, member } = useCampaign();
  const { user } = useAuth();
  const { pushToast } = useToast();
  const router = useRouter();

  const isStoryteller = isCampaignStoryteller(campaign, member);
  const currentUid = user?.uid ?? member.uid;

  const [character, setCharacter] = useState<CharacterData | null>(null);
  const [trees, setTrees] = useState<FamilyTreeRecord[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [mode, setMode] = useState<FamilyTreeMode>("family");
  const [includeSire, setIncludeSire] = useState(true);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    const unsubChar = subscribeCharacter(campaign.id, characterId, setCharacter);
    const unsubTrees = subscribeFamilyTrees(
      campaign.id,
      isStoryteller,
      currentUid,
      setTrees
    );
    return () => {
      unsubChar();
      unsubTrees();
    };
  }, [campaign.id, characterId, isStoryteller, currentUid]);

  const ownerTree = useMemo(
    () => trees.find((t) => t.ownerCharacterId === characterId) ?? null,
    [trees, characterId]
  );

  if (!character) return null;

  const canCreate = isStoryteller || character.userId === currentUid;
  if (!ownerTree && !canCreate) return null;

  const hasSire = Boolean(character.sire?.trim());

  const handleCreate = async () => {
    setCreating(true);
    try {
      const charMemberId = makeId("mem");
      const members: FamilyTreeMember[] = [];
      let parentMemberId: string | null = null;

      if (mode === "bloodline" && hasSire && includeSire) {
        const sireId = makeId("mem");
        parentMemberId = sireId;
        members.push({
          id: sireId,
          linkedType: "custom",
          linkedId: null,
          name: character.sire.trim(),
          roleLabel: "Senhor",
          avatarUrl: null,
          status: "unknown",
          generation:
            typeof character.generation === "number"
              ? Math.max(1, character.generation - 1)
              : null,
          notes: "",
          parentMemberId: null,
          parentUnionId: null,
        });
      }

      members.push({
        id: charMemberId,
        linkedType: "character",
        linkedId: character.id,
        name: character.name,
        roleLabel: character.clan || "Personagem",
        avatarUrl: character.avatarUrl ?? null,
        status: "alive",
        generation:
          typeof character.generation === "number" ? character.generation : null,
        notes: "",
        parentMemberId,
        parentUnionId: null,
      });

      const treeId = await createFamilyTree(campaign.id, {
        name:
          mode === "bloodline"
            ? `Linhagem de ${character.name}`
            : `Família de ${character.name}`,
        description: `Árvore pessoal de ${character.name}`,
        mode,
        scope: "character",
        ownerCharacterId: character.id,
        createdBy: currentUid,
        isVisible: false,
        members,
        unions: [],
      });

      setModalOpen(false);
      pushToast({
        title: "Árvore criada (Privada: Só Você + Mestre)",
        variant: "success",
      });
      router.push(`/c/${campaign.id}/relations?tree=${treeId}`);
    } catch (err) {
      pushToast({
        title: "Erro ao criar árvore",
        description: err instanceof Error ? err.message : "Falha inesperada.",
        variant: "error",
      });
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]/80 px-3 py-2">
        <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <GitFork className="h-4 w-4 text-[var(--accent)]" />
          <span className="font-medium text-[var(--text-primary)]">
            Árvore Familiar / Linhagem
          </span>
          {ownerTree && !ownerTree.isVisible && (
            <span className="inline-flex items-center gap-1 rounded bg-[var(--bg-raised)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
              <Lock className="h-2.5 w-2.5" />
              Privada
            </span>
          )}
        </div>

        {ownerTree ? (
          <Link
            href={`/c/${campaign.id}/relations?tree=${ownerTree.id}`}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--accent)]/40 bg-[var(--accent)]/15 px-3 text-xs font-semibold text-[var(--accent)] hover:bg-[var(--accent)]/25"
          >
            <GitFork className="h-3.5 w-3.5" />
            Abrir Árvore ({ownerTree.members.length})
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-raised)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent)]"
          >
            <Plus className="h-3.5 w-3.5 text-[var(--accent)]" />
            Criar Árvore
          </button>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={`Árvore de ${character.name}`}
        maxWidthClass="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-xs text-[var(--text-secondary)]">
            A árvore nasce privada (visível apenas para você e o Mestre) e já começa com{" "}
            <strong className="text-[var(--text-primary)]">{character.name}</strong> no centro.
          </p>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setMode("family")}
              className={`rounded-xl border p-3 text-left transition ${
                mode === "family"
                  ? "border-[var(--accent)] bg-[var(--accent)]/15"
                  : "border-[var(--border)] bg-[var(--bg-surface)]"
              }`}
            >
              <p className="text-xs font-bold text-[var(--text-primary)]">Família</p>
              <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                Pais, casais e filhos
              </p>
            </button>
            <button
              type="button"
              onClick={() => setMode("bloodline")}
              className={`rounded-xl border p-3 text-left transition ${
                mode === "bloodline"
                  ? "border-[var(--accent)] bg-[var(--accent)]/15"
                  : "border-[var(--border)] bg-[var(--bg-surface)]"
              }`}
            >
              <p className="text-xs font-bold text-[var(--text-primary)]">Linhagem</p>
              <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                Senhor → Crias por Geração
              </p>
            </button>
          </div>

          {mode === "bloodline" && hasSire && (
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2.5">
              <span className="text-xs text-[var(--text-primary)]">
                Incluir Senhor ({character.sire}) acima
              </span>
              <input
                type="checkbox"
                checked={includeSire}
                onChange={(e) => setIncludeSire(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
            </label>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="min-h-[40px] rounded-xl border border-[var(--border)] px-4 text-xs font-medium text-[var(--text-secondary)]"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={creating}
              onClick={handleCreate}
              className="min-h-[40px] rounded-xl bg-[var(--accent)] px-4 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
            >
              {creating ? "Criando..." : "Criar e Abrir"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
