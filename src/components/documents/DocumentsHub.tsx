"use client";
import { useSearchParams } from "next/navigation";

import {
  Check,
  Copy,
  Eye,
  EyeOff,
  Feather,
  FileDown,
  FilePlus2,
  FileText,
  FolderArchive,
  Radio,
  Search,
  Tag,
  Trash2,
  Upload,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { VvdStageFrame } from "@/components/shared/VvdStageFrame";
import { VvdTabBar } from "@/components/shared/VvdTabBar";

const QuillManuscriptStudio = dynamic(
  () => import("./QuillManuscriptStudio").then((m) => m.QuillManuscriptStudio),
  { ssr: false }
);
import { useCampaign } from "@/components/providers/CampaignProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { CampaignHero, CoverArt } from "@/components/rpg";
import { useToast } from "@/components/ui/ToastProvider";
import {
  exportDocumentToEcdiseCard,
  parseEcdiseImportPayload,
  type SanitizedEcdiseDocument,
} from "@/lib/bridge/ecdise";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  createCampaignDocument,
  deleteCampaignDocument,
  subscribeCampaignDocuments,
  updateCampaignDocument,
} from "@/lib/firebase/documents";
import { publishSpotlight } from "@/lib/firebase/live";
import { cn } from "@/lib/utils";
import type { DiscoveredDocument } from "@/lib/v5/types";

export function DocumentsHub({
  standaloneView,
}: {
  standaloneView?: "quill";
} = {}) {
  const { campaign, member, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const { pushToast } = useToast();

  const [documents, setDocuments] = useState<DiscoveredDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [docView, setDocView] = useState<"archive" | "quill">("archive");
  const [search, setSearch] = useState("");
  const [selectedTag, setSelectedTag] = useState<string>("all");

  // Create Document Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [docTitle, setDocTitle] = useState("");
  const [docDesc, setDocDesc] = useState("");
  const [docImageUrl, setDocImageUrl] = useState<string | null>(null);
  const [docTagsRaw, setDocTagsRaw] = useState("");
  const [docVisible, setDocVisible] = useState(true);
  const [creating, setCreating] = useState(false);

  // Import from Arquivo-Ecdise Modal
  const [importOpen, setImportOpen] = useState(false);
  const [importJson, setImportJson] = useState("");
  const [includeHidden, setIncludeHidden] = useState(false);
  const [importPreview, setImportPreview] = useState<SanitizedEcdiseDocument[] | null>(
    null
  );
  const [importError, setImportError] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);

  // Detail / Lightbox Modal
  const selected = useSearchParams()?.get("selected");
  const detailDoc = documents.find(doc => doc.id === selected);
  function setDetailDoc(doc: DiscoveredDocument | null) {
    const url = new URL(window.location.href);
    if(doc) url.searchParams.set("selected",doc.id);
    else url.searchParams.delete("selected");
    window.history[doc ? "pushState" : "replaceState"](null,"",url);
  }
  const [copiedDocId, setCopiedDocId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    const unsub = subscribeCampaignDocuments(
      campaign.id,
      isStoryteller,
      user.uid,
      (list) => {
        setDocuments(list);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        pushToast({
          title: "Erro ao carregar documentos",
          description: formatFirebaseError(err),
          variant: "error",
        });
      }
    );
    return () => unsub();
  }, [campaign.id, isStoryteller, user, pushToast]);

  const stats = useMemo(() => {
    const ecdiseCount = documents.filter((d) => d.source === "ecdise").length;
    const visibleCount = documents.filter((d) => d.isVisible).length;
    return [
      { value: documents.length, label: documents.length === 1 ? "Documento" : "Documentos", accent: true },
      { value: ecdiseCount, label: "Arquivo-Ecdise" },
      ...(isStoryteller ? [{ value: visibleCount, label: "Visíveis" }] : []),
    ];
  }, [documents, isStoryteller]);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    for (const d of documents) {
      for (const t of d.tags ?? []) set.add(t);
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [documents]);

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return documents.filter((d) => {
      if (selectedTag !== "all" && !(d.tags ?? []).includes(selectedTag)) {
        return false;
      }
      if (!q) return true;
      return (
        d.title.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q) ||
        (d.tags ?? []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [documents, search, selectedTag]);

  const handleCreateDoc = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setCreating(true);
    try {
      const tags = docTagsRaw
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
        .slice(0, 20);
      await createCampaignDocument(campaign.id, {
        title: docTitle,
        description: docDesc,
        imageUrl: docImageUrl,
        tags,
        source: "hub",
        submittedBy: user.uid,
        submittedByName: member.displayName || user.displayName || "Jogador",
        isVisible: isStoryteller ? docVisible : true,
      });
      pushToast({ title: "Documento salvo na mesa!", variant: "success" });
      setCreateOpen(false);
      setDocTitle("");
      setDocDesc("");
      setDocImageUrl(null);
      setDocTagsRaw("");
      setDocVisible(true);
    } catch (err) {
      pushToast({
        title: "Erro ao criar documento",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setCreating(false);
    }
  };

  const handlePreviewImport = () => {
    setImportError(null);
    try {
      const parsed = parseEcdiseImportPayload(importJson, {
        includeHidden: isStoryteller && includeHidden,
      });
      if (parsed.length === 0) {
        setImportError(
          "Nenhuma pista pública encontrada no JSON (pistas ocultas ou trancadas foram filtradas por segurança)."
        );
        setImportPreview(null);
        return;
      }
      setImportPreview(parsed);
    } catch (err) {
      setImportError(err instanceof Error ? err.message : "Erro ao ler JSON.");
      setImportPreview(null);
    }
  };

  const handleConfirmImport = async () => {
    if (!user || !importPreview || importPreview.length === 0) return;
    setImporting(true);
    try {
      for (const item of importPreview) {
        await createCampaignDocument(campaign.id, {
          title: item.title,
          description: item.description,
          imageUrl: item.imageUrl,
          tags: item.tags,
          source: "ecdise",
          sourceCardId: item.sourceCardId,
          submittedBy: user.uid,
          submittedByName: member.displayName || user.displayName || "Mesa",
          isVisible: true,
        });
      }
      pushToast({
        title: `${importPreview.length} documento(s) importado(s)!`,
        description: "Dados secretos/UV foram mantidos fora por segurança.",
        variant: "success",
      });
      setImportOpen(false);
      setImportJson("");
      setImportPreview(null);
    } catch (err) {
      pushToast({
        title: "Erro ao importar",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setImporting(false);
    }
  };

  const handleCopyForEcdise = async (doc: DiscoveredDocument) => {
    const payload = JSON.stringify(exportDocumentToEcdiseCard(doc), null, 2);
    try {
      await navigator.clipboard.writeText(payload);
      setCopiedDocId(doc.id);
      pushToast({
        title: "JSON copiado para o Arquivo-Ecdise!",
        description: "Cole na criação/importação de pistas do Arquivo-Ecdise.",
        variant: "success",
      });
      setTimeout(() => setCopiedDocId(null), 2000);
    } catch {
      pushToast({ title: "Não foi possível copiar para a área de transferência.", variant: "error" });
    }
  };

  const handleToggleVisibility = async (doc: DiscoveredDocument) => {
    if (!isStoryteller) return;
    try {
      await updateCampaignDocument(campaign.id, doc.id, {
        isVisible: !doc.isVisible,
      });
    } catch (err) {
      pushToast({
        title: "Erro ao alterar visibilidade",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  const handleDeleteDoc = async (doc: DiscoveredDocument) => {
    if (!window.confirm(`Excluir o documento "${doc.title}"?`)) return;
    try {
      await deleteCampaignDocument(campaign.id, doc.id);
      if (detailDoc?.id === doc.id) setDetailDoc(null);
      pushToast({ title: "Documento removido", variant: "info" });
    } catch (err) {
      pushToast({
        title: "Erro ao remover",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  const activeDocView = standaloneView ?? docView;

  return (
    <div
      className={cn(
        "mx-auto px-3 sm:px-5",
        activeDocView === "quill"
          ? standaloneView === "quill"
            ? "w-full max-w-none py-3"
            : "w-full max-w-none space-y-5 py-4 pb-24"
          : "max-w-6xl space-y-6 py-5 pb-24 sm:py-7"
      )}
    >
      {standaloneView ? null : (
        <VvdTabBar
          ariaLabel="Modos de Documentos"
          activeId={docView}
          onChange={setDocView}
          rightSlot={
            <Link
              href={`/c/${campaign.id}/quill`}
              className="btn-ghost-glass inline-flex min-h-9 items-center gap-1.5 rounded-[var(--vvd-radius-sm)] px-2.5 text-xs font-medium"
            >
              <Feather className="h-3.5 w-3.5 text-[var(--vvd-accent)]" />
              Abrir Estúdio Quill
            </Link>
          }
          tabs={[
            { id: "archive", label: "Acervo de Documentos", icon: <FolderArchive className="h-3.5 w-3.5" /> },
            { id: "quill", label: "Estúdio Quill", icon: <Feather className="h-3.5 w-3.5" /> },
          ]}
        />
      )}

      {activeDocView === "archive" ? (
        <CampaignHero
          fieldCover="documents"
          title="Documentos Descobertos"
          epigraph="Acervo de evidências, cartas e dossiês sincronizados com o Arquivo-Ecdise."
          stats={stats}
          actions={
            <>
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="btn-accent inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold"
              >
                <FilePlus2 className="h-4 w-4" strokeWidth={1.75} />
                Novo Documento
              </button>
              <button
                type="button"
                onClick={() => {
                  setImportOpen(true);
                  setImportPreview(null);
                  setImportError(null);
                }}
                className="btn-ghost-glass inline-flex h-10 items-center gap-2 rounded-xl px-3.5 text-xs font-medium text-cyan-200"
              >
                <FileDown className="h-4 w-4 text-cyan-400" strokeWidth={1.75} />
                Importar do Arquivo-Ecdise
              </button>
            </>
          }
        />
      ) : null}

      {activeDocView === "quill" ? (
        standaloneView === "quill" ? (
          <QuillManuscriptStudio documents={documents} isStoryteller={isStoryteller} />
        ) : (
          <VvdStageFrame
            title="Estúdio Editorial Quill"
            subtitle="Escrita focada com gatilhos de trilha sonora, SFX e artefatos 3D."
            icon={<Feather className="h-4 w-4" />}
          >
            <QuillManuscriptStudio documents={documents} isStoryteller={isStoryteller} />
          </VvdStageFrame>
        )
      ) : (
        <>
      {/* Filters */}
      <div className="surface-glass flex flex-col gap-3 rounded-[var(--radius-card)] p-3.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por título, transcrição ou tag..."
            className="input-dark h-10 w-full rounded-xl pr-3 pl-9 text-sm"
          />
        </div>

        {allTags.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedTag("all")}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition",
                selectedTag === "all"
                  ? "border-[var(--accent)] bg-[var(--accent-soft)] text-white"
                  : "border-white/[0.08] bg-black/40 text-[var(--text-muted)] hover:text-white"
              )}
            >
              Todas
            </button>
            {allTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-medium transition",
                  selectedTag === tag
                    ? "border-cyan-500/60 bg-cyan-500/20 text-cyan-200"
                    : "border-white/[0.08] bg-black/40 text-[var(--text-muted)] hover:text-white"
                )}
              >
                #{tag}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {/* Documents Gallery */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="surface-glass h-64 animate-pulse rounded-[var(--radius-card)]" />
          ))}
        </div>
      ) : filteredDocs.length === 0 ? (
        <div className="surface-glass rounded-[var(--radius-card)] p-10 text-center">
          <FolderArchive className="mx-auto mb-3 h-10 w-10 text-[var(--text-muted)]" strokeWidth={1.5} />
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Nenhum documento descoberto ainda
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-[var(--text-secondary)]">
            Jogadores e Mestre podem enviar fotos de pistas, bilhetes e dossiês ou importar direto do Arquivo-Ecdise.
          </p>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="btn-accent mt-5 inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold"
          >
            <FilePlus2 className="h-4 w-4" />
            Adicionar documento
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDocs.map((doc) => {
            const canManage = isStoryteller || doc.submittedBy === user?.uid;
            return (
              <article
                key={doc.id}
                className={cn(
                  "cv-card surface-glass-interactive group flex flex-col justify-between overflow-hidden rounded-[var(--radius-card)]",
                  campaign.system === "ordem_paranormal" && "ordem-dossier-surface",
                  !doc.isVisible && "border-dashed border-amber-500/45 opacity-80"
                )}
              >
                <div>
                  <button
                    type="button"
                    onClick={() => setDetailDoc(doc)}
                    className="relative block aspect-video w-full overflow-hidden border-b border-white/[0.08] text-left"
                    style={{
                      backgroundImage:
                        "radial-gradient(ellipse 85% 80% at 80% 15%, var(--accent-soft), transparent 70%), linear-gradient(135deg, var(--bg-surface-elevated), var(--bg-base))",
                    }}
                  >
                    {doc.imageUrl ? (
                      <img
                        src={doc.imageUrl}
                        alt={doc.title}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                      />
                    ) : campaign.system === "beyonders" ? <CoverArt seed={doc.id} className="h-full w-full" /> : (
                      <div className="flex h-full w-full items-center justify-center opacity-35">
                        <FileText className="h-11 w-11 text-[var(--accent-muted)]" strokeWidth={1.4} />
                      </div>
                    )}

                    <div
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          "linear-gradient(to top, rgba(9,9,11,0.92) 0%, rgba(9,9,11,0.28) 60%, rgba(9,9,11,0.16) 100%)",
                      }}
                    />

                    <div className="absolute top-2.5 right-2.5">
                      <span
                        className={cn(
                          "rounded-lg border px-2 py-0.5 text-[10px] font-semibold backdrop-blur-md",
                          doc.source === "ecdise"
                            ? "border-cyan-500/40 bg-cyan-950/70 text-cyan-200"
                            : "border-white/15 bg-black/55 text-zinc-200"
                        )}
                      >
                        {doc.source === "ecdise" ? "Ecdise" : "Mesa"}
                      </span>
                    </div>

                    <div className="absolute right-3.5 bottom-2.5 left-3.5">
                      <h2 className="font-display truncate text-base font-semibold text-white">
                        {doc.title}
                      </h2>
                    </div>
                  </button>

                  <div className="space-y-2.5 p-4">
                    {doc.description ? (
                      <p className="line-clamp-3 whitespace-pre-line text-xs leading-relaxed text-[var(--text-secondary)]">
                        {doc.description}
                      </p>
                    ) : (
                      <p className="text-xs text-[var(--text-muted)]">
                        Documento visual sem transcrição anexada.
                      </p>
                    )}

                    {(doc.tags ?? []).length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {doc.tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1 rounded-md border border-white/[0.08] bg-black/40 px-2 py-0.5 text-[10px] text-[var(--text-muted)]"
                          >
                            <Tag className="h-2.5 w-2.5" />
                            {tag}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-white/[0.08] px-4 py-2.5 text-[11px] text-[var(--text-muted)]">
                  <span className="truncate">Por {doc.submittedByName}</span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleCopyForEcdise(doc)}
                      title="Copiar JSON para colar no Arquivo-Ecdise"
                      className="btn-ghost-glass inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-medium text-cyan-200"
                    >
                      {copiedDocId === doc.id ? (
                        <Check className="h-3 w-3 text-emerald-400" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      Ecdise
                    </button>

                    {isStoryteller ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            if (!user) return;
                            void publishSpotlight(campaign.id, {
                              kind: "document",
                              title: doc.title,
                              subtitle: `Por ${doc.submittedByName}`,
                              imageUrl: doc.imageUrl,
                              body: doc.description,
                              triggeredBy: user.uid,
                            });
                            pushToast({ title: "Documento exibido para a mesa!", variant: "success" });
                          }}
                          title="Mostrar para toda a mesa"
                          className="btn-ghost-glass rounded-lg p-1.5 text-amber-300"
                        >
                          <Radio className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleVisibility(doc)}
                        title={doc.isVisible ? "Ocultar dos jogadores" : "Revelar aos jogadores"}
                        className="btn-ghost-glass rounded-lg p-1.5"
                      >
                        {doc.isVisible ? (
                          <Eye className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5 text-amber-400" />
                        )}
                      </button>
                      </>
                    ) : null}

                    {canManage ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteDoc(doc)}
                        title="Excluir documento"
                        className="btn-ghost-glass rounded-lg p-1.5 text-[var(--text-muted)] hover:text-rose-400"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
        </>
      )}

      {/* Create Document Modal with Fixed Footer */}
      {createOpen ? (
        <Modal
          open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Adicionar Documento / Evidência"
        subtitle="Suba uma imagem (Cloudinary ou URL) e adicione os detalhes descobertos."
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="btn-ghost-glass rounded-xl px-4 py-2 text-xs font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="create-document-form"
              disabled={creating || !docTitle.trim()}
              className="btn-accent rounded-xl px-5 py-2 text-xs font-semibold disabled:opacity-50"
            >
              {creating ? "Salvando..." : "Salvar Documento"}
            </button>
          </div>
        }
      >
        <form id="create-document-form" onSubmit={handleCreateDoc} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Título do Documento
            </label>
            <input
              type="text"
              required
              maxLength={160}
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              placeholder="Ex.: Relatório da Autópsia / Bilhete do Cais"
              className="input-dark w-full rounded-xl px-3 py-2 text-sm"
            />
          </div>

          <ImageUpload
            label="Imagem da Evidência (opcional)"
            value={docImageUrl}
            onChange={setDocImageUrl}
            showPreview
            aspect="free"
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Detalhes / Transcrição
            </label>
            <textarea
              rows={4}
              maxLength={10000}
              value={docDesc}
              onChange={(e) => setDocDesc(e.target.value)}
              placeholder="Descreva o que foi descoberto, anotações dos jogadores ou texto do documento..."
              className="input-dark w-full rounded-xl p-3 text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-[var(--text-secondary)]">
              Tags (separadas por vírgula)
            </label>
            <input
              type="text"
              value={docTagsRaw}
              onChange={(e) => setDocTagsRaw(e.target.value)}
              placeholder="Ex.: pista, documento, galpão"
              className="input-dark w-full rounded-xl px-3 py-2 text-xs"
            />
          </div>

          {isStoryteller ? (
            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={docVisible}
                onChange={(e) => setDocVisible(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              Visível imediatamente para todos os jogadores
            </label>
          ) : null}
        </form>
        </Modal>
      ) : null}

      {/* Import from Arquivo-Ecdise Modal with Fixed Footer */}
      {importOpen ? (
        <Modal
          open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Importar do Arquivo-Ecdise"
        subtitle="Cole o JSON de uma pista ou do backup de caso. Segredos ocultos/UV são removidos automaticamente."
        maxWidthClass="max-w-xl"
        footer={
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={handlePreviewImport}
              disabled={!importJson.trim()}
              className="btn-ghost-glass rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50"
            >
              Validar & Pré-visualizar
            </button>
            <button
              type="button"
              disabled={!importPreview || importing}
              onClick={handleConfirmImport}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-700 px-4 py-2 text-xs font-semibold text-white transition hover:bg-cyan-600 disabled:opacity-50"
            >
              <Upload className="h-3.5 w-3.5" />
              {importing ? "Importando..." : "Importar para a Campanha"}
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <textarea
            rows={6}
            value={importJson}
            onChange={(e) => setImportJson(e.target.value)}
            placeholder='{"title": "Bilhete", "image_url": "https://...", "description_public": "...", "tags": ["pista"]}'
            className="font-mono-num input-dark w-full rounded-xl p-3 text-xs"
          />

          {isStoryteller ? (
            <label className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
              <input
                type="checkbox"
                checked={includeHidden}
                onChange={(e) => setIncludeHidden(e.target.checked)}
                className="h-4 w-4 accent-cyan-500"
              />
              (Mestre) Incluir cartas marcadas como ocultas/trancadas (ainda sem texto secreto/UV)
            </label>
          ) : null}

          {importError ? (
            <div className="rounded-xl border border-rose-500/50 bg-rose-950/60 px-3 py-2 text-xs text-rose-200">
              {importError}
            </div>
          ) : null}

          {importPreview ? (
            <div className="space-y-2 rounded-xl border border-cyan-500/35 bg-cyan-950/30 p-3">
              <p className="text-xs font-semibold text-cyan-200">
                Prévia segura ({importPreview.length} documento(s) pronto(s) para importar):
              </p>
              <ul className="max-h-40 space-y-1 overflow-y-auto text-xs text-[var(--text-secondary)]">
                {importPreview.map((item, idx) => (
                  <li key={idx} className="truncate">
                    • <strong>{item.title}</strong>{" "}
                    {item.imageUrl ? "(com imagem)" : "(sem imagem)"}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>
        </Modal>
      ) : null}

      {selected && !loading && !detailDoc && <p role="status">Documento indisponível.</p>}
      {/* Detail Lightbox Modal */}
      {detailDoc ? (
        <Modal
          open={Boolean(detailDoc)}
        onClose={() => setDetailDoc(null)}
        title={detailDoc?.title ?? ""}
        subtitle={
          detailDoc
            ? `Enviado por ${detailDoc.submittedByName} · Origem: ${
                detailDoc.source === "ecdise" ? "Arquivo-Ecdise" : "Chronicle Hub"
              }`
            : undefined
        }
        maxWidthClass="max-w-2xl"
        footer={
          detailDoc && isStoryteller ? (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  if (!user) return;
                  void publishSpotlight(campaign.id, {
                    kind: "document",
                    title: detailDoc.title,
                    subtitle: `Por ${detailDoc.submittedByName}`,
                    imageUrl: detailDoc.imageUrl,
                    body: detailDoc.description,
                    triggeredBy: user.uid,
                  });
                  pushToast({ title: "Documento exibido para a mesa!", variant: "success" });
                }}
                className="btn-accent inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
              >
                <Radio className="h-3.5 w-3.5" />
                Mostrar para toda a mesa
              </button>
            </div>
          ) : undefined
        }
      >
        {detailDoc ? (
          <div className="space-y-4">
            {detailDoc.imageUrl ? (
              <img
                src={detailDoc.imageUrl}
                alt={detailDoc.title}
                className="max-h-[60vh] w-full rounded-xl border border-white/[0.08] bg-black/50 object-contain"
              />
            ) : campaign.system === "beyonders" ? <CoverArt seed={detailDoc.id} /> : null}
            {detailDoc.description ? (
              <p className="whitespace-pre-line text-sm leading-relaxed text-[var(--text-primary)]">
                {detailDoc.description}
              </p>
            ) : (
              <p className="text-xs text-[var(--text-muted)]">Sem descrição textual.</p>
            )}
          </div>
        ) : null}
        </Modal>
      ) : null}
    </div>
  );
}
