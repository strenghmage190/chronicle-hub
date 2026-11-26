"use client";

import { Building2, Eye, EyeOff, Link2, MapPin, Plus, Search, Trash2, Users } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { MentionText } from "@/components/wiki/MentionText";
import { MentionTextarea } from "@/components/wiki/MentionTextarea";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  createFaction,
  deleteFaction,
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
  updateFaction,
} from "@/lib/firebase/wiki";
import { getSystemMeta, getSystemWikiLabels } from "@/lib/systems/catalog";
import { cn } from "@/lib/utils";
import type {
  CampaignFaction,
  CampaignLocation,
  NpcComposite,
} from "@/lib/v5/types";
import {
  buildCampaignMentionTargets,
  extractMentionedTargets,
} from "@/lib/wiki/mentions";

export function FactionsHub() {
  const { campaign, isStoryteller } = useCampaign();
  const searchParams = useSearchParams();
  const { pushToast } = useToast();

  const sysMeta = getSystemMeta(campaign.system ?? "vtm_v5");
  const wikiLabels = getSystemWikiLabels(campaign.system ?? "vtm_v5");

  const [factions, setFactions] = useState<CampaignFaction[]>([]);
  const [npcs, setNpcs] = useState<NpcComposite[]>([]);
  const [locations, setLocations] = useState<CampaignLocation[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<CampaignFaction | null>(null);
  const [name, setName] = useState("");
  const [crestUrl, setCrestUrl] = useState<string | null>(null);
  const [leaderName, setLeaderName] = useState("");
  const [territories, setTerritories] = useState("");
  const [philosophy, setPhilosophy] = useState("");
  const [isVisible, setIsVisible] = useState(false);
  const [saving, setSaving] = useState(false);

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
          title: "Erro ao carregar organizações",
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

  const querySelected = searchParams.get("selected");
  useEffect(() => {
    if (querySelected) {
      setSelectedId(querySelected);
    }
  }, [querySelected]);

  const mentionTargets = useMemo(
    () => buildCampaignMentionTargets(campaign.id, npcs, factions, locations),
    [campaign.id, npcs, factions, locations]
  );

  const filteredFactions = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return factions;
    return factions.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.leaderName.toLowerCase().includes(q) ||
        f.territories.toLowerCase().includes(q)
    );
  }, [factions, search]);

  const selectedFaction = useMemo(() => {
    if (filteredFactions.length === 0) return null;
    return (
      filteredFactions.find((f) => f.id === selectedId) ??
      factions.find((f) => f.id === selectedId) ??
      filteredFactions[0]
    );
  }, [filteredFactions, factions, selectedId]);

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
        const createdId = await createFaction(campaign.id, {
          name,
          crestUrl,
          leaderName,
          territories,
          philosophy,
          isVisible,
        });
        setSelectedId(createdId);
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
    if (selectedId === f.id) setSelectedId(null);
  };

  const linkedNpcs = useMemo(
    () =>
      selectedFaction
        ? npcs.filter((n) => n.details?.factionId === selectedFaction.id)
        : [],
    [npcs, selectedFaction]
  );

  const linkedLocs = useMemo(
    () =>
      selectedFaction
        ? locations.filter((l) => l.factionId === selectedFaction.id)
        : [],
    [locations, selectedFaction]
  );

  const textMentions = useMemo(() => {
    if (!selectedFaction) return [];
    return extractMentionedTargets(selectedFaction.philosophy, mentionTargets);
  }, [selectedFaction, mentionTargets]);

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border)] pb-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
            {sysMeta.factionLabel}
          </h1>
          <p className="mt-0.5 text-sm text-[var(--text-secondary)]">
            Grupos, organizações e forças da mesa com Backlinks automáticos de NPCs e Locais.
          </p>
        </div>

        {isStoryteller ? (
          <button
            type="button"
            onClick={openCreate}
            className="btn-accent inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-lg"
          >
            <Plus className="h-4 w-4" />
            Nova {wikiLabels.groupLabel}
          </button>
        ) : null}
      </div>

      {/* Split-View Workspace */}
      <div className="grid gap-5 lg:grid-cols-[300px_1fr]">
        <aside className="flex flex-col gap-3 rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]/95 p-3.5 lg:max-h-[calc(100vh-11rem)]">
          <div className="relative">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Filtrar ${wikiLabels.groupLabel.toLowerCase()}...`}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] py-2 pr-3 pl-9 text-xs text-[var(--text-primary)]"
            />
          </div>

          <div className="flex-1 space-y-1.5 overflow-y-auto">
            {loading ? (
              [1, 2].map((i) => (
                <div
                  key={i}
                  className="h-14 animate-pulse rounded-xl border border-[var(--border)] bg-[var(--bg-base)]"
                />
              ))
            ) : filteredFactions.length === 0 ? (
              <p className="py-6 text-center text-xs text-[var(--text-muted)]">
                Nenhuma organização cadastrada.
              </p>
            ) : (
              filteredFactions.map((fac) => {
                const isSelected = selectedFaction?.id === fac.id;
                const countN = npcs.filter((n) => n.details?.factionId === fac.id).length;
                return (
                  <button
                    key={fac.id}
                    type="button"
                    onClick={() => setSelectedId(fac.id)}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-xl border p-2.5 text-left transition",
                      isSelected
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] shadow-inner"
                        : "border-transparent bg-[var(--bg-base)]/60 hover:border-[var(--border)]",
                      !fac.isVisible && "border-dashed opacity-75"
                    )}
                  >
                    {fac.crestUrl ? (
                      <img
                        src={fac.crestUrl}
                        alt={fac.name}
                        className="h-10 w-10 shrink-0 rounded-lg border border-[var(--border)] object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--border)] bg-[var(--bg-surface)]">
                        <Building2 className="h-4 w-4 text-[var(--text-muted)]" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
                          {fac.name}
                        </span>
                        {isStoryteller ? (
                          fac.isVisible ? (
                            <Eye className="h-3 w-3 shrink-0 text-emerald-400" />
                          ) : (
                            <EyeOff className="h-3 w-3 shrink-0 text-amber-400" />
                          )
                        ) : null}
                      </div>
                      <p className="truncate text-[11px] text-[var(--text-muted)]">
                        {fac.leaderName || `${countN} membro(s)`}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Right Article + Infobox */}
        <section className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)]/95 p-5 shadow-xl">
          {!selectedFaction ? (
            <div className="flex min-h-[340px] flex-col items-center justify-center text-center">
              <Building2 className="mb-3 h-10 w-10 text-[var(--text-muted)]" />
              <p className="font-display text-lg text-[var(--text-primary)]">
                Nenhuma {wikiLabels.groupLabel.toLowerCase()} selecionada
              </p>
            </div>
          ) : (
            <div className="grid gap-6 xl:grid-cols-[1fr_290px]">
              <div className="space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border)] pb-4">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
                      {selectedFaction.name}
                    </h2>
                    {selectedFaction.leaderName ? (
                      <p className="mt-1 text-xs text-[var(--text-muted)]">
                        Liderança: <strong className="text-[var(--text-primary)]">{selectedFaction.leaderName}</strong>
                      </p>
                    ) : null}
                  </div>

                  {isStoryteller ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          void updateFaction(campaign.id, selectedFaction.id, {
                            isVisible: !selectedFaction.isVisible,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-2.5 py-1.5 text-xs text-[var(--text-secondary)]"
                      >
                        {selectedFaction.isVisible ? (
                          <>
                            <Eye className="h-3.5 w-3.5 text-emerald-400" /> Visível
                          </>
                        ) : (
                          <>
                            <EyeOff className="h-3.5 w-3.5 text-amber-400" /> Oculto
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEdit(selectedFaction)}
                        className="rounded-lg border border-[var(--border)] bg-[var(--bg-base)] px-3 py-1.5 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent)]"
                      >
                        Editar
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(selectedFaction)}
                        className="rounded-lg border border-[var(--border)] bg-[var(--bg-base)] p-1.5 text-[var(--text-muted)] hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ) : null}
                </div>

                <div>
                  <h3 className="mb-2 text-xs font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                    Ideologia, Histórico & Atuação
                  </h3>
                  <MentionText
                    text={selectedFaction.philosophy}
                    targets={mentionTargets}
                    emptyFallback="Sem descrição pública."
                  />
                </div>

                {/* Automatic Backlinks */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/70 p-3.5">
                    <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] uppercase">
                      <Users className="h-3.5 w-3.5" /> NPCs Vinculados ({linkedNpcs.length})
                    </h4>
                    {linkedNpcs.length === 0 ? (
                      <p className="text-xs text-[var(--text-muted)]">Nenhum NPC vinculado.</p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {linkedNpcs.map((n) => (
                          <Link
                            key={n.id}
                            href={`/c/${campaign.id}/npcs?selected=${encodeURIComponent(n.id)}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-violet-700/40 bg-violet-950/30 px-2.5 py-1 text-xs text-violet-200 hover:border-violet-500"
                          >
                            {n.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/70 p-3.5">
                    <h4 className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] uppercase">
                      <MapPin className="h-3.5 w-3.5" /> Locais Sob Influência ({linkedLocs.length})
                    </h4>
                    {linkedLocs.length === 0 ? (
                      <p className="text-xs text-[var(--text-muted)]">Nenhum local vinculado.</p>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {linkedLocs.map((l) => (
                          <Link
                            key={l.id}
                            href={`/c/${campaign.id}/locations?selected=${encodeURIComponent(l.id)}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-cyan-700/40 bg-cyan-950/30 px-2.5 py-1 text-xs text-cyan-200 hover:border-cyan-500"
                          >
                            {l.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {textMentions.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/50 p-3 text-xs">
                    <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                      <Link2 className="h-3.5 w-3.5" /> Citados no texto:
                    </span>
                    {textMentions.map((m) => (
                      <Link
                        key={`${m.type}-${m.id}`}
                        href={m.href}
                        className="rounded border border-[var(--border)] bg-[var(--bg-surface)] px-2 py-0.5 text-[var(--text-secondary)] hover:border-[var(--accent)]"
                      >
                        @{m.name}
                      </Link>
                    ))}
                  </div>
                ) : null}

                {isStoryteller ? (
                  <SecretNotesPanel
                    campaignId={campaign.id}
                    entityType="faction"
                    entityId={selectedFaction.id}
                    entityTitle={selectedFaction.name}
                  />
                ) : null}
              </div>

              {/* Lateral Infobox */}
              <aside className="h-fit space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--bg-base)]/90 p-4">
                {selectedFaction.crestUrl ? (
                  <img
                    src={selectedFaction.crestUrl}
                    alt={selectedFaction.name}
                    className="aspect-square w-full rounded-xl border border-[var(--border)] object-cover"
                  />
                ) : (
                  <div className="flex aspect-square w-full items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--bg-surface)]">
                    <Building2 className="h-12 w-12 text-[var(--text-muted)]" />
                  </div>
                )}

                <div className="space-y-2.5 border-t border-[var(--border)] pt-3 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-[var(--text-muted)]">Líder:</span>
                    <span className="text-right font-semibold text-[var(--text-primary)]">
                      {selectedFaction.leaderName || "—"}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <span className="text-[var(--text-muted)]">Territórios / Atuação:</span>
                    <p className="text-[var(--text-primary)]">
                      {selectedFaction.territories || "—"}
                    </p>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[var(--text-muted)]">NPCs conhecidos:</span>
                    <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                      {linkedNpcs.length}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-[var(--text-muted)]">Locais:</span>
                    <span className="font-mono-num font-semibold text-[var(--text-primary)]">
                      {linkedLocs.length}
                    </span>
                  </div>
                </div>
              </aside>
            </div>
          )}
        </section>
      </div>

      {/* Editor Modal */}
      <Modal
        open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editing ? `Editar ${editing.name}` : `Nova ${wikiLabels.groupLabel}`}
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
            <label className="text-xs font-medium text-zinc-300">
              Ideologia / Resumo (use @ para vincular)
            </label>
            <MentionTextarea
              rows={4}
              value={philosophy}
              onChange={setPhilosophy}
              targets={mentionTargets}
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
    </div>
  );
}
