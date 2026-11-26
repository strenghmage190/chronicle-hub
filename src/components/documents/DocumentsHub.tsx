"use client";

import {
  Check,
  Copy,
  Eye,
  EyeOff,
  FileDown,
  FilePlus2,
  FolderArchive,
  Search,
  Tag,
  Trash2,
  Upload,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useCampaign } from "@/app/c/[campaignId]/layout";
import { useAuth } from "@/components/providers/AuthProvider";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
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
import { cn } from "@/lib/utils";
import type { DiscoveredDocument } from "@/lib/v5/types";

export function DocumentsHub() {
  const { campaign, member } = useCampaign();
  const { user } = useAuth();
  const { pushToast } = useToast();

  const isStoryteller = member.role === "storyteller";

  const [documents, setDocuments] = useState<DiscoveredDocument[]>([]);
  const [loading, setLoading] = useState(true);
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
  const [detailDoc, setDetailDoc] = useState<DiscoveredDocument | null>(null);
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

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-zinc-100 sm:text-3xl">
            Documentos & Evidências Descobertas
          </h1>
          <p className="mt-0.5 text-sm text-zinc-400">
            Envie imagens e detalhes de pistas ou sincronize documentos com o Arquivo-Ecdise.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setImportOpen(true);
              setImportPreview(null);
              setImportError(null);
            }}
            className="inline-flex items-center gap-2 rounded-xl border border-cyan-700/60 bg-cyan-950/50 px-3.5 py-2.5 text-xs font-semibold text-cyan-100 hover:bg-cyan-900/60"
          >
            <FileDown className="h-4 w-4" />
            Importar do Arquivo-Ecdise
          </button>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-[#8a0303] px-4 py-2.5 text-sm font-semibold text-white shadow-lg hover:bg-red-800"
          >
            <FilePlus2 className="h-4 w-4" />
            Novo Documento
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#2a2a2e] bg-[#161618]/90 p-3.5 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por título, detalhes ou tag..."
            className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] py-2 pr-3 pl-9 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-zinc-500 focus:outline-none"
          />
        </div>

        {allTags.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSelectedTag("all")}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium",
                selectedTag === "all"
                  ? "bg-zinc-200 text-zinc-950"
                  : "border border-[#2a2a2e] bg-[#0d0d0d] text-zinc-400"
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
                  "rounded-full px-3 py-1 text-xs font-medium",
                  selectedTag === tag
                    ? "bg-cyan-500/20 text-cyan-200 border border-cyan-500/60"
                    : "border border-[#2a2a2e] bg-[#0d0d0d] text-zinc-400"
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
            <div
              key={i}
              className="h-64 animate-pulse rounded-2xl border border-[#2a2a2e] bg-[#161618]"
            />
          ))}
        </div>
      ) : filteredDocs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#2a2a2e] bg-[#161618]/50 p-10 text-center">
          <FolderArchive className="mx-auto mb-3 h-10 w-10 text-zinc-600" />
          <p className="font-display text-lg text-zinc-200">
            Nenhum documento descoberto ainda
          </p>
          <p className="mx-auto mt-1 max-w-md text-sm text-zinc-400">
            Jogadores e Mestre podem enviar fotos de pistas, bilhetes e dossiês ou importar
            direto do <strong className="text-cyan-300">Arquivo-Ecdise</strong>.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDocs.map((doc) => {
            const canManage = isStoryteller || doc.submittedBy === user?.uid;
            return (
              <article
                key={doc.id}
                className={cn(
                  "flex flex-col justify-between overflow-hidden rounded-2xl border bg-[#161618] transition",
                  doc.isVisible
                    ? "border-[#2a2a2e] hover:border-zinc-500"
                    : "border-dashed border-amber-700/60 opacity-80"
                )}
              >
                <div>
                  {doc.imageUrl ? (
                    <button
                      type="button"
                      onClick={() => setDetailDoc(doc)}
                      className="block w-full overflow-hidden bg-[#0d0d0d]"
                    >
                      <img
                        src={doc.imageUrl}
                        alt={doc.title}
                        className="h-48 w-full object-cover transition hover:scale-[1.02]"
                      />
                    </button>
                  ) : null}

                  <div className="space-y-2.5 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setDetailDoc(doc)}
                        className="text-left"
                      >
                        <h2 className="font-display text-base font-semibold text-zinc-100 hover:text-white">
                          {doc.title}
                        </h2>
                      </button>

                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold",
                          doc.source === "ecdise"
                            ? "border border-cyan-700/50 bg-cyan-950/60 text-cyan-200"
                            : "border border-[#2a2a2e] bg-zinc-900 text-zinc-300"
                        )}
                      >
                        {doc.source === "ecdise" ? "Ecdise" : "Mesa"}
                      </span>
                    </div>

                    {doc.description ? (
                      <p className="line-clamp-3 whitespace-pre-line text-xs leading-relaxed text-zinc-400">
                        {doc.description}
                      </p>
                    ) : null}

                    {(doc.tags ?? []).length > 0 ? (
                      <div className="flex flex-wrap gap-1">
                        {doc.tags.map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1 rounded bg-zinc-900 px-2 py-0.5 text-[10px] text-zinc-400"
                          >
                            <Tag className="h-2.5 w-2.5" />
                            {tag}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-[#2a2a2e] px-4 py-2.5 text-[11px] text-zinc-500">
                  <span className="truncate">Por {doc.submittedByName}</span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleCopyForEcdise(doc)}
                      title="Copiar JSON para colar no Arquivo-Ecdise"
                      className="inline-flex items-center gap-1 rounded-lg border border-[#2a2a2e] bg-zinc-900 px-2 py-1 text-[10px] font-medium text-cyan-200 hover:border-cyan-700"
                    >
                      {copiedDocId === doc.id ? (
                        <Check className="h-3 w-3 text-emerald-400" />
                      ) : (
                        <Copy className="h-3 w-3" />
                      )}
                      Ecdise
                    </button>

                    {isStoryteller ? (
                      <button
                        type="button"
                        onClick={() => handleToggleVisibility(doc)}
                        title={doc.isVisible ? "Ocultar dos jogadores" : "Revelar aos jogadores"}
                        className="rounded-lg border border-[#2a2a2e] bg-zinc-900 p-1.5 text-zinc-300 hover:text-white"
                      >
                        {doc.isVisible ? (
                          <Eye className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5 text-amber-400" />
                        )}
                      </button>
                    ) : null}

                    {canManage ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteDoc(doc)}
                        title="Excluir documento"
                        className="rounded-lg border border-[#2a2a2e] bg-zinc-900 p-1.5 text-zinc-400 hover:text-red-400"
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

      {/* Create Document Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Adicionar Documento / Evidência"
        subtitle="Suba uma imagem (Cloudinary ou URL) e adicione os detalhes descobertos."
      >
        <form onSubmit={handleCreateDoc} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-300">Título do Documento</label>
            <input
              type="text"
              required
              maxLength={160}
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              placeholder="Ex.: Relatório da Autópsia / Bilhete do Cais"
              className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-sm text-zinc-100"
            />
          </div>

          <ImageUpload
            label="Imagem da Evidência (opcional)"
            value={docImageUrl}
            onChange={setDocImageUrl}
          />

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-300">Detalhes / Transcrição</label>
            <textarea
              rows={4}
              maxLength={10000}
              value={docDesc}
              onChange={(e) => setDocDesc(e.target.value)}
              placeholder="Descreva o que foi descoberto, anotações dos jogadores ou texto do documento..."
              className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-3 text-sm text-zinc-100"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-300">
              Tags (separadas por vírgula)
            </label>
            <input
              type="text"
              value={docTagsRaw}
              onChange={(e) => setDocTagsRaw(e.target.value)}
              placeholder="Ex.: pista, documento, galpão"
              className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-xs text-zinc-100"
            />
          </div>

          {isStoryteller ? (
            <label className="flex items-center gap-2 text-xs text-zinc-300">
              <input
                type="checkbox"
                checked={docVisible}
                onChange={(e) => setDocVisible(e.target.checked)}
                className="h-4 w-4 accent-[#8a0303]"
              />
              Visível imediatamente para todos os jogadores
            </label>
          ) : null}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="rounded-xl border border-[#2a2a2e] px-4 py-2 text-sm text-zinc-300"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={creating || !docTitle.trim()}
              className="rounded-xl bg-[#8a0303] px-5 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50"
            >
              {creating ? "Salvando..." : "Salvar Documento"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Import from Arquivo-Ecdise Modal */}
      <Modal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Importar do Arquivo-Ecdise"
        subtitle="Cole o JSON de uma pista ou do backup de caso. Segredos ocultos/UV são removidos automaticamente."
        maxWidthClass="max-w-xl"
      >
        <div className="space-y-4">
          <textarea
            rows={6}
            value={importJson}
            onChange={(e) => setImportJson(e.target.value)}
            placeholder='{"title": "Bilhete", "image_url": "https://...", "description_public": "...", "tags": ["pista"]}'
            className="font-mono-num w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-3 text-xs text-zinc-200"
          />

          {isStoryteller ? (
            <label className="flex items-center gap-2 text-xs text-zinc-300">
              <input
                type="checkbox"
                checked={includeHidden}
                onChange={(e) => setIncludeHidden(e.target.checked)}
                className="h-4 w-4 accent-cyan-600"
              />
              (Mestre) Incluir cartas marcadas como ocultas/trancadas (ainda sem texto secreto/UV)
            </label>
          ) : null}

          {importError ? (
            <div className="rounded-xl border border-red-700/60 bg-red-950/60 px-3 py-2 text-xs text-red-200">
              {importError}
            </div>
          ) : null}

          {importPreview ? (
            <div className="space-y-2 rounded-xl border border-cyan-800/50 bg-cyan-950/25 p-3">
              <p className="text-xs font-semibold text-cyan-200">
                Prévia segura ({importPreview.length} documento(s) pronto(s) para importar):
              </p>
              <ul className="max-h-40 space-y-1 overflow-y-auto text-xs text-zinc-300">
                {importPreview.map((item, idx) => (
                  <li key={idx} className="truncate">
                    • <strong>{item.title}</strong>{" "}
                    {item.imageUrl ? "(com imagem)" : "(sem imagem)"}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={handlePreviewImport}
              disabled={!importJson.trim()}
              className="rounded-xl border border-[#2a2a2e] px-4 py-2 text-xs font-semibold text-zinc-200 hover:border-zinc-500 disabled:opacity-50"
            >
              Validar & Pré-visualizar
            </button>
            <button
              type="button"
              disabled={!importPreview || importing}
              onClick={handleConfirmImport}
              className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-700 px-4 py-2 text-xs font-semibold text-white hover:bg-cyan-600 disabled:opacity-50"
            >
              <Upload className="h-3.5 w-3.5" />
              {importing ? "Importando..." : "Importar para a Crônica"}
            </button>
          </div>
        </div>
      </Modal>

      {/* Detail Lightbox Modal */}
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
      >
        {detailDoc ? (
          <div className="space-y-4">
            {detailDoc.imageUrl ? (
              <img
                src={detailDoc.imageUrl}
                alt={detailDoc.title}
                className="max-h-[60vh] w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] object-contain"
              />
            ) : null}
            {detailDoc.description ? (
              <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-200">
                {detailDoc.description}
              </p>
            ) : (
              <p className="text-xs text-zinc-500">Sem descrição textual.</p>
            )}
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
