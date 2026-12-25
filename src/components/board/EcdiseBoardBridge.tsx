"use client";

import { ExternalLink, FileSearch, Link2, Maximize2, Minimize2 } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";
import { isValidEcdiseUrl, parseEcdiseImportPayload } from "@/lib/bridge/ecdise";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { updateCampaignSettings } from "@/lib/firebase/campaigns";
import { createCampaignDocument } from "@/lib/firebase/documents";
import { cn } from "@/lib/utils";

export function EcdiseBoardBridge() {
  const { campaign, member, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const { pushToast } = useToast();

  const frame = useRef<HTMLIFrameElement>(null);
  const nextImport = useRef(0);
  const hasValidUrl = isValidEcdiseUrl(campaign.ecdiseCaseUrl);

  const [urlInput, setUrlInput] = useState(campaign.ecdiseCaseUrl ?? "");
  const [saving, setSaving] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    setUrlInput(campaign.ecdiseCaseUrl ?? "");
  }, [campaign.ecdiseCaseUrl]);

  // Listen for postMessage events from the embedded Arquivo-Ecdise origin
  useEffect(() => {
    if (!hasValidUrl || !campaign.ecdiseCaseUrl || !user) return;
    let allowedOrigin = "";
    try {
      allowedOrigin = new URL(campaign.ecdiseCaseUrl).origin;
    } catch {
      return;
    }

    const onMessage = async (event: MessageEvent) => {
      if (event.origin !== allowedOrigin || event.source !== frame.current?.contentWindow || Date.now() < nextImport.current) return;
      if (
        typeof event.data !== "object" ||
        event.data === null ||
        event.data.type !== "chronicle-hub:send-document"
      ) {
        return;
      }

      try {
        nextImport.current = Date.now() + 3000;
        const payload = event.data.payload;
        const cards = Array.isArray(payload) ? payload : payload?.cards;
        if ((Array.isArray(cards) && cards.length > 20) || (typeof payload === "string" && payload.length > 200_000)) throw new Error("Envie até 20 documentos por vez.");
        const docs = parseEcdiseImportPayload(event.data.payload ?? {});
        if (docs.length > 20) throw new Error("Envie até 20 documentos por vez.");
        if (docs.length === 0) return;
        for (const item of docs) {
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
          title: `Documento "${docs[0].title}" recebido do Arquivo-Ecdise!`,
          variant: "success",
        });
      } catch (err) {
        pushToast({
          title: "Erro ao receber documento do Arquivo-Ecdise",
          description: formatFirebaseError(err),
          variant: "error",
        });
      }
    };

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [campaign.id, campaign.ecdiseCaseUrl, hasValidUrl, member.displayName, pushToast, user]);

  const handleSaveUrl = async (e: FormEvent) => {
    e.preventDefault();
    if (!isStoryteller) return;
    const trimmed = urlInput.trim();
    if (trimmed && !isValidEcdiseUrl(trimmed)) {
      pushToast({
        title: "URL inválida",
        description: "Informe um link https:// válido para o caso do Arquivo-Ecdise.",
        variant: "error",
      });
      return;
    }
    setSaving(true);
    try {
      await updateCampaignSettings(campaign.id, {
        ecdiseCaseUrl: trimmed || null,
      });
      pushToast({ title: "Link do Arquivo-Ecdise atualizado!", variant: "success" });
    } catch (err) {
      pushToast({
        title: "Erro ao salvar link",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  if (!hasValidUrl) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <div className="space-y-4 rounded-[var(--radius-card)] border border-[#2a2a2e] bg-[#161618]/90 p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-[var(--radius-control)] border border-cyan-800/50 bg-cyan-950/40">
              <FileSearch className="h-6 w-6 text-cyan-400" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-zinc-100">
                Quadro Investigativo (Arquivo-Ecdise)
              </h1>
              <p className="text-xs text-zinc-400">
                Conecte o caso do Arquivo-Ecdise diretamente aqui na campanha.
              </p>
            </div>
          </div>

          {isStoryteller ? (
            <form onSubmit={handleSaveUrl} className="space-y-3 pt-2">
              <label className="text-xs font-medium text-zinc-300">
                Cole a URL do caso no Arquivo-Ecdise (`/case/:id`)
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  type="url"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="https://seu-arquivo-ecdise.../case/abc123"
                  className="flex-1 rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3.5 py-2.5 text-sm text-zinc-100"
                />
                <button
                  type="submit"
                  disabled={saving || !urlInput.trim()}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-cyan-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-cyan-600 disabled:opacity-50"
                >
                  <Link2 className="h-4 w-4" />
                  {saving ? "Conectando..." : "Conectar Quadro"}
                </button>
              </div>
            </form>
          ) : (
            <p className="text-sm text-zinc-400">
              O Mestre ainda não vinculou um caso do Arquivo-Ecdise nesta crônica.
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-col",
        expanded
          ? "fixed inset-0 z-50 bg-[#0d0d0d]"
          : "h-[calc(100dvh-4.5rem)] md:h-dvh"
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2a2a2e] bg-[#121214] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <FileSearch className="h-4 w-4 text-cyan-400" />
          <span className="font-display text-sm font-semibold text-zinc-100">
            Arquivo-Ecdise · Quadro Conectado
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#2a2a2e] bg-zinc-900 px-2.5 py-1.5 text-xs text-zinc-200 hover:border-zinc-500"
          >
            {expanded ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" /> Sair da Tela Cheia
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" /> Tela Cheia
              </>
            )}
          </button>

          <a
            href={campaign.ecdiseCaseUrl ?? "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-700/60 bg-cyan-950/50 px-2.5 py-1.5 text-xs font-medium text-cyan-100 hover:bg-cyan-900/60"
          >
            <ExternalLink className="h-3.5 w-3.5" /> Abrir em nova aba
          </a>
        </div>
      </div>

      <iframe
        ref={frame}
        src={campaign.ecdiseCaseUrl ?? undefined}
        title="Quadro Investigativo Arquivo-Ecdise"
        className="w-full flex-1 border-0 bg-[#0d0d0d]"
      />
    </div>
  );
}
