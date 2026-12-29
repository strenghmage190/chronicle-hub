"use client";

import { useForgeRecovery } from "./ForgeRecovery";
import { useRef, useState } from "react";
import {
  WizardShell,
  type WizardMode,
} from "@/components/character/wizard/WizardShell";
import { InfectedForge } from "./InfectedForge";
import { WodSymbol } from "@/components/rpg/WodSymbol";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { V5_CLANS } from "@/lib/v5/constants";
import { V20_CLANS } from "@/lib/systems/v20";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { getClanSymbolSrc } from "@/lib/v5/wodAssets";
import { getOrdemElementSymbolSrc } from "@/lib/systems/ordemAssets";
import { EnemyFavorites } from "./ForgeFavorites";
import { scaleEnemy } from "@/lib/wiki/forgeDraft";
import { archetypes, enemyPreset, tiers } from "@/lib/wiki/enemies";
import type { CampaignSystem } from "@/lib/systems/types";
import type {
  EnemyTier,
  NpcEnemyStatblock,
  NpcVisibilityState,
} from "@/lib/v5/types";
import { createArticle, type Article } from "./worldData";
import {
  EnemyActions,
  EnemyCard,
  EnemyNumbers,
  TierPicker,
  enemyButton,
  validateEnemy,
} from "./EnemySheet";
import "./worldStudio.css";

const steps = [
  { id: "identity", label: "Identidade e escala" },
  { id: "actions", label: "Ataques e poderes" },
  { id: "scene", label: "Entrada em cena" },
];
const aliases = ["Sentinela", "Eco", "Vulto", "Arauto", "Espectro", "Vigia"];
const epithets = [
  "do Limiar",
  "da Cinza",
  "da Vigília",
  "da Fenda",
  "do Poente",
];
export interface ForgeSeed {
  name: string;
  image: string | null;
  visibility: NpcVisibilityState;
  clan: string;
  fields: Partial<Article>;
  block: NpcEnemyStatblock;
}
interface EnemyForgeProps {
  campaign: string;
  uid: string;
  system: CampaignSystem;
  onClose: () => void;
  onSaved: (id: string, inInitiative: boolean) => void;
  seed?: ForgeSeed;
}

export function EnemyForgeWizard(props: EnemyForgeProps) {
  return props.system === "assimilacao" ? (
    <InfectedForge {...props} />
  ) : (
    <StandardEnemyForge {...props} />
  );
}

function StandardEnemyForge({
  campaign,
  uid,
  system,
  onClose,
  onSaved,
  seed,
}: EnemyForgeProps) {
  const [mode, setMode] = useState<WizardMode>("guided");
  const [step, setStep] = useState(0);
  const [name, setName] = useState(seed?.name ?? "");
  const [image, setImage] = useState<string | null>(seed?.image ?? null);
  const [clan, setClan] = useState(seed?.clan ?? "");
  const [visibility, setVisibility] = useState<NpcVisibilityState>(
    seed?.visibility ?? "hidden",
  );
  const clans = system === "vtm_v20" ? V20_CLANS : V5_CLANS;
  const [block, setBlock] = useState(() => {
    const initial = seed?.block ?? enemyPreset(system);
    const powers =
      clans.find((entry) => entry.name === seed?.clan)?.disciplines ?? [];
    return {
      ...initial,
      disciplinesOrPowers: [
        ...new Set([...initial.disciplinesOrPowers, ...powers]),
      ],
    };
  });
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const [error, setError] = useState("");
  const vampire = system.startsWith("vtm");
  const [previous, setPrevious] = useState<{
    name: string;
    block: NpcEnemyStatblock;
    image: string | null;
    clan: string;
    visibility: NpcVisibilityState;
  }>();
  const recovery = useForgeRecovery(
    uid,
    campaign,
    system,
    seed?.name,
    { name, image, clan, visibility, block, step, mode },
    (row) =>
      row.block?.system === system &&
      Array.isArray(row.block.attacks) &&
      !!row.block.standardPools &&
      Array.isArray(row.block.resources) &&
      Array.isArray(row.block.disciplinesOrPowers) &&
      ["hidden", "partial", "revealed"].includes(row.visibility) &&
      [0, 1, 2].includes(row.step),
    (row) => {
      setName(row.name);
      setImage(row.image);
      setClan(row.clan);
      setVisibility(row.visibility);
      setBlock(row.block);
      setStep(row.step);
      setMode(row.mode);
    },
  );
  const current = { name, block, clan, image };
  function replace(
    next: typeof current,
    visible: NpcVisibilityState = "hidden",
  ) {
    setPrevious({ ...current, visibility });
    setName(next.name);
    setBlock(next.block);
    setImage(next.image);
    setClan(next.clan);
    setVisibility(visible);
    setError("");
  }
  function scale(tier: EnemyTier, archetype: string) {
    replace(
      { ...current, block: scaleEnemy(block, tier, archetype) },
      visibility,
    );
  }
  function randomize() {
    const pick = <T,>(values: T[]) =>
      values[Math.floor(Math.random() * values.length)];
    replace({
      name: pick(aliases) + " " + pick(epithets),
      image,
      clan,
      block: scaleEnemy(
        block,
        pick(["minion", "standard", "elite"] as EnemyTier[]),
        pick(archetypes[system]),
      ),
    });
  }
  async function save(scene = false) {
    if (lock.current) return;
    const issue = validateEnemy(block);
    if (!name.trim() || issue) {
      setError(!name.trim() ? "Informe o nome da ameaça." : issue);
      return;
    }
    const audience = visibility;
    if (
      audience !== "hidden" &&
      !window.confirm(
        audience === "partial"
          ? "Revelar nome, retrato, estado e relação da ameaça à mesa?"
          : "Publicar o registro da ameaça para toda a mesa?",
      )
    )
      return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      const id = await createArticle(
        campaign,
        "npc",
        name.trim(),
        {
          ...seed?.fields,
          avatarUrl: image,
          visibilityState: visibility,
          relationship: "hostile",
          affiliation: clan || seed?.fields.affiliation || "",
        },
        block,
        scene,
      );
      recovery.clear();
      onSaved(id, scene);
    } catch (e) {
      setError(formatFirebaseError(e));
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  const preview = <EnemyCard block={block} name={name} />;
  const review = mode === "guided" && step === 2;
  return (
    <div className="world-studio wiki-forge ordem-studio">
      <WizardShell
        open
        title="Forja de inimigos"
        system={system}
        mode={mode}
        onModeChange={setMode}
        steps={steps}
        stepIndex={step}
        onStepChange={setStep}
        onClose={() => {
          if (!lock.current && recovery.canClose()) onClose();
        }}
        isStoryteller
        canSubmit={!!name.trim() && !validateEnemy(block)}
        footerStatus={
          <span
            className="mx-auto block max-w-7xl px-4 pt-2 text-sm empty:hidden sm:px-8"
            role="status"
          >
            {!name.trim()
              ? "Informe o nome da ameaça."
              : validateEnemy(block) ||
                ((review || mode === "quick") &&
                  (visibility === "hidden"
                    ? "Na iniciativa, aparece como Ameaça desconhecida."
                    : "Na iniciativa, aparece com o nome escolhido."))}
          </span>
        }
        submitting={busy}
        onSubmit={() => void save()}
        submitLabel="Salvar inimigo na Wiki"
        previewTitle={system === "ordem_paranormal" ? "Dossiê da ameaça" : undefined}
        backdropUrl={system === "ordem_paranormal" ? "/images/ordem/scenes/ordo-desk.webp" : undefined}
        livePreview={preview}
        secondaryAction={
          (review || mode === "quick") && (
            <button
              type="button"
              className={enemyButton}
              disabled={busy || !name.trim() || !!validateEnemy(block)}
              onClick={() => void save(true)}
            >
              Salvar e enviar à iniciativa
            </button>
          )
        }
        watermarkSrc={
          vampire
            ? getClanSymbolSrc(clan)
            : getOrdemElementSymbolSrc(block.element)
        }
        watermarkIsMask={vampire}
      >
        <fieldset disabled={busy} className="min-w-0 space-y-4 font-sans">
          {recovery.notice}
          {error && <p role="alert">{error}</p>}
          {(step === 0 || mode === "quick") && (
            <>
              <label>
                Nome *
                <input
                  value={name}
                  maxLength={120}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <EnemyFavorites
                name={name}
                value={current}
                apply={(value) =>
                  replace({
                    ...value,
                    name: value.name.slice(0, 109) + " · variante",
                  })
                }
              />
              <TierPicker
                tier={block.tier}
                change={(t) => scale(t, block.archetype)}
              />
              <details>
                <summary className="min-h-11 cursor-pointer content-center text-sm">
                  Comparar escalas
                </summary>
                <p className="mb-2 text-sm text-[var(--text-secondary)]">
                  A escala atualiza os valores padrão e conserva os ajustes
                  manuais.
                </p>
                <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
                  {(Object.keys(tiers) as EnemyTier[]).map((t) => {
                    const sample = scaleEnemy(block, t);
                    return (
                      <button
                        key={t}
                        type="button"
                        className={
                          enemyButton +
                          " grid gap-1 text-left aria-pressed:border-[var(--accent)]"
                        }
                        aria-pressed={block.tier === t}
                        onClick={() => scale(t, block.archetype)}
                      >
                        <strong>
                          {block.tier === t && "✓ "}
                          {tiers[t]}
                        </strong>
                        <span className="font-mono-num">
                          {vampire
                            ? "Vitalidade"
                            : system === "etmos"
                              ? "Ferimentos"
                              : "PV"}{" "}
                          {sample.hpMax}
                        </span>
                        <span className="font-mono-num">
                          {vampire
                            ? "Vontade " + sample.willpowerMax
                            : "Defesa " + sample.defense}
                        </span>
                        {sample.attacks[0] && (
                          <span className="[overflow-wrap:anywhere] font-mono-num">
                            {sample.attacks[0].name} ·{" "}
                            {sample.attacks[0].poolOrFormula}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </details>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className={enemyButton}
                  onClick={randomize}
                >
                  Gerar inimigo aleatório
                </button>
                {previous && (
                  <button
                    type="button"
                    className={enemyButton}
                    onClick={() => {
                      replace(previous, previous.visibility);
                      setPrevious(undefined);
                    }}
                  >
                    Desfazer troca de modelo
                  </button>
                )}
              </div>
              {mode === "guided" && (
                <>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label>
                      Arquétipo
                      <select
                        value={block.archetype}
                        onChange={(e) => scale(block.tier, e.target.value)}
                      >
                        {archetypes[system].map((a) => (
                          <option key={a}>{a}</option>
                        ))}
                      </select>
                    </label>
                    {vampire && (
                      <label>
                        Clã{" "}
                        <WodSymbol
                          className="size-5"
                          src={getClanSymbolSrc(clan)}
                        />
                        <select
                          value={clan}
                          onChange={(e) => {
                            const next = e.target.value;
                            setClan(next);
                            const oldPowers =
                              clans.find((c) => c.name === clan)?.disciplines ??
                              [];
                            const newPowers =
                              clans.find((c) => c.name === next)?.disciplines ??
                              [];
                            setBlock({
                              ...block,
                              disciplinesOrPowers: [
                                ...new Set([
                                  ...block.disciplinesOrPowers.filter(
                                    (p) => !oldPowers.includes(p),
                                  ),
                                  ...newPowers,
                                ]),
                              ],
                            });
                          }}
                        >
                          <option value="">Sem clã</option>
                          {clans.map((c) => (
                            <option key={c.name}>{c.name}</option>
                          ))}
                        </select>
                      </label>
                    )}
                    <label>
                      Visibilidade
                      <select
                        value={visibility}
                        onChange={(e) =>
                          setVisibility(e.target.value as NpcVisibilityState)
                        }
                      >
                        <option value="hidden">Oculto</option>
                        <option value="partial">
                          Parcial · identidade e relação
                        </option>
                        <option value="revealed">
                          Revelado · ficha de combate privada
                        </option>
                      </select>
                    </label>
                  </div>
                  <ImageUpload
                    label="Retrato"
                    value={image}
                    onChange={setImage}
                  />
                  <EnemyNumbers block={block} change={setBlock} />
                </>
              )}
            </>
          )}
          {mode === "guided" && step === 1 && (
            <EnemyActions block={block} change={setBlock} campaign={campaign} />
          )}
          {review && (
            <>
              <p>
                Visibilidade inicial ·{" "}
                {
                  {
                    hidden: "Oculto",
                    partial: "Parcial",
                    revealed: "Revelado",
                  }[visibility]
                }
              </p>
              {preview}
            </>
          )}
        </fieldset>
      </WizardShell>
    </div>
  );
}
