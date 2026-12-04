"use client";
import { useState, type ReactNode } from "react";
import { habitats } from "../../../../packages/beyonders-sheet/data/bestiary";
import {
  bestiaryCreatureToBeyondersEnemy,
  type Enemy,
} from "@/lib/systems/beyondersEnemy";
import { Modal } from "@/components/ui/Modal";
import { BeyondersEnemySheet } from "./BeyondersEnemySheet";

const catalog = Object.entries(habitats).flatMap(([habitat, list]) =>
  list.map((creature) => ({ habitat, creature })),
);
export function BeyondersBestiaryModal({
  onClose,
  onClone,
  arenaImport,
  renderStressTest,
  onInitiative,
  busy,
}: {
  onClose: () => void;
  onClone: (e: Enemy) => void;
  arenaImport?: boolean;
  renderStressTest?: (enemy: Enemy) => ReactNode;
  onInitiative: (e: Enemy) => void;
  busy: boolean;
}) {
  const [search, setSearch] = useState(""),
    [habitat, setHabitat] = useState(""),
    [id, setId] = useState("");
  const visible = catalog.filter(
    (c) =>
      (!habitat || c.habitat === habitat) &&
      c.creature.name.toLocaleLowerCase().includes(search.toLocaleLowerCase()),
  );
  const key = (c: (typeof catalog)[number]) => c.habitat + "/" + c.creature.id;
  const selected = visible.find((c) => key(c) === id) ?? visible[0];
  const enemy = selected && bestiaryCreatureToBeyondersEnemy(selected.creature);
  return (
    <Modal
      open
      title="Bestiário Beyonders"
      maxWidthClass="max-w-4xl"
      onClose={onClose}
    >
      <div className="space-y-4">
        <label>
          Buscar criatura{" "}
          <input
            className="input-dark"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
        <label>
          Habitat{" "}
          <select
            className="input-dark"
            value={habitat}
            onChange={(e) => setHabitat(e.target.value)}
          >
            <option value="">Todos</option>
            {Object.keys(habitats).map((h) => (
              <option key={h}>{h}</option>
            ))}
          </select>
        </label>
        {enemy && selected ? (
          <>
            <label>
              Criatura{" "}
              <select
                className="input-dark"
                value={key(selected)}
                onChange={(e) => setId(e.target.value)}
              >
                {visible.map((c) => (
                  <option key={key(c)} value={key(c)}>
                    {c.creature.name}
                  </option>
                ))}
              </select>
            </label>
            <BeyondersEnemySheet
              enemy={enemy}
              renderStressTest={renderStressTest}
            />
            <div className="flex gap-3">
              <button
                disabled={busy}
                className="btn-accent"
                onClick={() => onClone(enemy)}
              >
                Clonar para criaturas da campanha
              </button>
              <button disabled={busy} onClick={() => onInitiative(enemy)}>
                {arenaImport ? "Adicionar à arena" : "Enviar direto para iniciativa"}
              </button>
            </div>
          </>
        ) : (
          <p>Nenhuma criatura encontrada.</p>
        )}
      </div>
    </Modal>
  );
}
