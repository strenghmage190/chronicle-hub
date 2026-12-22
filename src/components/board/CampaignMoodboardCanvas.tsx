"use client";

import {
  ArrowUpRight,
  BookOpen,
  Eye,
  EyeOff,
  ImagePlus,
  Link2,
  Lock,
  Plus,
  Save,
  StickyNote,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  createCanvasBoard,
  deleteCanvasBoard,
  subscribeCanvasBoards,
  updateCanvasBoard,
} from "@/lib/firebase/canvasBoards";
import {
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
} from "@/lib/firebase/wiki";
import { cn, safeUuid } from "@/lib/utils";
import type {
  CampaignFaction,
  CampaignLocation,
  CanvasBoardEdge,
  CanvasBoardItem,
  CanvasBoardRecord,
  NpcComposite,
} from "@/lib/v5/types";

export function CampaignMoodboardCanvas() {
  const { campaign, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const { pushToast } = useToast();

  const [boards, setBoards] = useState<CanvasBoardRecord[]>([]);
  const [activeBoardId, setActiveBoardId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [items, setItems] = useState<CanvasBoardItem[]>([]);
  const [edges, setEdges] = useState<CanvasBoardEdge[]>([]);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [connectFromId, setConnectFromId] = useState<string | null>(null);

  const [pan, setPan] = useState({ x: 24, y: 24 });
  const dragRef = useRef<
    | { mode: "pan"; startX: number; startY: number; origX: number; origY: number }
    | { mode: "card"; id: string; startX: number; startY: number; origX: number; origY: number }
    | null
  >(null);

  // Add Item Modals
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [noteImageUrl, setNoteImageUrl] = useState<string | null>(null);
  const [wikiPickOpen, setWikiPickOpen] = useState(false);

  const [npcs, setNpcs] = useState<NpcComposite[]>([]);
  const [factions, setFactions] = useState<CampaignFaction[]>([]);
  const [locations, setLocations] = useState<CampaignLocation[]>([]);

  useEffect(() => {
    setLoading(true);
    return subscribeCanvasBoards(
      campaign.id,
      isStoryteller,
      (list) => {
        setBoards(list);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        pushToast({
          title: "Erro ao carregar quadros",
          description: formatFirebaseError(err),
          variant: "error",
        });
      }
    );
  }, [campaign.id, isStoryteller, pushToast]);

  useEffect(() => {
    if (!wikiPickOpen) return;
    const u1 = subscribeCampaignNpcs(campaign.id, isStoryteller, setNpcs);
    const u2 = subscribeCampaignFactions(campaign.id, isStoryteller, setFactions);
    const u3 = subscribeCampaignLocations(campaign.id, isStoryteller, setLocations);
    return () => {
      u1();
      u2();
      u3();
    };
  }, [wikiPickOpen, campaign.id, isStoryteller]);

  const activeBoard = useMemo(
    () => boards.find((b) => b.id === activeBoardId) ?? boards[0] ?? null,
    [boards, activeBoardId]
  );

  useEffect(() => {
    if (!activeBoard) {
      setItems([]);
      setEdges([]);
      setDirty(false);
      return;
    }
    setItems(activeBoard.items ?? []);
    setEdges(activeBoard.edges ?? []);
    setDirty(false);
    setConnectFromId(null);
  }, [activeBoard?.id, activeBoard?.updatedAt]); // eslint-disable-line react-hooks/exhaustive-deps

  const itemMap = useMemo(() => new Map(items.map((it) => [it.id, it])), [items]);

  const handleCreateBoard = async () => {
    if (!isStoryteller || !user) return;
    try {
      const id = await createCanvasBoard(campaign.id, {
        title: `Quadro ${boards.length + 1}`,
        isVisible: false,
        createdBy: user.uid,
      });
      setActiveBoardId(id);
      pushToast({ title: "Quadro criado!", variant: "success" });
    } catch (err) {
      pushToast({
        title: "Erro ao criar quadro",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  const handleSaveBoard = async () => {
    if (!isStoryteller || !activeBoard) return;
    setSaving(true);
    try {
      await updateCanvasBoard(campaign.id, activeBoard.id, { items, edges });
      setDirty(false);
      pushToast({ title: "Quadro salvo!", variant: "success" });
    } catch (err) {
      pushToast({
        title: "Erro ao salvar quadro",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAddNoteOrImage = () => {
    if (!noteTitle.trim() && !noteContent.trim() && !noteImageUrl) return;
    const nextItem: CanvasBoardItem = {
      id: `card_${safeUuid()}`,
      kind: noteImageUrl && !noteContent.trim() ? "image" : "note",
      title: noteTitle.trim() || "Nota de Investigação",
      content: noteContent.trim(),
      imageUrl: noteImageUrl,
      entityHref: null,
      color: null,
      x: 80 + ((items.length * 36) % 360),
      y: 80 + ((items.length * 28) % 240),
      width: 240,
    };
    setItems((prev) => [...prev, nextItem]);
    setDirty(true);
    setNoteTitle("");
    setNoteContent("");
    setNoteImageUrl(null);
    setNoteOpen(false);
  };

  const handleAddWikiCard = (card: {
    title: string;
    content: string;
    imageUrl: string | null;
    href: string;
  }) => {
    const nextItem: CanvasBoardItem = {
      id: `wiki_${safeUuid()}`,
      kind: "wiki",
      title: card.title,
      content: card.content.slice(0, 260),
      imageUrl: card.imageUrl,
      entityHref: card.href,
      color: null,
      x: 100 + ((items.length * 40) % 380),
      y: 90 + ((items.length * 32) % 260),
      width: 240,
    };
    setItems((prev) => [...prev, nextItem]);
    setDirty(true);
    setWikiPickOpen(false);
  };

  const handleCardPointerDown = (e: React.PointerEvent, item: CanvasBoardItem) => {
    if (!isStoryteller || (e.target as HTMLElement).closest("button, a")) return;
    e.stopPropagation();
    dragRef.current = {
      mode: "card",
      id: item.id,
      startX: e.clientX,
      startY: e.clientY,
      origX: item.x,
      origY: item.y,
    };
  };

  const handleStagePointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("[data-board-card], button")) return;
    dragRef.current = {
      mode: "pan",
      startX: e.clientX,
      startY: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const handleStagePointerMove = (e: React.PointerEvent) => {
    const d = dragRef.current;
    if (!d) return;
    if (d.mode === "pan") {
      setPan({ x: d.origX + (e.clientX - d.startX), y: d.origY + (e.clientY - d.startY) });
    } else {
      const nextX = Math.round(d.origX + (e.clientX - d.startX));
      const nextY = Math.round(d.origY + (e.clientY - d.startY));
      setItems((prev) =>
        prev.map((it) => (it.id === d.id ? { ...it, x: nextX, y: nextY } : it))
      );
      setDirty(true);
    }
  };

  const stopDrag = () => {
    dragRef.current = null;
  };

  if (loading) {
    return (
      <div className="vvd-surface h-80 animate-pulse p-6 text-sm text-[var(--text-muted)]">
        Carregando quadros da campanha...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Board Selector & Actions */}
      <div className="vvd-surface flex flex-wrap items-center justify-between gap-2 p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {boards.map((b) => {
            const active = b.id === activeBoard?.id;
            return (
              <button
                key={b.id}
                type="button"
                aria-pressed={active}
                onClick={() => setActiveBoardId(b.id)}
                className={cn(
                  "inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--vvd-radius-sm)] border px-3 text-xs font-semibold transition",
                  active
                    ? "border-[var(--vvd-accent)] bg-[var(--vvd-accent-soft)] text-[var(--text-primary)]"
                    : "border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)] text-[var(--text-secondary)]"
                )}
              >
                <span>{b.title}</span>
                {!b.isVisible ? <Lock className="h-3 w-3 text-amber-400" /> : null}
              </button>
            );
          })}
          {isStoryteller ? (
            <button
              type="button"
              onClick={() => void handleCreateBoard()}
              className="btn-ghost-glass inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--vvd-radius-sm)] px-3 text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" />
              Novo Quadro
            </button>
          ) : null}
        </div>

        {isStoryteller && activeBoard ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setNoteOpen(true)}
              className="btn-ghost-glass inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--vvd-radius-sm)] px-3 text-xs font-semibold"
            >
              <StickyNote className="h-3.5 w-3.5 text-[var(--vvd-accent)]" />
              Nota / Imagem
            </button>
            <button
              type="button"
              onClick={() => setWikiPickOpen(true)}
              className="btn-ghost-glass inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--vvd-radius-sm)] px-3 text-xs font-semibold"
            >
              <BookOpen className="h-3.5 w-3.5 text-[var(--vvd-accent)]" />
              Puxar da Wiki
            </button>
            <button
              type="button"
              onClick={() =>
                void updateCanvasBoard(campaign.id, activeBoard.id, {
                  isVisible: !activeBoard.isVisible,
                })
              }
              className="btn-ghost-glass inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--vvd-radius-sm)] px-3 text-xs font-semibold"
            >
              {activeBoard.isVisible ? (
                <>
                  <Eye className="h-3.5 w-3.5" /> Visível
                </>
              ) : (
                <>
                  <EyeOff className="h-3.5 w-3.5" /> Só Mestre
                </>
              )}
            </button>
            <button
              type="button"
              disabled={!dirty || saving}
              onClick={() => void handleSaveBoard()}
              className="btn-accent inline-flex min-h-[40px] items-center gap-1.5 rounded-[var(--vvd-radius-sm)] px-3.5 text-xs font-semibold disabled:opacity-50"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Salvando..." : dirty ? "Salvar quadro" : "Salvo"}
            </button>
            <button
              type="button"
              onClick={() => {
                if (window.confirm(`Excluir o quadro "${activeBoard.title}"?`)) {
                  void deleteCanvasBoard(campaign.id, activeBoard.id);
                }
              }}
              aria-label="Excluir quadro"
              className="btn-danger flex min-h-[40px] min-w-[40px] items-center justify-center rounded-[var(--vvd-radius-sm)]"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : null}
      </div>

      {!activeBoard ? (
        <div className="vvd-canvas-stage flex min-h-[340px] flex-col items-center justify-center gap-3 p-8 text-center">
          <ImagePlus className="h-9 w-9 text-[var(--vvd-accent)]" />
          <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
            Nenhum quadro visual disponível
          </h3>
          <p className="max-w-md text-sm text-[var(--text-secondary)]">
            Crie um mural infinito para organizar pistas, retratos, fios de investigação e referências da mesa.
          </p>
          {isStoryteller ? (
            <button
              type="button"
              onClick={() => void handleCreateBoard()}
              className="btn-accent inline-flex min-h-[44px] items-center gap-2 rounded-[var(--vvd-radius-sm)] px-4 text-xs font-semibold"
            >
              <Plus className="h-4 w-4" />
              Criar primeiro quadro
            </button>
          ) : null}
        </div>
      ) : (
        <div
          onPointerDown={handleStagePointerDown}
          onPointerMove={handleStagePointerMove}
          onPointerUp={stopDrag}
          onPointerLeave={stopDrag}
          className="vvd-canvas-stage h-[560px] w-full cursor-grab select-none active:cursor-grabbing"
        >
          <div
            style={{ transform: `translate(${pan.x}px, ${pan.y}px)` }}
            className="relative h-[1200px] w-[1600px]"
          >
            <svg className="pointer-events-none absolute inset-0 h-full w-full" width={1600} height={1200}>
              {edges.map((edge) => {
                const a = itemMap.get(edge.fromId);
                const b = itemMap.get(edge.toId);
                if (!a || !b) return null;
                return (
                  <line
                    key={edge.id}
                    x1={a.x + a.width / 2}
                    y1={a.y + 44}
                    x2={b.x + b.width / 2}
                    y2={b.y + 44}
                    stroke="var(--vvd-accent)"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                  />
                );
              })}
            </svg>

            {items.map((item) => (
              <article
                key={item.id}
                data-board-card
                onPointerDown={(e) => handleCardPointerDown(e, item)}
                style={{ left: `${item.x}px`, top: `${item.y}px`, width: `${item.width}px` }}
                className={cn(
                  "vvd-board-card absolute space-y-2 p-3",
                  isStoryteller && "cursor-move",
                  connectFromId === item.id && "ring-2 ring-[var(--vvd-accent)]"
                )}
              >
                {item.imageUrl ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    loading="lazy"
                    className="h-28 w-full rounded-[var(--vvd-radius-sm)] object-cover"
                  />
                ) : null}

                <h4 className="font-display text-sm font-bold text-[var(--text-primary)]">
                  {item.title}
                </h4>

                {item.content ? (
                  <p className="whitespace-pre-wrap text-xs text-[var(--text-secondary)]">
                    {item.content}
                  </p>
                ) : null}

                <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1">
                  {item.entityHref ? (
                    <Link
                      href={item.entityHref}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--vvd-accent)] hover:underline"
                    >
                      Abrir <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  ) : (
                    <span />
                  )}

                  {isStoryteller ? (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          if (!connectFromId) {
                            setConnectFromId(item.id);
                          } else if (connectFromId === item.id) {
                            setConnectFromId(null);
                          } else {
                            setEdges((prev) => [
                              ...prev,
                              { id: `edge_${safeUuid()}`, fromId: connectFromId, toId: item.id },
                            ]);
                            setDirty(true);
                            setConnectFromId(null);
                          }
                        }}
                        title={connectFromId ? "Conectar até este card" : "Conectar fio"}
                        className="rounded border border-[var(--vvd-border-subtle)] px-1.5 py-1 text-[10px] font-semibold text-[var(--text-secondary)] hover:border-[var(--vvd-accent)]"
                      >
                        <Link2 className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setItems((prev) => prev.filter((x) => x.id !== item.id));
                          setEdges((prev) =>
                            prev.filter((ed) => ed.fromId !== item.id && ed.toId !== item.id)
                          );
                          setDirty(true);
                        }}
                        aria-label={`Remover ${item.title}`}
                        className="rounded border border-[var(--vvd-border-subtle)] px-1.5 py-1 text-[10px] text-[var(--text-muted)] hover:text-rose-300"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Modal: Add Note / Image */}
      {noteOpen ? (
        <Modal
          open={noteOpen}
          onClose={() => setNoteOpen(false)}
          title="Adicionar Nota ou Imagem ao Quadro"
          maxWidthClass="max-w-lg"
          footer={
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setNoteOpen(false)}
                className="btn-ghost-glass min-h-[40px] rounded-[var(--vvd-radius-sm)] px-4 text-xs"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleAddNoteOrImage}
                className="btn-accent min-h-[40px] rounded-[var(--vvd-radius-sm)] px-4 text-xs font-semibold"
              >
                Adicionar ao Quadro
              </button>
            </div>
          }
        >
          <div className="space-y-3">
            <input
              type="text"
              maxLength={140}
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              placeholder="Título da nota ou pista"
              className="input-dark w-full rounded-[var(--vvd-radius-sm)] px-3 py-2 text-sm"
            />
            <textarea
              rows={4}
              maxLength={2000}
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              placeholder="Anotação, suspeita ou detalhe..."
              className="input-dark w-full rounded-[var(--vvd-radius-sm)] px-3 py-2 text-sm"
            />
            <ImageUpload
              label="Imagem opcional"
              value={noteImageUrl}
              onChange={setNoteImageUrl}
              aspect={16 / 9}
            />
          </div>
        </Modal>
      ) : null}

      {/* Modal: Pick from Wiki */}
      {wikiPickOpen ? (
        <Modal
          open={wikiPickOpen}
          onClose={() => setWikiPickOpen(false)}
          title="Puxar Entidade da Wiki para o Quadro"
          maxWidthClass="max-w-lg"
        >
          <div className="space-y-2">
            {npcs.map((n) => (
              <button
                key={`npc-${n.id}`}
                type="button"
                onClick={() =>
                  handleAddWikiCard({
                    title: n.name,
                    content: n.details?.roleTitle || n.details?.affiliation || "NPC",
                    imageUrl: n.avatarUrl,
                    href: `/c/${campaign.id}/npcs?selected=${encodeURIComponent(n.id)}`,
                  })
                }
                className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)]/60 px-3 py-2 text-left text-xs hover:border-[var(--vvd-accent)]"
              >
                <span className="font-semibold text-[var(--text-primary)]">{n.name}</span>
                <span className="text-[10px] uppercase text-[var(--vvd-accent)]">NPC</span>
              </button>
            ))}
            {factions.map((f) => (
              <button
                key={`fac-${f.id}`}
                type="button"
                onClick={() =>
                  handleAddWikiCard({
                    title: f.name,
                    content: f.leaderName || "Facção",
                    imageUrl: f.coverUrl || f.crestUrl,
                    href: `/c/${campaign.id}/factions?selected=${encodeURIComponent(f.id)}`,
                  })
                }
                className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)]/60 px-3 py-2 text-left text-xs hover:border-[var(--vvd-accent)]"
              >
                <span className="font-semibold text-[var(--text-primary)]">{f.name}</span>
                <span className="text-[10px] uppercase text-[var(--vvd-accent)]">Facção</span>
              </button>
            ))}
            {locations.map((l) => (
              <button
                key={`loc-${l.id}`}
                type="button"
                onClick={() =>
                  handleAddWikiCard({
                    title: l.name,
                    content: l.district || "Local",
                    imageUrl: l.coverUrl || l.imageUrl,
                    href: `/c/${campaign.id}/locations?selected=${encodeURIComponent(l.id)}`,
                  })
                }
                className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-[var(--vvd-radius-sm)] border border-[var(--vvd-border-subtle)] bg-[var(--vvd-bg)]/60 px-3 py-2 text-left text-xs hover:border-[var(--vvd-accent)]"
              >
                <span className="font-semibold text-[var(--text-primary)]">{l.name}</span>
                <span className="text-[10px] uppercase text-[var(--vvd-accent)]">Local</span>
              </button>
            ))}
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
