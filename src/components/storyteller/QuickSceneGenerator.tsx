"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Dices, Plus, Projector, Sparkles, Trash2 } from "lucide-react";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { publishSpotlight } from "@/lib/firebase/live";
import {
  SCENE_BIOMES,
  generatePlayableScene,
  type GeneratedScene,
  type SceneBiome,
} from "@/lib/systems/sceneGenerator";
import type { CampaignSystem } from "@/lib/systems/types";
import { useToast } from "@/components/ui/ToastProvider";

interface QuickSceneGeneratorProps {
  campaignId: string;
  system: CampaignSystem;
  userId: string;
  prepare?: (scene: GeneratedScene) => void;
}

type CustomEventEntry = Omit<GeneratedScene, "id" | "weather">;

export function QuickSceneGenerator({
  campaignId,
  system,
  userId,
  prepare,
}: QuickSceneGeneratorProps) {
  const { pushToast } = useToast();
  const storageKey = `chronicle:custom-scenes:${campaignId}`;
  const [biome, setBiome] = useState<SceneBiome>("forest");
  const [scene, setScene] = useState<GeneratedScene | null>(null);
  const [customEvents, setCustomEvents] = useState<CustomEventEntry[]>([]);
  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customTitle, setCustomTitle] = useState("");
  const [customSituation, setCustomSituation] = useState("");
  const [customTest, setCustomTest] = useState("");
  const [customEffect, setCustomEffect] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) setCustomEvents(JSON.parse(raw) as CustomEventEntry[]);
    } catch {
      // ignore localStorage errors
    }
  }, [storageKey]);

  const persistCustom = (next: CustomEventEntry[]) => {
    setCustomEvents(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleGenerate = () => {
    setScene(
      generatePlayableScene(system, {
        biome,
        customEvents,
      })
    );
  };

  const handleAddCustom = (e: FormEvent) => {
    e.preventDefault();
    if (!customTitle.trim() || !customSituation.trim()) return;
    persistCustom([
      ...customEvents,
      {
        title: customTitle.trim(),
        situation: customSituation.trim(),
        suggestedTestLabel: customTest.trim() || "Teste sugerido pelo Mestre",
        effect: customEffect.trim() || "Consequência narrativa.",
      },
    ]);
    setCustomTitle("");
    setCustomSituation("");
    setCustomTest("");
    setCustomEffect("");
    setShowCustomForm(false);
    pushToast({ title: "Evento personalizado salvo no sorteio", variant: "success" });
  };

  const handleRollSuggested = () => {
    if (!scene) return;
    requestDiceRoll({
      label: `${scene.title}: ${scene.suggestedTestLabel}`,
      ...(scene.assimInstinct ? { assimInstinct: scene.assimInstinct } : {}),
      ...(scene.assimAptitude ? { assimAptitude: scene.assimAptitude } : {}),
      ...(scene.v5Pool ? { v5Pool: scene.v5Pool } : {}),
    });
  };

  const handleProject = async () => {
    if (!scene) return;
    try {
      await publishSpotlight(campaignId, {
        kind: "custom",
        title: scene.title,
        subtitle: `Clima: ${scene.weather}`,
        body: `${scene.situation}\n\nTeste sugerido: ${scene.suggestedTestLabel}`,
        triggeredBy: userId,
      });
      pushToast({ title: "Cena projetada no Spotlight", variant: "success" });
    } catch {
      pushToast({ title: "Erro ao projetar cena", variant: "error" });
    }
  };

  return (
    <div className="surface-glass space-y-3 rounded-xl p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Sparkles className="h-4 w-4 text-amber-300" />
          <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">
            Gerador Rápido de Cena
          </h3>
        </div>
        <div className="flex items-center gap-1.5">
          {system === "assimilacao" ? (
            <select
              value={biome}
              onChange={(e) => setBiome(e.target.value as SceneBiome)}
              aria-label="Bioma da cena"
              className="input-dark rounded-lg px-2 py-1 text-xs"
            >
              {SCENE_BIOMES.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>
          ) : null}
          <button
            type="button"
            onClick={handleGenerate}
            className="btn-accent rounded-lg px-3 py-1.5 text-xs font-semibold"
          >
            Sortear Cena
          </button>
          <button
            type="button"
            onClick={() => setShowCustomForm((v) => !v)}
            className="btn-ghost-glass inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs"
            title="Adicionar evento homebrew ao sorteio"
          >
            <Plus className="h-3.5 w-3.5" />
            Custom ({customEvents.length})
          </button>
        </div>
      </div>

      {showCustomForm ? (
        <form
          onSubmit={handleAddCustom}
          className="space-y-2 rounded-xl border border-[var(--border)] bg-black/30 p-3 text-xs"
        >
          <input
            type="text"
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            placeholder="Título do evento..."
            required
            className="input-dark w-full rounded-lg px-2.5 py-1.5"
          />
          <textarea
            value={customSituation}
            onChange={(e) => setCustomSituation(e.target.value)}
            rows={2}
            placeholder="Situação / descrição..."
            required
            className="input-dark w-full rounded-lg px-2.5 py-1.5"
          />
          <div className="grid gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={customTest}
              onChange={(e) => setCustomTest(e.target.value)}
              placeholder="Teste sugerido (ex: Percepção + Geografia)"
              className="input-dark rounded-lg px-2.5 py-1.5"
            />
            <input
              type="text"
              value={customEffect}
              onChange={(e) => setCustomEffect(e.target.value)}
              placeholder="Efeito (ex: +1 Pressão)"
              className="input-dark rounded-lg px-2.5 py-1.5"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCustomForm(false)}
              className="btn-ghost-glass rounded-lg px-3 py-1"
            >
              Cancelar
            </button>
            <button type="submit" className="btn-accent rounded-lg px-3 py-1 font-semibold">
              Salvar no Sorteio
            </button>
          </div>
          {customEvents.length > 0 ? (
            <div className="space-y-1 border-t border-[var(--border)] pt-2">
              {customEvents.map((ev, idx) => (
                <div key={`${ev.title}-${idx}`} className="flex items-center justify-between gap-2">
                  <span className="truncate text-[var(--text-secondary)]">{ev.title}</span>
                  <button
                    type="button"
                    onClick={() => persistCustom(customEvents.filter((_, i) => i !== idx))}
                    className="text-rose-300 hover:text-rose-200"
                    title="Remover evento"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          ) : null}
        </form>
      ) : null}

      {scene ? (
        <div className="space-y-2 rounded-xl border border-[var(--border)] bg-black/25 p-3 text-xs">
          <div className="flex items-center justify-between gap-2">
            <strong className="font-display text-sm text-[var(--text-primary)]">
              {scene.title}
            </strong>
            <span className="rounded-full border border-[var(--border)] px-2 py-0.5 text-[10px] capitalize text-amber-200">
              Clima: {scene.weather}
            </span>
          </div>
          <p className="text-[var(--text-secondary)]">{scene.situation}</p>
          <p className="text-[11px] text-amber-200/90">
            <strong>Teste:</strong> {scene.suggestedTestLabel} · <strong>Efeito:</strong>{" "}
            {scene.effect}
          </p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            <button
              type="button"
              onClick={handleRollSuggested}
              className="btn-accent inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold"
            >
              <Dices className="h-3.5 w-3.5" />
              Rolar Teste
            </button>
            <button
              type="button"
              onClick={() => void handleProject()}
              className="btn-ghost-glass inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-medium"
            >
              <Projector className="h-3.5 w-3.5 text-amber-300" />
              Projetar no Spotlight
            </button>
            {prepare && <button className="btn-ghost-glass min-h-11 px-3" type="button"
              onClick={()=>prepare(scene)}>Preparar em privado</button>}
          </div>
        </div>
      ) : null}
    </div>
  );
}
