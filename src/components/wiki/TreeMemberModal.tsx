"use client";

import { Lock, Search, UserPlus, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { ImageUpload } from "@/components/ui/ImageUpload";
import {VampModal} from "../character/wizard/V5Poster";
import { Modal } from "@/components/ui/Modal";
import type {
  CampaignFaction,
  CharacterData,
  FamilyTreeMember,
  FamilyTreeMemberLinkType,
  FamilyTreeMemberStatus,
  FamilyTreeMode,
  FamilyTreeUnion,
  FamilyTreeUnionStatus,
  NpcPublic,
} from "@/lib/v5/types";

export interface TreeMemberSavePayload {
  member: Omit<FamilyTreeMember, "id" | "parentMemberId" | "parentUnionId">;
  isSecret: boolean;
  unionStatus?: FamilyTreeUnionStatus;
  selectedUnionId?: string | null;
}

interface TreeMemberModalProps {
  night?:boolean;
  etmos?: boolean;
  open: boolean;
  onClose: () => void;
  title: string;
  mode: FamilyTreeMode;
  isStoryteller: boolean;
  initialMember?: FamilyTreeMember | null;
  initialSecret?: boolean;
  showUnionStatus?: boolean;
  anchorUnions?: Array<{ union: FamilyTreeUnion; label: string }>;
  characters: CharacterData[];
  npcs: NpcPublic[];
  factions: CampaignFaction[];
  onSave: (payload: TreeMemberSavePayload) => Promise<void> | void;
}

export function TreeMemberModal({
  night=false,
  etmos = false,
  open,
  onClose,
  title,
  mode,
  isStoryteller,
  initialMember,
  initialSecret = false,
  showUnionStatus = false,
  anchorUnions = [],
  characters,
  npcs,
  factions,
  onSave,
}: TreeMemberModalProps) {
  const [tab, setTab] = useState<"link" | "custom">(
    initialMember && initialMember.linkedType !== "custom" ? "link" : "custom"
  );
  const [search, setSearch] = useState("");
  const [linkedType, setLinkedType] = useState<FamilyTreeMemberLinkType>("custom");
  const [linkedId, setLinkedId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [roleLabel, setRoleLabel] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<FamilyTreeMemberStatus>("alive");
  const [generation, setGeneration] = useState<string>("");
  const [relationTag, setRelationTag] = useState("");
  const [notes, setNotes] = useState("");
  const [isSecret, setIsSecret] = useState(false);
  const [unionStatus, setUnionStatus] = useState<FamilyTreeUnionStatus>("married");
  const [selectedUnionId, setSelectedUnionId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (initialMember) {
      setTab(initialMember.linkedType === "custom" ? "custom" : "link");
      setLinkedType(initialMember.linkedType);
      setLinkedId(initialMember.linkedId);
      setName(initialMember.name);
      setRoleLabel(initialMember.roleLabel);
      setAvatarUrl(initialMember.avatarUrl);
      setStatus(initialMember.status);
      setGeneration(
        typeof initialMember.generation === "number" ? String(initialMember.generation) : ""
      );
      setRelationTag(initialMember.relationTag ?? "");
      setNotes(initialMember.notes);
      setIsSecret(initialSecret);
    } else {
      setTab("link");
      setLinkedType("custom");
      setLinkedId(null);
      setName("");
      setRoleLabel("");
      setAvatarUrl(null);
      setStatus("alive");
      setGeneration("");
      setRelationTag("");
      setNotes("");
      setIsSecret(initialSecret);
      setUnionStatus("married");
      setSelectedUnionId(anchorUnions[0]?.union.id ?? null);
    }
    setSearch("");
  }, [open, initialMember, initialSecret, anchorUnions]);

  const campaignEntities = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list: Array<{
      type: FamilyTreeMemberLinkType;
      id: string;
      name: string;
      subtitle: string;
      avatarUrl: string | null;
      generation?: number | null;
    }> = [];

    for (const c of characters) {
      list.push({
        type: "character",
        id: c.id,
        name: c.name,
        subtitle: `Ficha · ${c.clan || "Personagem"}`,
        avatarUrl: c.avatarUrl ?? null,
        generation: typeof c.generation === "number" ? c.generation : null,
      });
    }
    for (const n of npcs) {
      list.push({
        type: "npc",
        id: n.id,
        name: n.name,
        subtitle: "NPC da Campanha",
        avatarUrl: n.avatarUrl ?? null,
      });
    }
    if (mode === "hierarchy") {
      for (const f of factions) {
        list.push({
          type: "faction",
          id: f.id,
          name: f.name,
          subtitle: "Facção / Organização",
          avatarUrl: f.crestUrl ?? null,
        });
      }
    }

    if (!q) return list;
    return list.filter(
      (item) =>
        item.name.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q)
    );
  }, [characters, npcs, factions, mode, search]);

  const handlePickEntity = (item: (typeof campaignEntities)[number]) => {
    setLinkedType(item.type);
    setLinkedId(item.id);
    setName(item.name);
    setAvatarUrl(item.avatarUrl);
    if (!roleLabel) setRoleLabel(item.subtitle);
    if (item.generation && !generation) setGeneration(String(item.generation));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) return;
    setSaving(true);
    try {
      const parsedGen = generation.trim() ? Number(generation.trim()) : null;
      await onSave({
        member: {
          linkedType,
          linkedId,
          name: cleanName,
          roleLabel: roleLabel.trim(),
          avatarUrl,
          status,
          generation:
            parsedGen && Number.isFinite(parsedGen) ? Math.round(parsedGen) : null,
          relationTag: relationTag.trim() || undefined,
          notes: notes.trim(),
        },
        isSecret: isStoryteller ? isSecret : false,
        unionStatus: showUnionStatus ? unionStatus : undefined,
        selectedUnionId,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const form=(
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Tabs */}
        <div className="grid grid-cols-2 gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-1">
          <button
            type="button"
            aria-pressed={tab === "link"}
            onClick={() => setTab("link")}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition ${
              tab === "link"
                ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <Users className="h-3.5 w-3.5" />
            Vincular da Campanha
          </button>
          <button
            type="button"
            aria-pressed={tab === "custom"}
            onClick={() => {
              setTab("custom");
              if (!initialMember) {
                setLinkedType("custom");
                setLinkedId(null);
              }
            }}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg text-xs font-semibold transition ${
              tab === "custom"
                ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            <UserPlus className="h-3.5 w-3.5" />
            Pessoa Rápida
          </button>
        </div>

        {/* Link from campaign picker */}
        {tab === "link" && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2">
              <Search className="h-4 w-4 text-[var(--text-muted)]" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar ficha ou NPC..."
                className="w-full bg-transparent text-sm text-[var(--text-primary)] outline-none"
              />
            </div>
            <div className="max-h-44 space-y-1 overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]/60 p-1.5">
              {campaignEntities.length === 0 ? (
                <p className="p-3 text-center text-xs text-[var(--text-muted)]">
                  Nenhum personagem ou NPC encontrado. Use &ldquo;Pessoa Rápida&rdquo;.
                </p>
              ) : (
                campaignEntities.map((item) => {
                  const selected = linkedType === item.type && linkedId === item.id;
                  return (
                    <button
                      key={`${item.type}-${item.id}`}
                      type="button"
                      onClick={() => handlePickEntity(item)}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition ${
                        selected
                          ? "border border-[var(--accent)] bg-[var(--accent)]/15"
                          : "hover:bg-[var(--bg-raised)]"
                      }`}
                    >
                      {item.avatarUrl ? (
                        <img
                          src={item.avatarUrl}
                          alt={item.name}
                          className="h-8 w-8 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--bg-raised)] text-xs font-bold text-[var(--text-primary)]">
                          {item.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                          {item.name}
                        </p>
                        <p className="truncate text-[11px] text-[var(--text-muted)]">
                          {item.subtitle}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Fields */}
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Nome *</span>
            <input
              type="text"
              required
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={etmos ? "Ex: Rosa da Mata" : "Ex: Augusto Moretti"}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Papel / Epíteto
            </span>
            <input
              type="text"
              maxLength={80}
              value={roleLabel}
              onChange={(e) => setRoleLabel(e.target.value)}
              placeholder={etmos ? "Ex: Guardiã do Santuário" : "Ex: Patriarca, 1920–1988"}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
            />
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Status</span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as FamilyTreeMemberStatus)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
            >
              <option value="alive">Vivo</option>
              <option value="dead">{etmos ? "Morto" : "Morto / Morte Final"}</option>
              <option value="torpor">Torpor</option>
              <option value="missing">Desaparecido</option>
              <option value="unknown">Desconhecido</option>
            </select>
          </label>

          {mode === "bloodline" && (
            <label className="block space-y-1">
              <span className="text-xs font-medium text-[var(--text-secondary)]">Geração</span>
              <input
                type="number"
                min={1}
                max={20}
                value={generation}
                onChange={(e) => setGeneration(e.target.value)}
                placeholder="Ex: 8"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
              />
            </label>
          )}

          <label className="block space-y-1">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Tag de Relação
            </span>
            <input
              type="text"
              maxLength={48}
              list={night?"v5-kinds":undefined}
              value={relationTag}
              onChange={(e) => setRelationTag(e.target.value)}
              placeholder={etmos ? "Ex: Afilhada, aprendiz" : "Ex: Adotado, Bastardo"}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
            />
          </label>
        </div>

        {night&&<datalist id="v5-kinds">{["Coterie","Ancião / Seita","Pilar Mortal","Rival / SI"].map(v=><option key={v}>{v}</option>)}</datalist>}
        {showUnionStatus && (
          <label className="block space-y-1">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Tipo de União
            </span>
            <select
              value={unionStatus}
              onChange={(e) => setUnionStatus(e.target.value as FamilyTreeUnionStatus)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
            >
              <option value="married">Casamento</option>
              <option value="partners">Parceiros / União</option>
              <option value="divorced">Ex-parceiros / Divorciados</option>
              <option value="secret">União Secreta</option>
            </select>
          </label>
        )}

        {anchorUnions.length > 0 && (
          <label className="block space-y-1">
            <span className="text-xs font-medium text-[var(--text-secondary)]">
              Filho(a) de qual união?
            </span>
            <select
              value={selectedUnionId ?? ""}
              onChange={(e) => setSelectedUnionId(e.target.value || null)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
            >
              {anchorUnions.map((item) => (
                <option key={item.union.id} value={item.union.id}>
                  {item.label}
                </option>
              ))}
              <option value="">Apenas desta pessoa (solo)</option>
            </select>
          </label>
        )}

        {tab === "custom" && (
          <ImageUpload
            value={avatarUrl}
            onChange={setAvatarUrl}
            label="Foto / Retrato (opcional)"
            aspect={1}
          />
        )}

        <label className="block space-y-1">
          <span className="text-xs font-medium text-[var(--text-secondary)]">Notas</span>
          <textarea
            rows={2}
            maxLength={1000}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Detalhes sobre este membro ou parentesco..."
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
          />
        </label>

        {isStoryteller && (
          <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[var(--accent)]/35 bg-[var(--accent)]/10 px-3 py-2.5">
            <span className="flex items-center gap-2 text-xs font-medium text-[var(--text-primary)]">
              <Lock className="h-4 w-4 text-[var(--accent)]" />
              Ramo Secreto (Névoa de Guerra — só Mestre vê)
            </span>
            <input
              type="checkbox"
              checked={isSecret}
              onChange={(e) => setIsSecret(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
          </label>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] rounded-xl border border-[var(--border)] px-4 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving || !name.trim()}
            className="min-h-[42px] rounded-xl bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-foreground)] hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "Salvando..." : "Salvar"}
          </button>
        </div>
      </form>
  );
  if(night)return open?<VampModal title={title} close={onClose}>{form}</VampModal>:null;
  return <Modal open={open} onClose={onClose} title={title} maxWidthClass="max-w-lg">{form}</Modal>;
}
