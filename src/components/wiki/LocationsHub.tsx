"use client";

import { Building2, Eye, EyeOff, MapPin, Plus, Trash2, User } from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useCampaign } from "@/app/c/[campaignId]/layout";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  createLocation,
  deleteLocation,
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
  updateLocation,
} from "@/lib/firebase/wiki";
import { cn } from "@/lib/utils";
import type {
  CampaignFaction,
  CampaignLocation,
  NpcComposite,
} from "@/lib/v5/types";

export function LocationsHub() {
  const { campaign, member } = useCampaign();
  const { pushToast } = useToast();
  const isStoryteller = member.role === "storyteller";

  const [locations, setLocations] = useState<CampaignLocation[]>([]);
  const [factions, setFactions] = useState<CampaignFaction[]>([]);
  const [npcs, setNpcs] = useState<NpcComposite[]>([]);
  const [loading, setLoading] = useState(true);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<CampaignLocation | null>(null);
  const [name, setName] = useState("");
  const [district, setDistrict] = useState("");
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [factionId, setFactionId] = useState("");
  const [controllerNpcId, setControllerNpcId] = useState("");
  const [rules, setRules] = useState("");
  const [description, setDescription] = useState("");
  const [isVisible, setIsVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  const [detailLoc, setDetailLoc] = useState<CampaignLocation | null>(null);

  useEffect(() => {
    setLoading(true);
    const u1 = subscribeCampaignLocations(
      campaign.id,
      isStoryteller,
      (list) => {
        setLocations(list);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        pushToast({
          title: "Erro ao carregar locais",
          description: formatFirebaseError(err),
          variant: "error",
        });
      }
    );
    const u2 = subscribeCampaignFactions(campaign.id, isStoryteller, setFactions);
    const u3 = subscribeCampaignNpcs(campaign.id, isStoryteller, setNpcs);
    return () => {
      u1();
      u2();
      u3();
    };
  }, [campaign.id, isStoryteller, pushToast]);

  const factionMap = useMemo(() => new Map(factions.map((f) => [f.id, f])), [factions]);
  const npcMap = useMemo(() => new Map(npcs.map((n) => [n.id, n])), [npcs]);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setDistrict("");
    setImageUrl(null);
    setFactionId("");
    setControllerNpcId("");
    setRules("");
    setDescription("");
    setIsVisible(false);
    setEditorOpen(true);
  };

  const openEdit = (loc: CampaignLocation) => {
    setEditing(loc);
    setName(loc.name);
    setDistrict(loc.district);
    setImageUrl(loc.imageUrl);
    setFactionId(loc.factionId ?? "");
    setControllerNpcId(loc.controllerNpcId ?? "");
    setRules(loc.rules);
    setDescription(loc.description);
    setIsVisible(loc.isVisible);
    setEditorOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!isStoryteller) return;
    setSaving(true);
    try {
      const payload = {
        name,
        district,
        imageUrl,
        factionId: factionId || null,
        controllerNpcId: controllerNpcId || null,
        rules,
        description,
        isVisible,
      };
      if (editing) {
        await updateLocation(campaign.id, editing.id, payload);
        pushToast({ title: "Local atualizado!", variant: "success" });
      } else {
        await createLocation(campaign.id, payload);
        pushToast({ title: "Local criado!", variant: "success" });
      }
      setEditorOpen(false);
    } catch (err) {
      pushToast({
        title: "Erro ao salvar local",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (loc: CampaignLocation) => {
    if (!isStoryteller || !window.confirm(`Excluir "${loc.name}"?`)) return;
    await deleteLocation(campaign.id, loc.id);
    if (detailLoc?.id === loc.id) setDetailLoc(null);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-zinc-100 sm:text-3xl">
            Locais Importantes
          </h1>
          <p className="mt-0.5 text-sm text-zinc-400">
            Pontos de interesse, bases, distritos e regras locais descobertas pelo grupo.
          </p>
        </div>

        {isStoryteller ? (
          <button
            type="button"
            onClick={openCreate}
            className="btn-accent inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-lg"
          >
            <Plus className="h-4 w-4" />
            Novo Local
          </button>
        ) : null}
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2].map((i) => (
            <div key={i} className="h-56 animate-pulse rounded-2xl border border-[#2a2a2e] bg-[#161618]" />
          ))}
        </div>
      ) : locations.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#2a2a2e] bg-[#161618]/50 p-10 text-center">
          <MapPin className="mx-auto mb-3 h-10 w-10 text-zinc-600" />
          <p className="font-display text-lg text-zinc-200">Nenhum local revelado ainda</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {locations.map((loc) => {
            const fac = loc.factionId ? factionMap.get(loc.factionId) : undefined;
            const ctrl = loc.controllerNpcId ? npcMap.get(loc.controllerNpcId) : undefined;

            return (
              <article
                key={loc.id}
                className={cn(
                  "flex flex-col justify-between overflow-hidden rounded-2xl border bg-[#161618] transition",
                  loc.isVisible
                    ? "border-[#2a2a2e] hover:border-zinc-500"
                    : "border-dashed border-zinc-700 opacity-75"
                )}
              >
                <div>
                  {loc.imageUrl ? (
                    <button
                      type="button"
                      onClick={() => setDetailLoc(loc)}
                      className="block w-full bg-[#0d0d0d]"
                    >
                      <img
                        src={loc.imageUrl}
                        alt={loc.name}
                        className="h-40 w-full object-cover"
                      />
                    </button>
                  ) : null}

                  <div className="space-y-2 p-4">
                    <button
                      type="button"
                      onClick={() => setDetailLoc(loc)}
                      className="text-left"
                    >
                      <h2 className="font-display text-lg font-semibold text-zinc-100 hover:text-white">
                        {loc.name}
                      </h2>
                    </button>
                    {loc.district ? (
                      <p className="text-xs text-zinc-400">{loc.district}</p>
                    ) : null}

                    <div className="flex flex-wrap gap-1.5 text-[11px] text-zinc-300">
                      {fac ? (
                        <span className="inline-flex items-center gap-1 rounded bg-zinc-900 px-2 py-0.5">
                          <Building2 className="h-3 w-3" /> {fac.name}
                        </span>
                      ) : null}
                      {ctrl ? (
                        <span className="inline-flex items-center gap-1 rounded bg-zinc-900 px-2 py-0.5">
                          <User className="h-3 w-3" /> {ctrl.name}
                        </span>
                      ) : null}
                    </div>

                    {loc.description ? (
                      <p className="line-clamp-3 text-xs text-zinc-400">{loc.description}</p>
                    ) : null}
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[#2a2a2e] px-4 py-2.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setDetailLoc(loc)}
                    className="font-medium text-zinc-200 hover:text-white"
                  >
                    Ver detalhes
                  </button>
                  {isStoryteller ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          void updateLocation(campaign.id, loc.id, {
                            isVisible: !loc.isVisible,
                          })
                        }
                        className="rounded-lg border border-[#2a2a2e] bg-zinc-900 p-1.5"
                      >
                        {loc.isVisible ? (
                          <Eye className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5 text-amber-400" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(loc)}
                        className="text-zinc-300 hover:text-white"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(loc)}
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
        title={editing ? `Editar ${editing.name}` : "Novo Local Importante"}
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Nome do Local</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Bairro / Região</label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              />
            </div>
          </div>

          <ImageUpload label="Imagem do Local (opcional)" value={imageUrl} onChange={setImageUrl} />

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-zinc-300">Controlado por (Facção)</label>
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
              <label className="text-xs font-medium text-zinc-300">Responsável (NPC)</label>
              <select
                value={controllerNpcId}
                onChange={(e) => setControllerNpcId(e.target.value)}
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
              >
                <option value="">Nenhum</option>
                {npcs.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-zinc-300">Regras / Protocolos do Local</label>
            <textarea
              rows={2}
              value={rules}
              onChange={(e) => setRules(e.target.value)}
              className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-2.5 text-sm text-zinc-100"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-zinc-300">Descrição do Ambiente</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-2.5 text-sm text-zinc-100"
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
        open={Boolean(detailLoc)}
        onClose={() => setDetailLoc(null)}
        title={detailLoc?.name ?? ""}
        subtitle={detailLoc?.district || undefined}
        maxWidthClass="max-w-2xl"
      >
        {detailLoc ? (
          <div className="space-y-4">
            {detailLoc.imageUrl ? (
              <img
                src={detailLoc.imageUrl}
                alt={detailLoc.name}
                className="max-h-64 w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] object-cover"
              />
            ) : null}
            {detailLoc.rules ? (
              <div className="rounded-xl border border-amber-800/40 bg-amber-950/20 p-3 text-xs text-amber-100">
                <strong>Regras do local:</strong> {detailLoc.rules}
              </div>
            ) : null}
            <p className="whitespace-pre-line text-sm text-zinc-200">
              {detailLoc.description || "Sem descrição."}
            </p>
            {isStoryteller ? (
              <SecretNotesPanel
                campaignId={campaign.id}
                entityType="location"
                entityId={detailLoc.id}
                entityTitle={detailLoc.name}
              />
            ) : null}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
