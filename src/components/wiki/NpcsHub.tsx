"use client";

import {
  Building2,
  Eye,
  EyeOff,
  HelpCircle,
  Lock,
  MapPin,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useCampaign } from "@/app/c/[campaignId]/layout";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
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
  ally: { label: "Aliado", badgeClass: "border-emerald-700/60 bg-emerald-950/60 text-emerald-200" },
  neutral: { label: "Neutro", badgeClass: "border-zinc-600 bg-zinc-800 text-zinc-200" },
  hostile: { label: "Hostil", badgeClass: "border-red-700/60 bg-red-950/60 text-red-200" },
  unknown: { label: "Desconhecido", badgeClass: "border-violet-700/50 bg-violet-950/60 text-violet-200" },
};

export function NpcsHub() {
  const { campaign, member } = useCampaign();
  const { pushToast } = useToast();

  const isStoryteller = member.role === "storyteller";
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

  // Detail Modal
  const [detailNpc, setDetailNpc] = useState<NpcComposite | null>(null);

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

  const handleDelete = async (npc: NpcComposite) => {
    if (!isStoryteller || !window.confirm(`Excluir o NPC "${npc.name}"?`)) return;
    try {
      await deleteNpc(campaign.id, npc.id);
      if (detailNpc?.id === npc.id) setDetailNpc(null);
      pushToast({ title: "NPC excluído", variant: "info" });
    } catch (err) {
      pushToast({
        title: "Erro ao excluir",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-zinc-100 sm:text-3xl">
            Acervo de NPCs
          </h1>
          <p className="mt-0.5 text-sm text-zinc-400">
            {isStoryteller
              ? "Controle a Névoa de Guerra em 3 estados: Oculto, Parcial (???) ou Revelado."
              : "Personagens conhecidos pela mesa."}
          </p>
        </div>

        {isStoryteller ? (
          <button
            type="button"
            onClick={openCreateModal}
            className="btn-accent inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-lg"
          >
            <Plus className="h-4 w-4" />
            Novo NPC
          </button>
        ) : null}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#2a2a2e] bg-[#161618]/90 p-3.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar NPC por nome, cargo..."
            className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] py-2 pr-3 pl-9 text-sm text-zinc-100"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={filterRel}
            onChange={(e) => setFilterRel(e.target.value)}
            className="rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-xs text-zinc-200"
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
            className="rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-xs text-zinc-200"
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
            <div key={i} className="h-56 animate-pulse rounded-2xl border border-[#2a2a2e] bg-[#161618]" />
          ))}
        </div>
      ) : filteredNpcs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#2a2a2e] bg-[#161618]/50 p-10 text-center">
          <Users className="mx-auto mb-3 h-10 w-10 text-zinc-600" />
          <p className="font-display text-lg text-zinc-200">Nenhum NPC disponível</p>
          <p className="mt-1 text-sm text-zinc-400">
            {isStoryteller
              ? "Clique em Novo NPC para cadastrar personagens e controlar o que os jogadores já sabem."
              : "Quando vocês encontrarem personagens na história, o Mestre os revelará aqui."}
          </p>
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
                  "flex flex-col justify-between rounded-2xl border bg-[#161618] p-4 transition",
                  npc.visibilityState === "hidden"
                    ? "border-dashed border-zinc-700 opacity-75"
                    : "border-[#2a2a2e] hover:border-zinc-500"
                )}
              >
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => setDetailNpc(npc)}
                      className="shrink-0"
                    >
                      {npc.avatarUrl ? (
                        <img
                          src={npc.avatarUrl}
                          alt={npc.name}
                          className="h-16 w-16 rounded-xl border border-[#2a2a2e] object-cover"
                        />
                      ) : (
                        <div className="flex h-16 w-16 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900 font-display text-xl font-bold text-zinc-200">
                          {npc.name.slice(0, 1).toUpperCase()}
                        </div>
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => setDetailNpc(npc)}
                        className="text-left"
                      >
                        <h2 className="font-display truncate text-lg font-semibold text-zinc-100 hover:text-white">
                          {npc.name}
                        </h2>
                      </button>

                      <p className="truncate text-xs text-zinc-400">
                        {isPartialForPlayer
                          ? "??? · ???"
                          : [npc.details?.roleTitle, npc.details?.affiliation]
                              .filter(Boolean)
                              .join(" · ") || "Sem detalhes públicos"}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-1.5">
                        <span
                          className={cn(
                            "rounded-full border px-2 py-0.5 text-[10px] font-semibold",
                            relMeta.badgeClass
                          )}
                        >
                          {relMeta.label}
                        </span>
                        <span className="rounded-full border border-[#2a2a2e] bg-[#0d0d0d] px-2 py-0.5 text-[10px] text-zinc-300">
                          {STATUS_LABEL[npc.status]}
                        </span>
                      </div>
                    </div>
                  </div>

                  {!isPartialForPlayer && (linkedFaction || linkedLocation) ? (
                    <div className="flex flex-wrap gap-2 text-[11px] text-zinc-400">
                      {linkedFaction ? (
                        <Link
                          href={`/c/${campaign.id}/factions`}
                          className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-2 py-1 hover:text-white"
                        >
                          <Building2 className="h-3 w-3" />
                          {linkedFaction.name}
                        </Link>
                      ) : null}
                      {linkedLocation ? (
                        <Link
                          href={`/c/${campaign.id}/locations`}
                          className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-2 py-1 hover:text-white"
                        >
                          <MapPin className="h-3 w-3" />
                          {linkedLocation.name}
                        </Link>
                      ) : null}
                    </div>
                  ) : null}
                </div>

                {/* Storyteller 3-State Fog of War Bar */}
                {isStoryteller ? (
                  <div className="mt-4 space-y-2 border-t border-[#2a2a2e] pt-3">
                    <div className="grid grid-cols-3 gap-1 rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-1 text-[10px] font-semibold">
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
                            onClick={() =>
                              void setNpcVisibility(campaign.id, npc.id, opt.id)
                            }
                            className={cn(
                              "inline-flex items-center justify-center gap-1 rounded-lg py-1.5 transition",
                              active
                                ? opt.id === "hidden"
                                  ? "bg-zinc-800 text-zinc-100"
                                  : opt.id === "partial"
                                    ? "bg-amber-950 text-amber-200"
                                    : "bg-emerald-950 text-emerald-200"
                                : "text-zinc-500 hover:text-zinc-300"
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
                        onClick={() => openEditModal(npc)}
                        className="font-medium text-zinc-300 hover:text-white"
                      >
                        Editar NPC
                      </button>
                      <button
                        type="button"
                        onClick={() => setDetailNpc(npc)}
                        className="inline-flex items-center gap-1 text-violet-300 hover:text-violet-200"
                      >
                        <Lock className="h-3 w-3" /> Segredos
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(npc)}
                        className="text-zinc-500 hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>
      )}

      {/* Create / Edit NPC Modal (Storyteller) */}
      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editingNpc ? `Editar ${editingNpc.name}` : "Novo NPC"}
        subtitle="Configure os dados públicos e o estado de Névoa de Guerra."
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Nome</label>
              <input
                type="text"
                required
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Visibilidade</label>
              <select
                value={visibilityState}
                onChange={(e) => setVisibilityState(e.target.value as NpcVisibilityState)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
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
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as NpcLifeStatus)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              >
                <option value="alive">Vivo</option>
                <option value="dead">Morto</option>
                <option value="missing">Desaparecido</option>
                <option value="torpor">{sysMeta.incapacitatedLabel}</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Relação com o Grupo</label>
              <select
                value={relationship}
                onChange={(e) => setRelationship(e.target.value as NpcRelationship)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              >
                <option value="unknown">Desconhecido</option>
                <option value="ally">Aliado</option>
                <option value="neutral">Neutro</option>
                <option value="hostile">Hostil</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Título / Cargo</label>
              <input
                type="text"
                value={roleTitle}
                onChange={(e) => setRoleTitle(e.target.value)}
                placeholder="Ex.: Delegado, Xerife, Contato..."
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">
                {sysMeta.affiliationLabel}
              </label>
              <input
                type="text"
                value={affiliation}
                onChange={(e) => setAffiliation(e.target.value)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">
                Facção / Organização
              </label>
              <select
                value={factionId}
                onChange={(e) => setFactionId(e.target.value)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              >
                <option value="">Nenhuma</option>
                {factions.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Local Habitual</label>
              <select
                value={locationId}
                onChange={(e) => setLocationId(e.target.value)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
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

          <div className="space-y-1">
            <label className="text-xs font-medium text-zinc-300">História / Descrição Pública</label>
            <textarea
              rows={4}
              value={publicBio}
              onChange={(e) => setPublicBio(e.target.value)}
              className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-3 text-sm text-zinc-100"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="rounded-xl border border-[#2a2a2e] px-4 py-2 text-sm text-zinc-300"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving || !name.trim()}
              className="btn-accent rounded-xl px-5 py-2 text-sm font-semibold disabled:opacity-50"
            >
              {saving ? "Salvando..." : "Salvar NPC"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Detail Modal */}
      <Modal
        open={Boolean(detailNpc)}
        onClose={() => setDetailNpc(null)}
        title={detailNpc?.name ?? ""}
        subtitle={
          detailNpc
            ? `${RELATION_META[detailNpc.relationship].label} · ${STATUS_LABEL[detailNpc.status]}`
            : undefined
        }
        maxWidthClass="max-w-xl"
      >
        {detailNpc ? (
          <div className="space-y-4">
            {!isStoryteller && detailNpc.visibilityState === "partial" ? (
              <div className="rounded-xl border border-amber-800/50 bg-amber-950/30 p-4 text-sm text-amber-100">
                <p className="font-semibold">Informações restritas (???)</p>
                <p className="mt-1 text-xs text-amber-200/80">
                  Vocês já sabem quem é essa pessoa de vista, mas cargo, afiliação e história ainda não foram descobertos.
                </p>
              </div>
            ) : (
              <>
                {detailNpc.avatarUrl ? (
                  <img
                    src={detailNpc.avatarUrl}
                    alt={detailNpc.name}
                    className="max-h-64 w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] object-cover"
                  />
                ) : null}
                <div className="grid gap-2 rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-3 text-xs sm:grid-cols-2">
                  <div>
                    <span className="text-zinc-500">Cargo:</span>{" "}
                    <strong className="text-zinc-200">{detailNpc.details?.roleTitle || "—"}</strong>
                  </div>
                  <div>
                    <span className="text-zinc-500">{sysMeta.affiliationLabel}:</span>{" "}
                    <strong className="text-zinc-200">{detailNpc.details?.affiliation || "—"}</strong>
                  </div>
                </div>
                <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-200">
                  {detailNpc.details?.publicBio || "Sem descrição pública."}
                </p>
              </>
            )}

            {isStoryteller ? (
              <SecretNotesPanel
                campaignId={campaign.id}
                entityType="npc"
                entityId={detailNpc.id}
                entityTitle={detailNpc.name}
              />
            ) : null}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
