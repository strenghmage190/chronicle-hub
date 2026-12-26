"use client";

import { ArrowDown, ArrowUp, Eye, EyeOff, Plus, X } from "lucide-react";
import { useState } from "react";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { saveWikiLayout } from "@/lib/firebase/wiki";
import {
  defaultArticleLayout, defaultShortcuts, maxWikiCards, type WikiTarget, defaultWikiLayout, validWikiLink, wikiDestinations, wikiSections, type WikiLayout, type WikiCard,
} from "@/lib/wiki/homeLayout";

export function WikiLayoutEditor({ campaignId, initial, close, target, preview, onPreview }: {
  target?: WikiTarget; preview: boolean; onPreview: (layout: WikiLayout | null) => void;
  campaignId: string; initial: WikiLayout; close: () => void;
}) {
  const [original] = useState(initial);
  const [layout, setLayout] = useState(initial);
  const [editing, setEditing] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { blocks, hidden = [], shortcuts = defaultShortcuts } = layout;
  const card = editing === null ? null : blocks[editing];
  const busy = uploading || saving;
  const invalid = blocks.some(b => typeof b !== "string" && (!b.title.trim() || !validWikiLink(b.link)));

  function change(patch: Partial<WikiCard>) {
    setLayout({ ...layout, blocks: blocks.map((b, i) => i === editing && typeof b !== "string" ? { ...b, ...patch } : b) });
  }
  function move(from: number, to: number) {
    const next = [...blocks];
    [next[from], next[to]] = [next[to], next[from]];
    setLayout({ ...layout, blocks: next });
  }
  async function save() {
    setSaving(true);
    try {
      await saveWikiLayout(campaignId, layout, original, target);
      close();
    } catch (err) {
      setError(formatFirebaseError(err));
      setSaving(false);
    }
  }

  if (preview) return (
    <button type="button" className="wiki-preview world-shortcut" onClick={() => onPreview(null)}>
      <Eye size={16} /> Voltar à edição
    </button>
  );

  return (
    <Modal open title="Editar layout" subtitle="Ocultar uma seção só muda a apresentação. Não inclua segredos nos cartões."
      onClose={() => { if (!busy) close(); }}
      footer={<>
        <button type="button" className="world-shortcut" disabled={busy} onClick={close}>Cancelar</button>
        <button type="button" className="world-shortcut" disabled={busy || invalid} onClick={() => onPreview(layout)}>Prévia</button>
        <button type="button" className="btn-accent min-h-11 px-4" disabled={busy || invalid} onClick={save}>
          {saving ? "Salvando…" : "Salvar layout"}
        </button>
      </>}
    >
      <fieldset className="min-w-0 space-y-3" disabled={busy}>
        {card && typeof card !== "string" ? (
          <>
            <label>Título do cartão
              <input value={card.title} maxLength={100} onChange={e => change({ title: e.target.value })} />
            </label>
            <label>Texto
              <textarea rows={3} maxLength={1000} value={card.text} onChange={e => change({ text: e.target.value })} />
            </label>
            <ImageUpload label="Imagem do cartão" aspect="free" showPreview value={card.image}
              onChange={image => change({ image })} onUploadingChange={setUploading} />
            <label>Destino
              <select value={!card.link || Object.hasOwn(wikiDestinations, card.link) ? card.link : "external"}
                onChange={e => change({ link: e.target.value === "external" ? "https://" : e.target.value })}>
                <option value="">Sem link</option>
                {Object.entries(wikiDestinations).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                <option value="external">Link externo</option>
              </select>
            </label>
            {card.link && !Object.hasOwn(wikiDestinations, card.link) && (
              <label>Endereço HTTPS
                <input type="url" maxLength={1500} value={card.link} onChange={e => change({ link: e.target.value })} />
              </label>
            )}
            <label>Largura
              <select value={card.width} onChange={e => change({ width: Number(e.target.value) })}>
                <option value={1}>Uma coluna</option><option value={2}>Duas colunas</option><option value={3}>Linha inteira</option>
              </select>
            </label>
            {!validWikiLink(card.link) && <p role="alert">Informe um endereço HTTPS válido.</p>}
            <button type="button" className="world-shortcut" onClick={() => setEditing(null)}>Voltar aos blocos</button>
          </>
        ) : (
          <>
            <label>{target ? "Informações e referências" : "Posição dos destaques"}
              <select value={layout.position} onChange={e => setLayout({ ...layout, position: e.target.value as WikiLayout["position"] })}>
                <option value="left">Esquerda</option><option value="right">Direita</option>
                <option value="top">{target ? "Na ordem dos blocos" : "Acima da grade"}</option>
                {!target && <option value="hidden">Ocultar</option>}
              </select>
            </label>
            {target && layout.position !== "top" && (
              <p className="text-sm text-[var(--text-secondary)]">
                Informações e referências ficam na lateral. Escolha “Na ordem dos blocos” para intercalar essas seções com os cartões.
              </p>
            )}
            {!target && <>
              <label>Colunas de verbetes
                <select value={layout.columns ?? 3} onChange={e => setLayout({ ...layout, columns: Number(e.target.value) })}>
                  {[1, 2, 3].map(n => <option key={n} value={n}>{n}</option>)}
                </select>
              </label>
              <details>
                <summary className="world-shortcut cursor-pointer">Atalhos do banner ({shortcuts.length})</summary>
                <div className="grid grid-cols-2 gap-1 py-2">
                  {(Object.keys(wikiDestinations) as typeof shortcuts).map(key =>
                    <button type="button" className="world-shortcut" key={key} aria-pressed={shortcuts.includes(key)}
                      onClick={() => setLayout({ ...layout, shortcuts: shortcuts.includes(key)
                        ? shortcuts.filter(k => k !== key) : [...shortcuts, key] })}>
                      {shortcuts.includes(key) ? <Eye size={15} /> : <EyeOff size={15} />}{wikiDestinations[key]}
                    </button>)}
                </div>
              </details>
            </>}
            <ol>
              {blocks.map((block, i) => {
                const label = typeof block === "string" ? wikiSections[block] : block.title || "Sem título";
                return (
                  <li key={i} className="flex items-center border-b border-[var(--border)] text-sm">
                    {typeof block === "string" ? <>
                      <span className="min-w-0 flex-1" style={{ opacity: hidden.includes(block) ? 0.6 : 1 }}>{label}</span>
                      <button type="button" className="grid size-11 place-items-center"
                        aria-label={`${hidden.includes(block) ? "Mostrar" : "Ocultar"} ${label}`}
                        onClick={() => setLayout({ ...layout, hidden: hidden.includes(block)
                          ? hidden.filter(k => k !== block) : [...hidden, block] })}>
                        {hidden.includes(block) ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </> : (
                      <>
                        <button type="button" className="min-h-11 min-w-0 flex-1 truncate text-left underline" onClick={() => setEditing(i)}>{label}</button>
                        <button type="button" className="grid size-11 place-items-center" aria-label={`Excluir ${label}`}
                          onClick={() => setLayout({ ...layout, blocks: blocks.filter((_, j) => i !== j) })}><X size={16} /></button>
                      </>
                    )}
                    <button type="button" className="grid size-11 place-items-center disabled:opacity-30" aria-label={`Subir ${label}`}
                      disabled={!i} onClick={() => move(i, i - 1)}><ArrowUp size={16} /></button>
                    <button type="button" className="grid size-11 place-items-center disabled:opacity-30" aria-label={`Descer ${label}`}
                      disabled={i === blocks.length - 1} onClick={() => move(i, i + 1)}><ArrowDown size={16} /></button>
                  </li>
                );
              })}
            </ol>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="world-shortcut" disabled={blocks.length >= 4 + maxWikiCards} onClick={() => {
                const next = [...blocks];
                const i = next.indexOf(target ? "info" : "catalog");
                next.splice(i, 0, { title: "Novo cartão", text: "", width: 1, image: null, link: "" });
                setLayout({ ...layout, blocks: next });
                setEditing(i);
              }}><Plus size={16} /> Adicionar cartão ({blocks.length - 4}/{maxWikiCards})</button>
              <button type="button" className="world-shortcut" onClick={() => setLayout(target ? defaultArticleLayout : defaultWikiLayout)}>Restaurar padrão</button>
            </div>
            {invalid && <p role="alert">Revise os títulos e os links dos cartões.</p>}
          </>
        )}
      </fieldset>
      {error && <p role="alert">{error}</p>}
    </Modal>
  );
}
