"use client";

import "./enemy-sheet.css";
import { ShieldSeal } from "@/components/devkit/OrdemShieldSeal";
import { useEffect, useRef, useState } from "react";
import { useNpcEdits } from "./useNpcEdits";
import { useToast } from "@/components/ui/ToastProvider";
import {
  adjustNpcEnemyHp,
  saveNpcStatblock,
  sendEnemyToInitiative,
  subscribeNpcStatblock,
} from "@/lib/firebase/npcStatblocks";
import type { CampaignSystem } from "@/lib/systems/types";
import type { NpcEnemyStatblock } from "@/lib/v5/types";
import { scaleEnemy } from "@/lib/wiki/forgeDraft";
import { adjustEnemyTrack, enemyPreset } from "@/lib/wiki/enemies";
import {
  EnemyActions,
  EnemyCard,
  EnemyNumbers,
  TierPicker,
  enemyButton,
  validateEnemy,
} from "./EnemySheet";

export function NpcEnemyStatblockPanel({
  campaign,
  npc,
  name,
  system,
  legacy, onAddToScene,
}: {
  campaign: string;
  npc: string;
  name: string;
  system: CampaignSystem;
  legacy?: boolean;
  onAddToScene?: (block: NpcEnemyStatblock) => void;
}) {
  const [snapshot, setBlock] = useState<NpcEnemyStatblock | null>();
  const { block, pending, save, adjust } = useNpcEdits(campaign, npc, snapshot);
  const [editor, setEditor] = useState<{
    original: NpcEnemyStatblock | null;
    draft: NpcEnemyStatblock;
  } | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const updating = useRef(false);
  const [quantity, setQuantity] = useState(1);
  const { pushToast } = useToast();
  useEffect(
    () =>
      subscribeNpcStatblock(campaign, npc, setBlock, (e) =>
        setError(e.message),
      ),
    [campaign, npc],
  );
  async function run(action: () => Promise<void>) {
    if (updating.current) return;
    updating.current = true;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Falha ao atualizar a ficha.");
    } finally {
      updating.current = false;
      setBusy(false);
    }
  }
  const change = (draft: NpcEnemyStatblock) =>
    setEditor((old) => old && { ...old, draft });
  return (
    <fieldset
      disabled={busy}
      className="enemy-form min-w-0 space-y-3"
    >
      <legend className="font-display text-xl">{system === "ordem_paranormal" && <ShieldSeal name="combate" />} Ficha de combate</legend>
      {onAddToScene && <button type="button" className={enemyButton} disabled={!block || pending > 0} onClick={() => block && onAddToScene(block)}>Adicionar NPC à cena</button>}
      {pending > 0 && <small role="status">Salvando… ({pending})</small>}
      {legacy && !block && (
        <p className="text-sm">
          Este NPC tem dados de combate no artigo antigo. Ao salvar a ficha de
          combate, eles serão movidos para a área privada.
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      {snapshot === undefined && !error && <small>Carregando ficha…</small>}
      {editor ? (
        <>
          {!editor.original && (
            <TierPicker
              tier={editor.draft.tier}
              change={(t) => change(scaleEnemy(editor.draft, t))}
            />
          )}
          <EnemyNumbers block={editor.draft} change={change} />
          <EnemyActions
            block={editor.draft}
            campaign={campaign}
            change={change}
          />
          <button
            type="button"
            className={`${enemyButton} me-2`}
            onClick={() => setEditor(null)}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="btn-accent min-h-11 px-3 text-sm"
            onClick={() =>
              void run(async () => {
                const issue = validateEnemy(editor.draft);
                if (issue) throw new Error(issue);
                if (system === "assimilacao") save(editor.draft, editor.original);
                else await saveNpcStatblock(campaign, npc, editor.draft, editor.original);
                setEditor(null);
              })
            }
          >
            Salvar ficha de combate
          </button>
        </>
      ) : block ? (
        <>
          <EnemyCard
            block={block}
            name={name}
            live
            adjust={(track, n) =>
              system === "assimilacao"
                ? adjust(track, n)
                : void run(() => adjustNpcEnemyHp(campaign, npc, track, n))
            }
          />
          <div className="enemy-commands flex flex-wrap items-end gap-2">
            <button
              type="button"
              className={enemyButton}
              onClick={() => setEditor({ original: block, draft: block })}
            >
              Editar combate
            </button>
            {["minion", "standard"].includes(block.tier) && (
              <label>
                Participantes
                <select
                  className="input-dark"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                >
                  {Array.from({ length: 10 }, (_, i) => (
                    <option value={i + 1} key={i}>
                      {i === 0 ? "Só este NPC" : i + 1 + " (com cópias)"}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <button
              type="button"
              className={enemyButton}
              disabled={pending > 0}
              onClick={() =>
                void run(async () => {
                  await sendEnemyToInitiative(campaign, npc, quantity);
                  setQuantity(1);
                  pushToast({
                    title: "Iniciativa atualizada",
                    variant: "success",
                  });
                })
              }
            >
              Enviar à Iniciativa
            </button>
          </div>
        </>
      ) : (
        snapshot === null && !block && (
          <button
            type="button"
            className={enemyButton}
            onClick={() =>
              setEditor({ original: null, draft: enemyPreset(system) })
            }
          >
            + Ativar ficha de inimigo
          </button>
        )
      )}
    </fieldset>
  );
}

export function EnemyInitiativeBadge({
  campaign,
  npc,
  name, block, ordemDesk,
}: {
  campaign: string;
  npc: string;
  name: string;
  block: NpcEnemyStatblock;
  ordemDesk: boolean;
}) {
  const [delta, setDelta] = useState(0);
  const { pushToast } = useToast();
  const [pending, setPending] = useState(false);
  async function update(action: () => Promise<void>) {
    if (pending) return;
    setPending(true);
    try {
      await action();
    } catch (e) {
      pushToast({
        title: "Falha na iniciativa",
        description: e instanceof Error ? e.message : undefined,
        variant: "error",
      });
    } finally {
      setPending(false);
    }
  }
  const preview = adjustEnemyTrack(block, "hp", delta).hpCurrent;
  return (
    block && (
      <details open className="enemy-mini-sheet">
        <summary className="enemy-mini-summary">
          <span>Ficha de inimigo</span>
          <span className="enemy-mini-summary-meta">
            {block.system.startsWith("vtm") || block.system === "beyonders" ? "Vitalidade" : "PV"}{" "}
            {block.hpCurrent}/{block.hpMax}
            {(block.system === "generic" ||
              block.system === "beyonders" || block.system === "ordem_paranormal") &&
              " · Defesa " + block.defense}
          </span>
        </summary>
        <fieldset disabled={pending}>
          <EnemyCard
            block={ordemDesk ? { ...block, fearEnigma: "" } : block}
            name={name}
            live
            adjust={(track, n) =>
              ordemDesk && track === "hp" ? setDelta(n) : void update(() => adjustNpcEnemyHp(campaign, npc, track, n))
            }
          />
          {ordemDesk && delta !== 0 && (
            <div className="ordem-hp-preview">
              <output className="font-mono-num">PV {block.hpCurrent} → {preview}</output>
              <button type="button" className="btn-accent" disabled={preview === block.hpCurrent}
                onClick={() => void update(async () => {
                  await adjustNpcEnemyHp(campaign, npc, "hp", delta);
                  setDelta(0);
                })}>
                {delta < 0 ? "Aplicar dano" : "Aplicar cura"}
              </button>
              <button type="button" className="btn-ghost-glass" onClick={() => setDelta(0)}>Cancelar</button>
            </div>
          )}
          {["minion", "standard"].includes(block.tier) && (
            <button
              type="button"
              className={enemyButton}
              onClick={() =>
                void update(() => sendEnemyToInitiative(campaign, npc, 2))
              }
            >
              + Duplicar na iniciativa
            </button>
          )}
        </fieldset>
      </details>
    )
  );
}
