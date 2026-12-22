"use client";

import { useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import { getDefaultJournalCover } from "@/lib/diary/inkStrokeSimplify";
import type { CampaignSystem } from "@/lib/systems/types";
import type {
  JournalCoverClasp,
  JournalCoverConfig,
  JournalCoverMaterial,
} from "@/lib/v5/types";

interface JournalCoverModalProps {
  open: boolean;
  onClose: () => void;
  campaignName: string;
  system?: CampaignSystem;
  initialCover?: JournalCoverConfig | null;
  onSave: (cover: JournalCoverConfig) => Promise<void>;
}

const MATERIALS: Array<{ id: JournalCoverMaterial; label: string }> = [
  { id: "leather", label: "Couro Envelhecido" },
  { id: "linen", label: "Linho Editorial" },
  { id: "manila", label: "Pasta Manila" },
  { id: "parchment", label: "Pergaminho Rústico" },
  { id: "zine", label: "Zine Lambe-Lambe" },
];

const CLASPS: Array<{ id: JournalCoverClasp; label: string }> = [
  { id: "brass", label: "Fecho Latão" },
  { id: "wax", label: "Selo de Cera" },
  { id: "tape", label: "Fita / Lacre" },
  { id: "none", label: "Sem Fecho" },
];

export function JournalCoverModal({
  open,
  onClose,
  campaignName,
  system,
  initialCover,
  onSave,
}: JournalCoverModalProps) {
  const defaults = getDefaultJournalCover(campaignName, system);
  const base = initialCover ?? defaults;

  const [material, setMaterial] = useState<JournalCoverMaterial>(base.material);
  const [clasp, setClasp] = useState<JournalCoverClasp>(base.clasp);
  const [color, setColor] = useState(base.color);
  const [trimColor, setTrimColor] = useState(base.trimColor);
  const [title, setTitle] = useState(base.title);
  const [subtitle, setSubtitle] = useState(base.subtitle);
  const [saving, setSaving] = useState(false);

  const handleReset = () => {
    const d = getDefaultJournalCover(campaignName, system);
    setMaterial(d.material);
    setClasp(d.clasp);
    setColor(d.color);
    setTrimColor(d.trimColor);
    setTitle(d.title);
    setSubtitle(d.subtitle);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        material,
        clasp,
        color,
        trimColor,
        title: title.trim() || campaignName,
        subtitle: subtitle.trim(),
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Personalizar Capa do Grimório">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block space-y-1 text-xs">
            <span className="font-semibold text-[var(--text-secondary)]">Material</span>
            <select
              value={material}
              onChange={(e) => setMaterial(e.target.value as JournalCoverMaterial)}
              className="w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              {MATERIALS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1 text-xs">
            <span className="font-semibold text-[var(--text-secondary)]">Fecho / Lacre</span>
            <select
              value={clasp}
              onChange={(e) => setClasp(e.target.value as JournalCoverClasp)}
              className="w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
            >
              {CLASPS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block space-y-1 text-xs">
          <span className="font-semibold text-[var(--text-secondary)]">Título na Capa</span>
          <input
            type="text"
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
          />
        </label>

        <label className="block space-y-1 text-xs">
          <span className="font-semibold text-[var(--text-secondary)]">Subtítulo / Epígrafe</span>
          <input
            type="text"
            maxLength={180}
            value={subtitle}
            onChange={(e) => setSubtitle(e.target.value)}
            className="w-full rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)]"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="flex items-center justify-between rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-xs">
            <span className="font-semibold text-[var(--text-secondary)]">Cor da Capa</span>
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="h-7 w-10 cursor-pointer rounded border-0 bg-transparent"
            />
          </label>
          <label className="flex items-center justify-between rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)] px-3 py-2 text-xs">
            <span className="font-semibold text-[var(--text-secondary)]">Friso / Foil</span>
            <input
              type="color"
              value={trimColor}
              onChange={(e) => setTrimColor(e.target.value)}
              className="h-7 w-10 cursor-pointer rounded border-0 bg-transparent"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <button
            type="button"
            onClick={handleReset}
            className="btn-ghost-glass min-h-10 rounded-[var(--radius-control)] px-3 text-xs font-medium"
          >
            Restaurar Padrão do Sistema
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-ghost-glass min-h-10 rounded-[var(--radius-control)] px-3 text-xs font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-accent min-h-10 rounded-[var(--radius-control)] px-4 text-xs font-semibold"
            >
              {saving ? "Salvando..." : "Salvar Capa"}
            </button>
          </div>
        </div>
      </form>
    </Modal>
  );
}
