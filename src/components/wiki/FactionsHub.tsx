"use client";

import { Building2, Eye, EyeOff, MapPin, Plus, Trash2, Users } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useCampaign } from "@/app/c/[campaignId]/layout";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  createFaction,
  deleteFaction,
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
  updateFaction,
} from "@/lib/firebase/wiki";
import { getSystemMeta } from "@/lib/systems/catalog";
import { cn } from "@/lib/utils";
import type {
  CampaignFaction,
  CampaignLocation,
  NpcComposite,
} from "@/lib/v5/types";

export function FactionsHub() {
  const { campaign, member } = useCampaign();
  const { pushToast } = useToast();

  const isStoryteller = member.role === "storyteller";
  const sysMeta = getSystemMeta(campaign.system ?? "vtm_v5");

  const [factions, setFactions] = useState<CampaignFaction[]>([]);
  const [npcs, setNpcs] = useState<NpcComposite[]>([]);
  const [locations, setLocations] = useState<CampaignLocation[]>([]);
  const [loading, setLoading] = useState(true);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<CampaignFaction | null>(null);
  const [name, setName] = useState("");
  const [crestUrl, setCrestUrl] = useState<string | null>(null);
  const [leaderName, setLeaderName] = useState("");
  const [territories, setTerritories] = useState("");
  const [philosophy, setPhilosophy] = useState("");
  const [isVisible, setIsVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  const [detailFaction, setDetailFaction] = useState<CampaignFaction | null>(null);

  useEffect(() => {
    setLoading(true);
    const u1 = subscribeCampaignFactions(
      campaign.id,
      isStoryteller,
      (list) => {
        setFactions(list);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        pushToast({
          title: "Erro ao carregar facções",
          description: formatFirebaseError(err),
          variant: "error",
        });
      }
    );
    const u2 = subscribeCampaignNpcs(campaign.id, isStoryteller, setNpcs);
    const u3 = subscribeCampaignLocations(campaign.id, isStoryteller, setLocations);
    return () => {
      u1();
      u2();
      u3();
    };
  }, [campaign.id, isStoryteller, pushToast]);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setCrestUrl(null);
    setLeaderName("");
    setTerritories("");
    setPhilosophy("");
    setIsVisible(false);
    setEditorOpen(true);
  };

  const openEdit = (f: CampaignFaction) => {
    setEditing(f);
    setName(f.name);
    setCrestUrl(f.crestUrl);
    setLeaderName(f.leaderName);
    setTerritories(f.territories);
    setPhilosophy(f.philosophy);
    setIsVisible(f.isVisible);
    setEditorOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!isStoryteller) return;
    setSaving(true);
    try {
      if (editing) {
        await updateFaction(campaign.id, editing.id, {
          name,
          crestUrl,
          leaderName,
          territories,
          philosophy,
          isVisible,
        });
        pushToast({ title: "Atualizado!", variant: "success" });
      } else {
        await createFaction(campaign.id, {
          name,
          crestUrl,
          leaderName,
          territories,
          philosophy,
          isVisible,
        });
        pushToast({ title: "Criado com sucesso!", variant: "success" });
      }
      setEditorOpen(false);
    } catch (err) {
      pushToast({
        title: "Erro ao salvar",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (f: CampaignFaction) => {
    if (!isStoryteller || !window.confirm(`Excluir "${f.name}"?`)) return;
    await deleteFaction(campaign.id, f.id);
    if (detailFaction?.id === f.id) setDetailFaction(null);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-zinc-100 sm:text-3xl">
            {sysMeta.factionLabel}
          </h1>
          <p className="mt-0.5 text-sm text-zinc-400">
            Grupos, organizações e forças políticas da mesa com vínculo automático de NPCs e Locais.
          </p>
        </div>

        {isStoryteller ? (
          <button
            type="button"
            onClick={openCreate}
            className="btn-accent inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-lg"
          >
            <Plus className="h-4 w-4" />
            Nova Facção / Org
          </button>
        ) : null}
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-48 animate-pulse rounded-2xl border border-[#2a2a2e] bg-[#161618]" />
          ))}
        </div>
      ) : factions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#2a2a2e] bg-[#161618]/50 p-10 text-center">
          <Building2 className="mx-auto mb-3 h-10 w-10 text-zinc-600" />
          <p className="font-display text-lg text-zinc-200">
            Nenhuma organização cadastrada
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {factions.map((fac) => {
            const linkedNpcs = npcs.filter((n) => n.details?.factionId === fac.id);
            const linkedLocs = locations.filter((l) => l.factionId === fac.id);

            return (
              <article
                key={fac.id}
                className={cn(
                  "flex flex-col justify-between rounded-2xl border bg-[#161618] p-4 transition",
                  fac.isVisible
                    ? "border-[#2a2a2e] hover:border-zinc-500"
                    : "border-dashed border-zinc-700 opacity-75"
                )}
              >
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    {fac.crestUrl ? (
                      <img
                        src={fac.crestUrl}
                        alt={fac.name}
                        className="h-14 w-14 shrink-0 rounded-xl border border-[#2a2a2e] object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-900">
                        <Building2 className="h-6 w-6 text-zinc-400" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <button
                        type="button"
                        onClick={() => setDetailFaction(fac)}
                        className="text-left"
                      >
                        <h2 className="font-display truncate text-lg font-semibold text-zinc-100 hover:text-white">
                          {fac.name}
                        </h2>
                      </button>
                      {fac.leaderName ? (
                        <p className="truncate text-xs text-zinc-400">
                          Líder: <strong className="text-zinc-200">{fac.leaderName}</strong>
                        </p>
                      ) : null}
                    </div>
                  </div>

                  {fac.philosophy ? (
                    <p className="line-clamp-3 text-xs leading-relaxed text-zinc-400">
                      {fac.philosophy}
                    </p>
                  ) : null}

                  <div className="flex flex-wrap gap-2 text-[11px] text-zinc-400">
                    <span className="inline-flex items-center gap-1 rounded bg-zinc-900 px-2 py-0.5">
                      <Users className="h-3 w-3" /> {linkedNpcs.length} NPC(s)
                    </span>
                    <span className="inline-flex items-center gap-1 rounded bg-zinc-900 px-2 py-0.5">
                      <MapPin className="h-3 w-3" /> {linkedLocs.length} Local(is)
                    </span>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-[#2a2a2e] pt-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setDetailFaction(fac)}
                    className="font-medium text-zinc-200 hover:text-white"
                  >
                    Abrir detalhes
                  </button>
                  {isStoryteller ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          void updateFaction(campaign.id, fac.id, {
                            isVisible: !fac.isVisible,
                          })
                        }
                        className="rounded-lg border border-[#2a2a2e] bg-zinc-900 p-1.5"
                        title={fac.isVisible ? "Visível aos jogadores" : "Oculto"}
                      >
                        {fac.isVisible ? (
                          <Eye className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5 text-amber-400" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(fac)}
                        className="text-zinc-300 hover:text-white"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(fac)}
                        className="text-zinc-500 hover:text-red-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Editor Modal */}
      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editing ? `Editar ${editing.name}` : "Nova Facção / Organização"}
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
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
          <ImageUpload label="Brasão / Símbolo (opcional)" value={crestUrl} onChange={setCrestUrl} />
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Líder Conhecido</label>
              <input
                type="text"
                value={leaderName}
                onChange={(e) => setLeaderName(e.target.value)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Territórios / Atuação</label>
              <input
                type="text"
                value={territories}
                onChange={(e) => setTerritories(e.target.value)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-zinc-300">Ideologia / Resumo</label>
            <textarea
              rows={4}
              value={philosophy}
              onChange={(e) => setPhilosophy(e.target.value)}
              className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-3 text-sm text-zinc-100"
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-zinc-300">
            <input
              type="checkbox"
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
              className="h-4 w-4"
            />
            Visível para os jogadores
          </label>
          <div className="flex justify-end gap-2">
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
              {saving ? "Salvando..." : "Salvar"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Detail Modal */}
      <Modal
        open={Boolean(detailFaction)}
        onClose={() => setDetailFaction(null)}
        title={detailFaction?.name ?? ""}
        subtitle={
          detailFaction?.leaderName ? `Líder: ${detailFaction.leaderName}` : undefined
        }
        maxWidthClass="max-w-2xl"
      >
        {detailFaction ? (
          <div className="space-y-4">
            {detailFaction.territories ? (
              <p className="text-xs text-zinc-400">
                <strong>Territórios:</strong> {detailFaction.territories}
              </p>
            ) : null}
            <p className="whitespace-pre-line text-sm text-zinc-200">
              {detailFaction.philosophy || "Sem descrição."}
            </p>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-3">
                <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-zinc-300 uppercase">
                  <Users className="h-3.5 w-3.5" /> NPCs Vinculados
                </h4>
                <ul className="space-y-1 text-xs text-zinc-300">
                  {npcs
                    .filter((n) => n.details?.factionId === detailFaction.id)
                    .map((n) => (
                      <li key={n.id}>• {n.name}</li>
                    ))}
                </ul>
              </div>
              <div className="rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-3">
                <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-zinc-300 uppercase">
                  <MapPin className="h-3.5 w-3.5" /> Locais Controlados
                </h4>
                <ul className="space-y-1 text-xs text-zinc-300">
                  {locations
                    .filter((l) => l.factionId === detailFaction.id)
                    .map((l) => (
                      <li key={l.id}>• {l.name}</li>
                    ))}
                </ul>
              </div>
            </div>

            {isStoryteller ? (
              <SecretNotesPanel
                campaignId={campaign.id}
                entityType="faction"
                entityId={detailFaction.id}
                entityTitle={detailFaction.name}
              />
            ) : null}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
