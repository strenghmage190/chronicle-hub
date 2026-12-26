"use client";

import { ArrowUp, X } from "lucide-react";
import { useState } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { Modal } from "@/components/ui/Modal";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { updateCampaignSettings } from "@/lib/firebase/campaigns";
import { saveWikiHighlights } from "@/lib/firebase/wiki";
import { mentionSearch, type WikiMentionTarget } from "@/lib/wiki/mentions";
import { names } from "./worldData";

export function WikiHomeEditor({ mode, entries, featured, close }: {
  mode: "banner" | "featured";
  entries: WikiMentionTarget[];
  featured: WikiMentionTarget[];
  close: () => void;
}) {
  const { campaign } = useCampaign();
  const [banner, setBanner] = useState(campaign.wikiBannerUrl ?? null);
  const [picks, setPicks] = useState(featured);
  const [search, setSearch] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const busy = saving || uploading;
  const preview = banner || campaign.wallpaperUrl;
  const choices = mentionSearch(entries, search.trim()).filter(entry => !picks.some(p => p.href === entry.href));

  async function save() {
    setSaving(true);
    setError("");
    try {
      if (mode === "banner") await updateCampaignSettings(campaign.id, { wikiBannerUrl: banner });
      else await saveWikiHighlights(campaign.id, featured, picks);
      close();
    } catch (err) {
      setError(formatFirebaseError(err));
      setSaving(false);
    }
  }

  return (
    <Modal open onClose={() => { if (!busy) close(); }}
      title={mode === "banner" ? "Banner da Wiki" : "Destaques da Wiki"}
      subtitle={mode === "banner" ? "Visível para toda a campanha." : "Escolha até seis verbetes. Cada pessoa verá apenas os que pode consultar."}
      footer={<>
        <button type="button" className="world-shortcut" disabled={busy} onClick={close}>Cancelar</button>
        <button type="button" className="btn-accent min-h-11 px-4" disabled={busy} onClick={save}>
          {uploading ? "Enviando…" : saving ? "Salvando…" : "Salvar"}
        </button>
      </>}
    >
      <fieldset disabled={busy} className="min-w-0 space-y-3">
        {mode === "banner" ? (
          <>
            <div className="wiki-banner">
              {preview && <img src={preview} alt="Prévia do banner" className="size-full object-cover" />}
            </div>
            <ImageUpload value={banner} onChange={setBanner} label="Imagem do banner" aspect="free" onUploadingChange={setUploading} />
            <button type="button" className="world-shortcut" disabled={!banner} onClick={() => setBanner(null)}>
              Restaurar padrão da campanha
            </button>
          </>
        ) : (
          <>
            {picks.length === 0 && <p className="text-sm">Sem seleção, a Wiki alterna os primeiros verbetes de cada categoria.</p>}
            <ol>
              {picks.map((entry, i) => (
                <li key={entry.href} className="flex items-center gap-2 border-b border-[var(--border)]">
                  <span className="font-mono-num">{i + 1}</span>
                  <span className="min-w-0 flex-1 truncate">{entry.name} · {names[entry.type]}</span>
                  <button type="button" className="grid size-11 place-items-center disabled:opacity-30"
                    aria-label={`Subir ${entry.name}`} disabled={!i} onClick={() => {
                      const next = [...picks];
                      [next[i - 1], next[i]] = [entry, next[i - 1]];
                      setPicks(next);
                    }}><ArrowUp size={16} /></button>
                  <button type="button" className="grid size-11 place-items-center" aria-label={`Remover ${entry.name}`}
                    onClick={() => setPicks(picks.filter(p => p.href !== entry.href))}><X size={16} /></button>
                </li>
              ))}
            </ol>
            {picks.length > 0 && <button type="button" className="world-shortcut" onClick={() => setPicks([])}>Usar destaques automáticos</button>}
            {picks.length < 6 && (
              <>
                <input type="search" value={search} onChange={e => setSearch(e.target.value)}
                  aria-label="Buscar destaques" placeholder="Buscar por nome ou apelido…" />
                <div className="chronicle-scroll max-h-60 overflow-y-auto">
                  {choices.length === 0 && <p role="status">Nenhum outro verbete encontrado.</p>}
                  {choices.map(entry => (
                    <button type="button" key={entry.href} className="world-choice min-h-11 w-full" onClick={() => setPicks([...picks, entry])}>
                      {entry.image && <img className="size-8 rounded object-cover" alt="" src={entry.image} loading="lazy" />}
                      <span className="min-w-0 flex-1 truncate">{entry.name}</span>
                      <small>{names[entry.type]}{!entry.published && " · Restrito"}</small>
                    </button>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </fieldset>
      {error && <p role="alert" className="mt-3 text-sm">{error}</p>}
    </Modal>
  );
}
