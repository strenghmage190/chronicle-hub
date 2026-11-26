"use client";

import {
  Building2,
  Eye,
  EyeOff,
  HelpCircle,
  Lock,
  MapPin,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { DetailDrawer } from "@/components/ui/DetailDrawer";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { PageHeroHeader } from "@/components/ui/PageHeroHeader";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  createNpc,
  deleteNpc,
  setNpcVisibility,
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
  updateNpc,
} from "@/lib/firebase/wiki";
import { getSystemMeta } from "@/lib/systems/catalog";
import { cn } from "@/lib/utils";
import type {
  CampaignFaction,
  CampaignLocation,
  NpcComposite,
  NpcLifeStatus,
  NpcRelationship,
  NpcVisibilityState,
} from "@/lib/v5/types";

const RELATION_META: Record<
  NpcRelationship,
  { label: string; badgeClass: string }
> = {
  ally: {
    label: "Aliado",
    badgeClass: "border-emerald-500/35 bg-emerald-950/60 text-emerald-200",
  },
  neutral: {
    label: "Neutro",
    badgeClass: "border-white/[0.14] bg-white/[0.06] text-zinc-200",
  },
  hostile: {
    label: "Hostil",
    badgeClass: "border-rose-500/40 bg-rose-950/60 text-rose-200",
  },
  unknown: {
    label: "Desconhecido",
    badgeClass: "border-violet-500/40 bg-violet-950/60 text-violet-200",
  },
};

const STATUS_DOT: Record<NpcLifeStatus, string> = {
  alive: "bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]",
  dead: "bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.7)]",
  missing: "bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.7)]",
  torpor: "bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.7)]",
};

export function NpcsHub() {
  const { campaign, isStoryteller } = useCampaign();
  const { pushToast } = useToast();

  const sysMeta = getSystemMeta(campaign.system ?? "vtm_v5");

  const STATUS_LABEL: Record<NpcLifeStatus, string> = {
    alive: "Vivo",
    dead: "Morto",
    missing: "Desaparecido",
    torpor: sysMeta.incapacitatedLabel,
  };

  const [npcs, setNpcs] = useState<NpcComposite[]>([]);
  const [factions, setFactions] = useState<CampaignFaction[]>([]);
  const [locations, setLocations] = useState<CampaignLocation[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [filterRel, setFilterRel] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  // Create / Edit Modal
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingNpc, setEditingNpc] = useState<NpcComposite | null>(null);
  const [name, setName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [visibilityState, setVisibilityState] = useState<NpcVisibilityState>("hidden");
  const [status, setStatus] = useState<NpcLifeStatus>("alive");
  const [relationship, setRelationship] = useState<NpcRelationship>("unknown");
  const [roleTitle, setRoleTitle] = useState("");
  const [affiliation, setAffiliation] = useState("");
  const [factionId, setFactionId] = useState<string>("");
  const [locationId, setLocationId] = useState<string>("");
  const [publicBio, setPublicBio] = useState("");
  const [saving, setSaving] = useState(false);

  // Detail Drawer
  const [detailNpcId, setDetailNpcId] = useState<string | null>(null);
  const [detailTab, setDetailTab] = useState<"dossier" | "secrets">("dossier");

  useEffect(() => {
    setLoading(true);
    const unsubNpcs = subscribeCampaignNpcs(
      campaign.id,
      isStoryteller,
      (list) => {
        setNpcs(list);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        pushToast({
          title: "Erro ao carregar NPCs",
          description: formatFirebaseError(err),
          variant: "error",
        });
      }
    );
    const unsubFactions = subscribeCampaignFactions(campaign.id, isStoryteller, setFactions);
    const unsubLocations = subscribeCampaignLocations(campaign.id, isStoryteller, setLocations);

    return () => {
      unsubNpcs();
      unsubFactions();
      unsubLocations();
    };
  }, [campaign.id, isStoryteller, pushToast]);

  const factionMap = useMemo(
    () => new Map(factions.map((f) => [f.id, f])),
    [factions]
  );
  const locationMap = useMemo(
    () => new Map(locations.map((l) => [l.id, l])),
    [locations]
  );

  const detailNpc = useMemo(
    () => npcs.find((n) => n.id === detailNpcId) ?? null,
    [npcs, detailNpcId]
  );

  const stats = useMemo(() => {
    if (isStoryteller) {
      const revealed = npcs.filter((n) => n.visibilityState === "revealed").length;
      const partial = npcs.filter((n) => n.visibilityState === "partial").length;
      const hidden = npcs.filter((n) => n.visibilityState === "hidden").length;
      return [
        { value: npcs.length, label: npcs.length === 1 ? "NPC" : "NPCs", accent: true },
        { value: revealed, label: "Revelados" },
        { value: partial, label: "Parciais" },
        { value: hidden, label: "Ocultos" },
      ];
    }
    const allies = npcs.filter((n) => n.relationship === "ally").length;
    return [
      { value: npcs.length, label: "Conhecidos", accent: true },
      { value: allies, label: "Aliados" },
    ];
  }, [isStoryteller, npcs]);

  const filteredNpcs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return npcs.filter((n) => {
      if (filterRel !== "all" && n.relationship !== filterRel) return false;
      if (filterStatus !== "all" && n.status !== filterStatus) return false;
      if (!q) return true;
      return (
        n.name.toLowerCase().includes(q) ||
        (n.details?.roleTitle ?? "").toLowerCase().includes(q) ||
        (n.details?.affiliation ?? "").toLowerCase().includes(q)
      );
    });
  }, [npcs, search, filterRel, filterStatus]);

  const openDetail = (npc: NpcComposite, initialTab: "dossier" | "secrets" = "dossier") => {
    setDetailNpcId(npc.id);
    setDetailTab(initialTab);
  };

  const openCreateModal = () => {
    setEditingNpc(null);
    setName("");
    setAvatarUrl(null);
    setVisibilityState("hidden");
    setStatus("alive");
    setRelationship("unknown");
    setRoleTitle("");
    setAffiliation("");
    setFactionId("");
    setLocationId("");
    setPublicBio("");
    setEditorOpen(true);
  };

  const openEditModal = (npc: NpcComposite) => {
    setEditingNpc(npc);
    setName(npc.name);
    setAvatarUrl(npc.avatarUrl);
    setVisibilityState(npc.visibilityState);
    setStatus(npc.status);
    setRelationship(npc.relationship);
    setRoleTitle(npc.details?.roleTitle ?? "");
    setAffiliation(npc.details?.affiliation ?? "");
    setFactionId(npc.details?.factionId ?? "");
    setLocationId(npc.details?.locationId ?? "");
    setPublicBio(npc.details?.publicBio ?? "");
    setEditorOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!isStoryteller) return;
    setSaving(true);
    try {
      if (editingNpc) {
        await updateNpc(
          campaign.id,
          editingNpc.id,
          { name, avatarUrl, visibilityState, status, relationship },
          {
            roleTitle,
            affiliation,
            factionId: factionId || null,
            locationId: locationId || null,
            publicBio,
          }
        );
        pushToast({ title: "NPC atualizado!", variant: "success" });
      } else {
        await createNpc(campaign.id, {
          name,
          avatarUrl,
          visibilityState,
          status,
          relationship,
          roleTitle,
          affiliation,
          factionId: factionId || null,
          locationId: locationId || null,
          publicBio,
        });
        pushToast({ title: "NPC criado!", variant: "success" });
      }
      setEditorOpen(false);
    } catch (err) {
      pushToast({
        title: "Erro ao salvar NPC",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSetVisibility = async (npc: NpcComposite, nextState: NpcVisibilityState) => {
    if (!isStoryteller || npc.visibilityState === nextState) return;
    try {
      await setNpcVisibility(campaign.id, npc.id, nextState);
    } catch (err) {
      pushToast({
        title: "Erro ao alterar visibilidade do NPC",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  const handleDelete = async (npc: NpcComposite) => {
    if (!isStoryteller || !window.confirm(`Excluir o NPC "${npc.name}"?`)) return;
    try {
      await deleteNpc(campaign.id, npc.id);
      if (detailNpcId === npc.id) setDetailNpcId(null);
      pushToast({ title: "NPC excluído", variant: "info" });
    } catch (err) {
      pushToast({
        title: "Erro ao excluir",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  const detailFaction = detailNpc?.details?.factionId
    ? factionMap.get(detailNpc.details.factionId)
    : undefined;
  const detailLocation = detailNpc?.details?.locationId
    ? locationMap.get(detailNpc.details.locationId)
    : undefined;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-5 sm:px-6 sm:py-7">
      <PageHeroHeader
        title="Acervo de NPCs"
        subtitle={
          isStoryteller
            ? "Dossiês de personagens com Névoa de Guerra em 3 estados: Oculto, Parcial ou Revelado."
            : "Contatos, aliados e figuras conhecidas pela mesa."
        }
        stats={stats}
        actions={
          isStoryteller ? (
            <button
              type="button"
              onClick={openCreateModal}
              className="btn-accent inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold"
            >
              <Plus className="h-4 w-4" strokeWidth={2} />
              Novo NPC
            </button>
          ) : null
        }
      />

      {/* Glass Filter Bar */}
      <div className="surface-glass flex flex-col gap-3 rounded-2xl p-3.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar NPC por nome, cargo ou afiliação..."
            className="input-dark h-10 w-full rounded-xl pr-3 pl-9 text-sm"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={filterRel}
            onChange={(e) => setFilterRel(e.target.value)}
            className="input-dark h-10 rounded-xl px-3 text-xs"
          >
            <option value="all">Relação: Todas</option>
            <option value="ally">Aliado</option>
            <option value="neutral">Neutro</option>
            <option value="hostile">Hostil</option>
            <option value="unknown">Desconhecido</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="input-dark h-10 rounded-xl px-3 text-xs"
          >
            <option value="all">Status: Todos</option>
            <option value="alive">Vivo</option>
            <option value="dead">Morto</option>
            <option value="missing">Desaparecido</option>
            <option value="torpor">{sysMeta.incapacitatedLabel}</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="surface-glass h-60 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : filteredNpcs.length === 0 ? (
        <div className="surface-glass rounded-2xl p-10 text-center">
          <Users className="mx-auto mb-3 h-10 w-10 text-[var(--text-muted)]" strokeWidth={1.5} />
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Nenhum NPC disponível
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-[var(--text-secondary)]">
            {isStoryteller
              ? "Cadastre personagens não-jogáveis e controle exatamente o que os jogadores já sabem."
              : "Quando vocês encontrarem personagens na história, o Mestre os revelará aqui."}
          </p>
          {isStoryteller ? (
            <button
              type="button"
              onClick={openCreateModal}
              className="btn-accent mt-5 inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold"
            >
              <Plus className="h-4 w-4" />
              Criar primeiro NPC
            </button>
          ) : null}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredNpcs.map((npc) => {
            const isPartialForPlayer = !isStoryteller && npc.visibilityState === "partial";
            const relMeta = RELATION_META[npc.relationship];
            const linkedFaction = npc.details?.factionId
              ? factionMap.get(npc.details.factionId)
              : undefined;
            const linkedLocation = npc.details?.locationId
              ? locationMap.get(npc.details.locationId)
              : undefined;

            return (
              <article
                key={npc.id}
                className={cn(
                  "surface-glass-interactive flex flex-col justify-between rounded-2xl p-4",
                  npc.visibilityState === "hidden" && "border-dashed opacity-80"
                )}
              >
                <div className="space-y-3.5">
                  <div className="flex items-start gap-3.5">
                    <button
                      type="button"
                      onClick={() => openDetail(npc)}
                      className="relative shrink-0 overflow-hidden rounded-xl border border-white/[0.1] transition hover:border-[var(--accent)]"
                    >
                      {npc.avatarUrl ? (
                        <img
                          src={npc.avatarUrl}
                          alt={npc.name}
                          className="h-20 w-20 object-cover"
                        />
                      ) : (
                        <div
                          className="font-display flex h-20 w-20 items-center justify-center text-2xl font-semibold text-white"
                          style={{
                            backgroundImage:
                              "radial-gradient(circle at 30% 25%, var(--accent-soft), rgba(10,10,14,0.95))",
                          }}
                        >
                          {npc.name.slice(0, 1).toUpperCase()}
                        </div>
                      )}
                      <span
                        title={STATUS_LABEL[npc.status]}
                        className={cn(
                          "absolute right-1.5 bottom-1.5 h-2.5 w-2.5 rounded-full ring-2 ring-black/80",
                          STATUS_DOT[npc.status]
                        )}
                      />
                    </button>

                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => openDetail(npc)}
                        className="w-full text-left"
                      >
                        <h2 className="font-display truncate text-lg font-semibold text-[var(--text-primary)] hover:text-white">
                          {npc.name}
                        </h2>
                      </button>

                      <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                        {isPartialForPlayer
                          ? "Identidade parcial · ???"
                          : [npc.details?.roleTitle, npc.details?.affiliation]
                              .filter(Boolean)
                              .join(" · ") || "Sem detalhes públicos"}
                      </p>

                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        <span
                          className={cn(
                            "rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                            relMeta.badgeClass
                          )}
                        >
                          {relMeta.label}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-black/45 px-2 py-0.5 text-[10px] text-[var(--text-secondary)]">
                          <span className={cn("h-1.5 w-1.5 rounded-full", STATUS_DOT[npc.status])} />
                          {STATUS_LABEL[npc.status]}
                        </span>
                      </div>
                    </div>
                  </div>

                  {!isPartialForPlayer && (linkedFaction || linkedLocation) ? (
                    <div className="flex flex-wrap gap-1.5 text-[11px] text-[var(--text-secondary)]">
                      {linkedFaction ? (
                        <Link
                          href={`/c/${campaign.id}/factions`}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-black/40 px-2.5 py-1 transition hover:border-white/[0.18] hover:text-white"
                        >
                          <Building2 className="h-3 w-3 text-[var(--accent-muted)]" />
                          {linkedFaction.name}
                        </Link>
                      ) : null}
                      {linkedLocation ? (
                        <Link
                          href={`/c/${campaign.id}/locations`}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/[0.08] bg-black/40 px-2.5 py-1 transition hover:border-white/[0.18] hover:text-white"
                        >
                          <MapPin className="h-3 w-3 text-[var(--accent-muted)]" />
                          {linkedLocation.name}
                        </Link>
                      ) : null}
                    </div>
                  ) : null}
                </div>

                {/* Storyteller 3-State Fog of War Bar */}
                {isStoryteller ? (
                  <div className="mt-4 space-y-2.5 border-t border-white/[0.08] pt-3">
                    <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/[0.08] bg-black/45 p-1 text-[10px] font-semibold">
                      {(
                        [
                          { id: "hidden", label: "Oculto", icon: EyeOff },
                          { id: "partial", label: "Parcial ???", icon: HelpCircle },
                          { id: "revealed", label: "Revelado", icon: Eye },
                        ] as const
                      ).map((opt) => {
                        const Icon = opt.icon;
                        const active = npc.visibilityState === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => void handleSetVisibility(npc, opt.id)}
                            className={cn(
                              "inline-flex items-center justify-center gap-1 rounded-lg py-1.5 transition",
                              active
                                ? opt.id === "hidden"
                                  ? "bg-white/[0.1] text-white"
                                  : opt.id === "partial"
                                    ? "bg-amber-500/20 text-amber-200"
                                    : "bg-emerald-500/20 text-emerald-200"
                                : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                            )}
                          >
                            <Icon className="h-3 w-3" />
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={() => openDetail(npc, "dossier")}
                        className="font-medium text-[var(--text-secondary)] hover:text-white"
                      >
                        Abrir dossiê
                      </button>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openDetail(npc, "secrets")}
                          className="inline-flex items-center gap-1 text-violet-300 hover:text-violet-200"
                        >
                          <Lock className="h-3 w-3" /> Segredos
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(npc)}
                          aria-label={`Editar ${npc.name}`}
                          className="rounded-lg border border-white/[0.08] bg-black/40 p-1.5 text-[var(--text-secondary)] hover:text-white"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(npc)}
                          aria-label={`Excluir ${npc.name}`}
                          className="rounded-lg border border-white/[0.08] bg-black/40 p-1.5 text-[var(--text-muted)] hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 border-t border-white/[0.08] pt-2.5 text-right">
                    <button
                      type="button"
                      onClick={() => openDetail(npc, "dossier")}
                      className="text-xs font-medium text-[var(--accent-muted)] hover:underline"
                    >
                      Abrir dossiê →
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Create / Edit NPC Modal with fixed Footer */}
      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editingNpc ? `Editar ${editingNpc.name}` : "Novo NPC"}
        subtitle="Configure os dados públicos e o estado de Névoa de Guerra."
        maxWidthClass="max-w-xl"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="btn-ghost-glass rounded-xl px-4 py-2 text-xs font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="npc-editor-form"
              disabled={saving || !name.trim()}
              className="btn-accent rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-50"
            >
              {saving ? "Salvando..." : "Salvar NPC"}
            </button>
          </div>
        }
      >
        <form id="npc-editor-form" onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Nome
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Visibilidade
              </label>
              <select
                value={visibilityState}
                onChange={(e) => setVisibilityState(e.target.value as NpcVisibilityState)}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              >
                <option value="hidden">Oculto (apenas Mestre)</option>
                <option value="partial">Parcial (só Foto + Nome + Status)</option>
                <option value="revealed">Totalmente Revelado</option>
              </select>
            </div>
          </div>

          <ImageUpload
            label="Foto / Retrato (opcional)"
            value={avatarUrl}
            onChange={setAvatarUrl}
            showPreview
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as NpcLifeStatus)}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              >
                <option value="alive">Vivo</option>
                <option value="dead">Morto</option>
                <option value="missing">Desaparecido</option>
                <option value="torpor">{sysMeta.incapacitatedLabel}</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Relação com o Grupo
              </label>
              <select
                value={relationship}
                onChange={(e) => setRelationship(e.target.value as NpcRelationship)}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              >
                <option value="unknown">Desconhecido</option>
                <option value="ally">Aliado</option>
                <option value="neutral">Neutro</option>
                <option value="hostile">Hostil</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Título / Cargo
              </label>
              <input
                type="text"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                placeholder="Ex.: Delegado, Xerife, Contato..."
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                {sysMeta.affiliationLabel}
              </label>
              <input
                type="text"
                value={affiliation}
                onChange={(e) => setAffiliation(e.target.value)}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Facção / Organização
              </label>
              <select
                value={factionId}
                onChange={(e) => setFactionId(e.target.value)}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              >
                <option value="">Nenhuma</option>
                {factions.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-[var(--text-secondary)]">
                Local Habitual
              </label>
              <select
                value={locationId}
                onChange={(e) => setLocationId(e.target.value)}
                className="input-dark w-full rounded-xl px-3 py-2 text-sm"
              >
                <option value="">Nenhum</option>
                {locations.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              História / Descrição Pública
            </label>
            <textarea
              rows={4}
              value={publicBio}
              onChange={(e) => setPublicBio(e.target.value)}
              className="input-dark w-full rounded-xl p-3 text-sm"
            />
          </div>
        </form>
      </Modal>

      {/* Rich Dossier Side Drawer */}
      <DetailDrawer
        open={Boolean(detailNpc)}
        onClose={() => setDetailNpcId(null)}
        title={detailNpc?.name ?? ""}
        subtitle={
          detailNpc && (!isStoryteller && detailNpc.visibilityState === "partial")
            ? "Identidade parcialmente conhecida"
            : [detailNpc?.details?.roleTitle, detailNpc?.details?.affiliation]
                .filter(Boolean)
                .join(" · ") || "Dossiê de personagem"
        }
        coverUrl={detailNpc?.avatarUrl}
        coverFallbackIcon={<Users className="h-14 w-14 text-[var(--accent-muted)]" />}
        badges={
          detailNpc ? (
            <>
              <span
                className={cn(
                  "rounded-lg border px-2 py-0.5 text-[10px] font-semibold backdrop-blur-md",
                  RELATION_META[detailNpc.relationship].badgeClass
                )}
              >
                {RELATION_META[detailNpc.relationship].label}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/55 px-2 py-0.5 text-[10px] font-medium text-zinc-200 backdrop-blur-md">
                <span className={cn("h-1.5 w-1.5 rounded-full", STATUS_DOT[detailNpc.status])} />
                {STATUS_LABEL[detailNpc.status]}
              </span>
            </>
          ) : null
        }
        headerActions={
          detailNpc && isStoryteller ? (
            <>
              <button
                type="button"
                onClick={() => openEditModal(detailNpc)}
                className="flex h-9 items-center gap-1.5 rounded-xl border border-white/[0.12] bg-black/55 px-3 text-xs font-medium text-zinc-200 backdrop-blur-md hover:bg-black/80 hover:text-white"
              >
                <Pencil className="h-3.5 w-3.5" />
                Editar
              </button>
              <button
                type="button"
                onClick={() => void handleDelete(detailNpc)}
                aria-label="Excluir NPC"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/[0.12] bg-black/55 text-zinc-300 backdrop-blur-md hover:text-rose-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </>
          ) : null
        }
        tabs={
          isStoryteller
            ? [
                { id: "dossier", label: "Dossiê Público" },
                { id: "secrets", label: "Segredos do Mestre" },
              ]
            : undefined
        }
        activeTab={detailTab}
        onTabChange={(id) => setDetailTab(id as "dossier" | "secrets")}
      >
        {detailNpc ? (
          detailTab === "secrets" && isStoryteller ? (
            <SecretNotesPanel
              campaignId={campaign.id}
              entityType="npc"
              entityId={detailNpc.id}
              entityTitle={detailNpc.name}
            />
          ) : !isStoryteller && detailNpc.visibilityState === "partial" ? (
            <div className="rounded-2xl border border-amber-500/35 bg-amber-950/35 p-5 text-sm text-amber-100">
              <p className="font-semibold">Informações restritas</p>
              <p className="mt-1 text-xs leading-relaxed text-amber-200/80">
                Vocês já conhecem esta pessoa de vista, mas cargo, afiliação e história ainda não foram descobertos na campanha.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Infobox Metadata */}
              <div className="grid gap-3 rounded-2xl border border-white/[0.08] bg-black/40 p-4 text-xs sm:grid-cols-2">
                <div>
                  <span className="text-[11px] text-[var(--text-muted)]">Cargo / Função</span>
                  <p className="mt-0.5 font-medium text-[var(--text-primary)]">
                    {detailNpc.details?.roleTitle || "—"}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    {sysMeta.affiliationLabel}
                  </span>
                  <p className="mt-0.5 font-medium text-[var(--text-primary)]">
                    {detailNpc.details?.affiliation || "—"}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] text-[var(--text-muted)]">Organização</span>
                  <p className="mt-0.5 font-medium text-[var(--text-primary)]">
                    {detailFaction ? (
                      <Link
                        href={`/c/${campaign.id}/factions`}
                        className="inline-flex items-center gap-1 text-[var(--accent-muted)] hover:underline"
                      >
                        <Building2 className="h-3.5 w-3.5" />
                        {detailFaction.name}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] text-[var(--text-muted)]">Local Habitual</span>
                  <p className="mt-0.5 font-medium text-[var(--text-primary)]">
                    {detailLocation ? (
                      <Link
                        href={`/c/${campaign.id}/locations`}
                        className="inline-flex items-center gap-1 text-[var(--accent-muted)] hover:underline"
                      >
                        <MapPin className="h-3.5 w-3.5" />
                        {detailLocation.name}
                      </Link>
                    ) : (
                      "—"
                    )}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-semibold text-[var(--text-secondary)]">
                  Registros & Biografia
                </h3>
                <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--text-primary)]">
                  {detailNpc.details?.publicBio || "Sem descrição pública registrada."}
                </p>
              </div>
            </div>
          )
        ) : null}
      </DetailDrawer>
    </div>
  );
}
