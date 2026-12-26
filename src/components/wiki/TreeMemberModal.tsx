"use client";

import { Check, Lock, Search, UserPlus, Users } from "lucide-react";
import { useId, useMemo, useState, useRef } from "react";
import { wikiSearchKey } from "@/lib/wiki/mentions";
import { formatFirebaseError } from "@/lib/firebase/auth";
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

export function TreeMemberModal(props: TreeMemberModalProps) {
  if (!props.open) return null;
  return <MemberForm key={props.initialMember?.id} {...props} />;
}

function MemberForm({
  night=false,
  etmos = false,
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
  const formId = useId();
  const pending = useRef(false);
  const results = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<"link" | "custom">(
    initialMember?.linkedType === "custom" ? "custom" : "link"
  );
  const [search, setSearch] = useState("");
  const [linkedType, setLinkedType] = useState<FamilyTreeMemberLinkType>(initialMember?.linkedType ?? "custom");
  const [linkedId, setLinkedId] = useState<string | null>(initialMember?.linkedId ?? null);
  const [name, setName] = useState(initialMember?.name ?? "");
  const [roleLabel, setRoleLabel] = useState(initialMember?.roleLabel ?? "");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(initialMember?.avatarUrl ?? null);
  const [status, setStatus] = useState<FamilyTreeMemberStatus>(initialMember?.status ?? "alive");
  const [generation, setGeneration] = useState(String(initialMember?.generation ?? ""));
  const [relationTag, setRelationTag] = useState(initialMember?.relationTag ?? "");
  const [notes, setNotes] = useState(initialMember?.notes ?? "");
  const [isSecret, setIsSecret] = useState(initialSecret);
  const [unionStatus, setUnionStatus] = useState<FamilyTreeUnionStatus>("married");
  const [selectedUnionId, setSelectedUnionId] = useState<string | null>(anchorUnions[0]?.union.id ?? null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const close = () => { if (!pending.current) onClose(); };
  const missingUnion = selectedUnionId && !anchorUnions.some(({union})=>union.id === selectedUnionId);

  const campaignEntities = useMemo(() => {
    const q = wikiSearchKey(search.trim());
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
        wikiSearchKey(item.name + " " + item.subtitle).includes(q)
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
    if (!cleanName || pending.current || missingUnion) return;
    pending.current = true;
    setSaving(true);
    setError("");
    try {
      const parsedGen = generation.trim() ? Number(generation.trim()) : null;
      await onSave({
        member: {
          linkedType: tab === "custom" ? "custom" : linkedType,
          linkedId: tab === "custom" ? null : linkedId,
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
    } catch (cause) {
      setError(formatFirebaseError(cause));
    } finally {
      pending.current = false;
      setSaving(false);
    }
  };

  const form = (
      <form id={formId} onSubmit={handleSubmit} aria-busy={saving}>
        <fieldset disabled={saving} className="min-w-0 space-y-4 font-sans">
        {/* Tabs */}
        <div className="grid grid-cols-2 gap-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] p-1">
          <button
            type="button"
            aria-pressed={tab === "link"}
            onClick={() => setTab("link")}
            className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[var(--radius-control)] text-xs font-semibold transition ${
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
            onClick={() => setTab("custom")}
            className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-[var(--radius-control)] text-xs font-semibold transition ${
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
            <div className="flex items-center gap-2 rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] px-3 focus-within:border-[var(--accent)]">
              <Search className="h-4 w-4 text-[var(--text-muted)]" />
              <input
                type="search"
                aria-label="Buscar vínculo na campanha"
                onKeyDown={(e) => {
                  if (e.key!=="ArrowDown" && e.key!=="Enter") return;
                  e.preventDefault();
                  const first = results.current?.querySelector("button");
                  if (e.key==="Enter") first?.click();
                  else first?.focus();
                }}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={mode === "hierarchy" ? "Buscar ficha, NPC ou facção…" : "Buscar ficha ou NPC…"}
                className="min-h-11 min-w-0 flex-1 bg-transparent text-sm text-[var(--text-primary)] outline-none"
              />
            </div>
            <div ref={results} role="group" aria-label="Resultados da busca"
              onKeyDown={(e) => {
                if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
                e.preventDefault();
                const buttons = Array.from(e.currentTarget.querySelectorAll("button"));
                const index = buttons.indexOf(e.target as HTMLButtonElement);
                buttons[(buttons.length + index + (e.key === "ArrowDown" ? 1 : -1)) % buttons.length]?.focus();
              }}
              className="chronicle-scroll max-h-44 space-y-1 overflow-y-auto rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)]/60 p-1.5">
              {campaignEntities.length === 0 ? (
                <p className="p-3 text-center text-xs text-[var(--text-muted)]">
                  Nenhum vínculo encontrado. Use &ldquo;Pessoa Rápida&rdquo;.
                </p>
              ) : (
                campaignEntities.map((item) => {
                  const selected = linkedType === item.type && linkedId === item.id;
                  return (
                    <button
                      key={`${item.type}-${item.id}`}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handlePickEntity(item)}
                      className={`flex min-h-11 w-full items-center gap-2.5 rounded-[var(--radius-control)] px-2.5 py-2 text-left transition ${
                        selected
                          ? "border border-[var(--accent)] bg-[var(--accent)]/15"
                          : "hover:bg-[var(--bg-raised)]"
                      }`}
                    >
                      {item.avatarUrl ? (
                        <img
                          src={item.avatarUrl}
                          alt="" loading="lazy"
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
                        <p className="truncate text-xs text-[var(--text-muted)]">
                          {item.subtitle}
                        </p>
                      </div>
                      {selected && <Check size={18} aria-hidden="true" />}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}

        {tab === "custom" && linkedId && (
          <p className="text-sm" role="status">Ao salvar como pessoa rápida, este membro ficará sem vínculo com a campanha.</p>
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
              className="min-h-11 w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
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
              className="min-h-11 w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
            />
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="block space-y-1">
            <span className="text-xs font-medium text-[var(--text-secondary)]">Status</span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as FamilyTreeMemberStatus)}
              className="min-h-11 w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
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
                className="min-h-11 w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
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
              className="min-h-11 w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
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
              className="min-h-11 w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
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
              className="min-h-11 w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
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
            className="min-h-11 w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] outline-none focus:border-[var(--accent)]"
          />
        </label>

        {isStoryteller && (
          <label className="flex min-h-11 cursor-pointer items-center justify-between rounded-[var(--radius-control)] border border-[var(--accent)]/35 bg-[var(--accent)]/10 px-3 py-2.5">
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

        </fieldset>
      </form>
  );
  const footer = (
    <div className="w-full space-y-2">
        {error && <p role="alert" className="text-sm">{error}</p>}
        {missingUnion && <p role="alert" className="text-sm">A união escolhida foi removida. Escolha outra ou
          <button type="button" className="min-h-11 px-2 underline" onClick={()=>setSelectedUnionId(null)}>vincule só a esta pessoa</button>
        </p>}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            disabled={saving}
            onClick={close}
            className="min-h-11 rounded-[var(--radius-control)] border border-[var(--border)] px-4 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            Cancelar
          </button>
          <button
            type="submit"
            form={formId}
            disabled={saving || !!missingUnion || !name.trim()}
            className="min-h-11 rounded-[var(--radius-control)] bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-foreground)] hover:opacity-90 disabled:opacity-50"
          >
            {saving ? "Salvando..." : "Salvar"}
          </button>
        </div>
    </div>
  );
  if (night) return (
    <div className="contents [&_.v5-modal-close]:min-h-11 [&_.v5-modal-close]:min-w-11"
      onClickCapture={e => { if (pending.current) e.stopPropagation(); }}
      ref={saving ? node => {
        if (!node) return;
        const block = (event: Event) => { event.preventDefault(); event.stopPropagation(); };
        node.addEventListener("cancel", block, true);
        return () => node.removeEventListener("cancel", block, true);
      } : undefined}
    >
      <VampModal title={title} close={close} footer={footer}>{form}</VampModal>
    </div>
  );
  return <Modal open onClose={close} title={title} maxWidthClass="max-w-lg" footer={footer}>{form}</Modal>;
}
