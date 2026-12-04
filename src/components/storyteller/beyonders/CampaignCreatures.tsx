"use client";
import { useEffect, useRef, useState } from "react";
import {
  subscribeBeyondersCreatures,
  createBeyondersCreature,
  updateBeyondersCreature,
  deleteBeyondersCreature,
  sendBeyondersCreatureToInitiative,
  promoteCreatureToWikiNpc,
} from "@/lib/firebase/beyondersCreatures";
import {
  createEmptyBeyondersEnemy,
  type Enemy,
} from "@/lib/systems/beyondersEnemy";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import { BeyondersEnemySheet } from "./BeyondersEnemySheet";
import { BeyondersCreatureEditor } from "./BeyondersCreatureEditor";
import { BeyondersCreatureWizard } from "./BeyondersCreatureWizard";
import { BeyondersBestiaryModal } from "./BeyondersBestiaryModal";
import dynamic from "next/dynamic";
import type { CharacterData } from "@/lib/v5/types";
import "./creatures.css";
import { BookOpen, Swords, Feather, FilePlus2 } from "lucide-react";
import type { ReactNode } from "react";

const StressModal = dynamic(
  () =>
    import("./BeyondersStressTestModal").then(
      (m) => m.BeyondersStressTestModal,
    ),
  { ssr: false },
);

export function CampaignCreatures({
  campaignId,
  characters, selectors, forgeAction, addToScene,
}: {
  campaignId: string;
  characters: CharacterData[];
  selectors?: ReactNode;
  forgeAction?: ReactNode;
  addToScene?: (enemy: Enemy) => void;
}) {
  const { pushToast } = useToast(),
    lock = useRef(false);
  const [list, setList] = useState<Enemy[] | null>(null),
    [id, select] = useState(""),
    [mode, open] = useState(""),
    [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<Enemy | null>(null),
    [quantity, setQuantity] = useState(1);
  useEffect(
    () =>
      subscribeBeyondersCreatures(campaignId, setList, (error) => {
        setList([]);
        pushToast({
          title: "Falha ao ler criaturas",
          description: error.message,
          variant: "error",
        });
      }),
    [campaignId, pushToast],
  );
  const [simulation, setSimulation] = useState<{
    enemies: Enemy[];
    roster: CharacterData[];
  } | null>(null);
  function simulate(enemies: Enemy[]) {
    setSimulation({ enemies, roster: characters });
  }
  function simulateButton(enemy: Enemy) {
    return (
      <button type="button" onClick={() => simulate([enemy])}>
        Simular Combate
      </button>
    );
  }
  const current = list?.find((e) => e.id === id);
  const close = () => {
    if (!lock.current && !simulation) open("");
  };
  async function save(work: () => Promise<unknown>, title: string) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try {
      await work();
      open("");
      pushToast({ title, variant: "success" });
    } catch (error) {
      pushToast({
        title: "Operação não concluída",
        description: error instanceof Error ? error.message : String(error),
        variant: "error",
      });
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  function create(e: Enemy) {
    void save(
      async () => select(await createBeyondersCreature(campaignId, e)),
      "Criatura salva na campanha",
    );
  }
  function initiative(e: Enemy) {
    setDraft(e);
    setQuantity(1);
    open("initiative");
  }
  return (
    <div className="campaign-creatures">
      <div hidden={!!simulation} className="space-y-3">
        <div className="library-spread"><section><h3>Invocar na cena</h3>
          {selectors}
        {!list ? (
          <p>Carregando criaturas…</p>
        ) : list.length === 0 ? (
          <p>Nenhuma criatura salva.</p>
        ) : (
          <label>
            Criatura{" "}
            <select
              className="input-dark"
              value={current?.id ?? ""}
              onChange={(e) => select(e.target.value)}
            >
              <option value="">Selecionar</option>
              {list.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {current && (
          <>
            <button onClick={() => open("sheet")}>Abrir ficha de ameaça</button>
            <button onClick={() => open("delete")}>Excluir</button>
          </>
        )}
        <button type="button" disabled={!current || !addToScene} onClick={() => current && addToScene?.(current)}>Adicionar criatura à cena</button>
        </section><section><h3>Forja &amp; Bestiário</h3>
        <div className="forge-actions">{forgeAction}
          <button onClick={() => open("wizard")}><FilePlus2/>Criar criatura</button>
          <button
            disabled={!list?.length}
            onClick={() =>
              simulate(current ? [current] : (list?.slice(0, 1) ?? []))
            }
          >
            <Swords/>Simular encontro
          </button>

          <button onClick={() => open("catalog")}><BookOpen/>Abrir bestiário</button>
        </div>
          <button
            onClick={() => {
              setDraft(createEmptyBeyondersEnemy());
              open("editor");
            }}
          >
            <Feather/>Importar ou gerar NPC
          </button>
        </section></div>
        {mode === "sheet" && current && (
          <Modal
            open
            title="Ficha de ameaça"
            onClose={close}
            maxWidthClass="max-w-4xl"
          >
            <BeyondersEnemySheet
              renderStressTest={simulateButton}
              enemy={current}
              onEdit={() => {
                setDraft(current);
                open("editor");
              }}
              onInitiative={() => initiative(current)}
              onPromote={() =>
                void save(
                  () => promoteCreatureToWikiNpc(campaignId, current),
                  "NPC oculto criado na Wiki",
                )
              }
            />
          </Modal>
        )}
        {mode === "wizard" && (
          <BeyondersCreatureWizard
            renderStressTest={simulateButton}
            busy={busy}
            onClose={close}
            onSave={create}
          />
        )}
        {mode === "editor" && draft && (
          <BeyondersCreatureEditor
            onSimulate={(enemy) => simulate([enemy])}
            initial={draft}
            busy={busy}
            onClose={close}
            onSave={(e) =>
              !draft.id
                ? create(e)
                : void save(
                    () =>
                      updateBeyondersCreature(campaignId, draft.id, e, draft),
                    "Criatura atualizada",
                  )
            }
          />
        )}
        {mode === "catalog" && (
          <BeyondersBestiaryModal
            busy={busy}
            onClose={close}
            renderStressTest={simulateButton}
            onClone={create}
            onInitiative={initiative}
          />
        )}
        {mode === "initiative" && draft && (
          <Modal
            open
            title={"Enviar " + draft.name + " para iniciativa"}
            onClose={close}
          >
            <label>
              Quantidade{" "}
              <input
                className="input-dark"
                type="number"
                min={1}
                max={10}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
              />
            </label>
            <button
              disabled={
                busy ||
                quantity < 1 ||
                quantity > 10 ||
                !Number.isInteger(quantity)
              }
              onClick={() =>
                void save(
                  () =>
                    sendBeyondersCreatureToInitiative(
                      campaignId,
                      draft,
                      quantity,
                    ),
                  "Participantes adicionados à iniciativa",
                )
              }
            >
              Enviar
            </button>
          </Modal>
        )}
        {mode === "delete" && current && (
          <Modal
            open
            title={"Excluir " + current.name + " da campanha?"}
            onClose={close}
          >
            <button onClick={close}>Cancelar</button>
            <button
              disabled={busy}
              onClick={() =>
                void save(
                  () => deleteBeyondersCreature(campaignId, current.id),
                  "Criatura excluída",
                )
              }
            >
              Confirmar exclusão
            </button>
          </Modal>
        )}
      </div>
      {simulation && (
        <StressModal
          campaignId={campaignId}
          characters={simulation.roster}
          initialCreatures={simulation.enemies}
          campaignCreatures={list ?? []}
          onClose={() => setSimulation(null)}
        />
      )}
    </div>
  );
}
