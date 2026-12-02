"use client";

import { Building2, Crown, Eye, EyeOff, Link2, MapPin, Pencil, Plus, Radio, Search, Trash2, Users } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { SecretNotesPanel } from "@/components/character/SecretNotesPanel";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { CampaignHero, CoverArt, FogSeal, RpgPanel } from "@/components/rpg";
import { WodSymbol } from "@/components/rpg/WodSymbol";
import { getFactionSymbolSrc } from "@/lib/v5/wodAssets";
import { DetailDrawer, InfoboxRow } from "@/components/ui/DetailDrawer";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { MentionText } from "@/components/wiki/MentionText";
import { MentionTextarea } from "@/components/wiki/MentionTextarea";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { publishSpotlight } from "@/lib/firebase/live";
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
  const { user } = useAuth();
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

  const selectedFaction = useMemo(
    () => (selectedId ? factions.find((f) => f.id === selectedId) ?? null : null),
    [factions, selectedId]
  );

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

  const npcCountByFaction = useMemo(() => {
    const m = new Map<string, number>();
    for (const n of npcs) {
      const id = n.details?.factionId;
      if (id) m.set(id, (m.get(id) ?? 0) + 1);
    }
    return m;
  }, [npcs]);

  const linkedNpcTotal = useMemo(
    () => npcs.filter((n) => n.details?.factionId).length,
    [npcs]
  );

  const actionBtn =
    "inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/[0.14] bg-black/60 px-3 text-xs font-medium text-zinc-200 transition hover:bg-black/80 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]";

  const linkClass = "inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--accent-soft)] px-2.5 py-1 text-xs text-[var(--text-primary)] hover:border-[var(--accent)]";

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      <CampaignHero
        title={sysMeta.factionLabel}
        epigraph="Grupos, organizações e forças da mesa, com backlinks automáticos de NPCs e locais."
        icon={<Building2 className="h-7 w-7" strokeWidth={1.5} />}
        stats={[
          { label: "Organizações", value: factions.length },
          { label: "NPCs vinculados", value: linkedNpcTotal },
        ]}
        actions={
          isStoryteller ? (
            <button
              type="button"
              onClick={openCreate}
              className="btn-accent inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold shadow-lg"
            >
              <Plus className="h-4 w-4" />
              Nova {wikiLabels.groupLabel.toLowerCase()}
            </button>
          ) : null
        }
      />

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filtrar por nome, líder ou território"
          aria-label="Filtrar organizações"
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] py-2.5 pr-3 pl-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
        />
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="aspect-[4/3] animate-pulse rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] motion-reduce:animate-none"
            />
          ))}
        </div>
      ) : filteredFactions.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-[var(--border)] bg-[var(--bg-surface)] px-6 py-14 text-center">
          <Building2 className="mb-3 h-10 w-10 text-[var(--accent-muted)]" strokeWidth={1.5} />
          <p className="font-display text-lg text-[var(--text-primary)]">
            {factions.length === 0 ? "Nenhuma organização registrada" : "Nenhuma organização encontrada"}
          </p>
          <p className="mt-1 max-w-sm text-sm text-[var(--text-secondary)]">
            {factions.length === 0
              ? isStoryteller
                ? "Crie a primeira força da sua crônica e vincule NPCs e locais a ela."
                : "O Mestre ainda não revelou nenhuma organização."
              : "Tente outro termo de busca ou limpe o filtro."}
          </p>
          {factions.length === 0 && isStoryteller ? (
            <button
              type="button"
              onClick={openCreate}
              className="btn-accent mt-5 inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold"
            >
              <Plus className="h-4 w-4" />
              Criar primeira organização
            </button>
          ) : search ? (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="mt-5 rounded-xl border border-[var(--border)] px-4 py-2 text-sm text-[var(--text-primary)] hover:border-[var(--accent)]"
            >
              Limpar filtro
            </button>
          ) : null}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredFactions.map((fac, idx) => {
            const count = npcCountByFaction.get(fac.id) ?? 0;
            const hidden = isStoryteller && !fac.isVisible;
            return (
              <RpgPanel
                key={fac.id}
                as="article"
                interactive
                dossierLabel={`ORG #${String(idx + 1).padStart(2, "0")}`}
                className={cn("cv-card group relative", hidden && "border-dashed")}
              >
                <button
                  type="button"
                  onClick={() => setSelectedId(fac.id)}
                  aria-label={`Abrir ${fac.name}`}
                  className="flex w-full flex-col text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--accent)]"
                >
                  <CoverArt
                    url={fac.crestUrl}
                    seed={fac.id}
                    icon={
                      getFactionSymbolSrc(fac.name) ? (
                        <WodSymbol
                          src={getFactionSymbolSrc(fac.name)}
                          alt={fac.name}
                          className="h-16 w-16 text-[var(--accent-muted)]"
                        />
                      ) : (
                        <Building2 className="h-14 w-14" strokeWidth={1.25} />
                      )
                    }
                  >
                    {isStoryteller ? (
                      <div className="absolute top-2.5 right-2.5">
                        <FogSeal state={fac.isVisible ? "revealed" : "hidden"} />
                      </div>
                    ) : null}
                    <div className="absolute right-3 bottom-2.5 left-3">
                      <h2 className="font-display truncate text-xl font-semibold text-white">
                        {fac.name}
                      </h2>
                    </div>
                  </CoverArt>
                  <div className="space-y-2.5 p-3.5">
                    <p className="line-clamp-2 min-h-[2.5rem] text-sm text-[var(--text-secondary)]">
                      {fac.philosophy || fac.territories || "Ainda sem descrição."}
                    </p>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="inline-flex min-w-0 items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--accent-soft)] px-2 py-1 text-[var(--text-primary)]">
                        <Crown className="h-3 w-3 shrink-0" />
                        <span className="truncate">{fac.leaderName || "Sem líder conhecido"}</span>
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 text-[var(--text-muted)]">
                        <Users className="h-3.5 w-3.5" />
                        <span className="font-mono-num">{count}</span>
                        <span className="sr-only">NPCs vinculados</span>
                      </span>
                    </div>
                  </div>
                </button>
              </RpgPanel>
            );
          })}
        </div>
      )}

      {selectedFaction ? (
        <DetailDrawer
          open={!!selectedFaction}
        onClose={() => setSelectedId(null)}
        title={selectedFaction?.name ?? ""}
        subtitle={selectedFaction?.leaderName ? `Liderança: ${selectedFaction.leaderName}` : undefined}
        seed={selectedFaction?.id}
        coverUrl={selectedFaction?.crestUrl}
        coverFallbackIcon={<Building2 className="h-20 w-20" strokeWidth={1.25} />}
        badges={
          isStoryteller && selectedFaction ? (
            <FogSeal state={selectedFaction.isVisible ? "revealed" : "hidden"} />
          ) : null
        }
        headerActions={
          isStoryteller && selectedFaction ? (
            <>
              <button
                type="button"
                onClick={() => {
                  if (!user) return;
                  void publishSpotlight(campaign.id, {
                    kind: "faction",
                    title: selectedFaction.name,
                    subtitle: selectedFaction.leaderName
                      ? `Liderança: ${selectedFaction.leaderName}`
                      : wikiLabels.groupLabel,
                    imageUrl: selectedFaction.crestUrl,
                    body: selectedFaction.philosophy || selectedFaction.territories,
                    triggeredBy: user.uid,
                  });
                  pushToast({ title: "Organização exibida para toda a mesa!", variant: "success" });
                }}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-950/70 px-3 text-xs font-medium text-amber-200 transition hover:bg-amber-900"
              >
                <Radio className="h-3.5 w-3.5" /> Mostrar p/ mesa
              </button>
              <button
                type="button"
                onClick={() =>
                  void updateFaction(campaign.id, selectedFaction.id, {
                    isVisible: !selectedFaction.isVisible,
                  })
                }
                className={actionBtn}
              >
                {selectedFaction.isVisible ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" /> Ocultar
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" /> Revelar
                  </>
                )}
              </button>
              <button type="button" onClick={() => openEdit(selectedFaction)} className={actionBtn}>
                <Pencil className="h-3.5 w-3.5" /> Editar
              </button>
              <button
                type="button"
                onClick={() => void handleDelete(selectedFaction)}
                aria-label="Excluir organização"
                className={cn(actionBtn, "w-10 justify-center px-0 hover:text-red-400")}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </>
          ) : null
        }
        infobox={
          selectedFaction ? (
            <>
              <InfoboxRow label="Líder">{selectedFaction.leaderName || "—"}</InfoboxRow>
              <InfoboxRow label="Territórios / atuação">{selectedFaction.territories || "—"}</InfoboxRow>
              <InfoboxRow label="NPCs conhecidos">
                <span className="font-mono-num">{linkedNpcs.length}</span>
              </InfoboxRow>
              <InfoboxRow label="Locais">
                <span className="font-mono-num">{linkedLocs.length}</span>
              </InfoboxRow>
            </>
          ) : null
        }
        secrets={
          isStoryteller && selectedFaction ? (
            <SecretNotesPanel
              campaignId={campaign.id}
              entityType="faction"
              entityId={selectedFaction.id}
              entityTitle={selectedFaction.name}
            />
          ) : null
        }
      >
        {selectedFaction ? (
          <>
            <section className="rpg-prose">
              <h3 className="font-display">Ideologia, histórico e atuação</h3>
              <MentionText
                text={selectedFaction.philosophy}
                targets={mentionTargets}
                emptyFallback="Sem descrição pública."
              />
            </section>

            <section className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-3.5">
                <h3 className="font-display mb-2 flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]">
                  <Users className="h-3.5 w-3.5" /> NPCs vinculados ({linkedNpcs.length})
                </h3>
                {linkedNpcs.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">Nenhum NPC vinculado ainda.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {linkedNpcs.map((n) => (
                      <Link
                        key={n.id}
                        href={`/c/${campaign.id}/npcs?selected=${encodeURIComponent(n.id)}`}
                        className={linkClass}
                      >
                        {n.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-3.5">
                <h3 className="font-display mb-2 flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]">
                  <MapPin className="h-3.5 w-3.5" /> Locais sob influência ({linkedLocs.length})
                </h3>
                {linkedLocs.length === 0 ? (
                  <p className="text-xs text-[var(--text-muted)]">Nenhum local vinculado ainda.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {linkedLocs.map((l) => (
                      <Link
                        key={l.id}
                        href={`/c/${campaign.id}/locations?selected=${encodeURIComponent(l.id)}`}
                        className={linkClass}
                      >
                        {l.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </section>

            {textMentions.length > 0 ? (
              <section className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-3 text-xs">
                <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                  <Link2 className="h-3.5 w-3.5" /> Citados no texto:
                </span>
                {textMentions.map((m) => (
                  <Link
                    key={`${m.type}-${m.id}`}
                    href={m.href}
                    className="rounded border border-[var(--border)] px-2 py-0.5 text-[var(--text-secondary)] hover:border-[var(--accent)]"
                  >
                    @{m.name}
                  </Link>
                ))}
              </section>
            ) : null}
          </>
        ) : null}
        </DetailDrawer>
      ) : null}
      {/* Editor Modal */}
      {editorOpen ? (
        <Modal
          open={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editing ? `Editar ${editing.name}` : `Nova ${wikiLabels.groupLabel}`}
        maxWidthClass="max-w-xl"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="btn-ghost-glass rounded-xl px-4 py-2 text-sm font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="faction-editor-form"
              disabled={saving || !name.trim()}
              className="btn-accent rounded-xl px-5 py-2 text-sm font-semibold disabled:opacity-50"
            >
              {saving ? "Salvando..." : "Salvar"}
            </button>
          </div>
        }
      >
        <form id="faction-editor-form" onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-medium text-[var(--text-secondary)]">Nome</label>
            <input
              type="text"
              required
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
            />
          </div>
          <ImageUpload
            label="Brasão / Símbolo (opcional)"
            value={crestUrl}
            onChange={setCrestUrl}
            aspect={1}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Líder Conhecido</label>
              <input
                type="text"
                value={leaderName}
                onChange={(e) => setLeaderName(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-[var(--text-secondary)]">Territórios / Atuação</label>
              <input
                type="text"
                value={territories}
                onChange={(e) => setTerritories(e.target.value)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
              />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-[var(--text-secondary)]">
              Ideologia / Resumo (use @ para vincular)
            </label>
            <MentionTextarea
              rows={4}
              value={philosophy}
              onChange={setPhilosophy}
              targets={mentionTargets}
            />
          </div>
          <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <input
              type="checkbox"
              checked={isVisible}
              onChange={(e) => setIsVisible(e.target.checked)}
              className="h-4 w-4 accent-[var(--accent)]"
            />
            Visível para os jogadores
          </label>
        </form>
        </Modal>
      ) : null}
    </div>
  );
}
