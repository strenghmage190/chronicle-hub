"use client";
import { useState, type ReactNode } from "react";
import { habitats } from "../../../../packages/beyonders-sheet/data/bestiary";
import {
  bestiaryCreatureToBeyondersEnemy,
  type Enemy,
} from "@/lib/systems/beyondersEnemy";
import { BookPlus, Swords } from "lucide-react";
import { getOsotArt } from "@/lib/systems/beyondersAssets";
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
      maxWidthClass="max-w-4xl lotm-arena-scope"
      onClose={onClose}
    >
      <div className="lotm-codex">
        <aside className="space-y-3">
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
          <div className="lotm-catalog" aria-label="Criaturas">
            {visible.map((c) => (
              <button
                key={key(c)}
                aria-pressed={selected === c}
                onClick={() => setId(key(c))}
              >
                <img
                  src={getOsotArt(c.creature.id)}
                  className="size-8 rounded object-cover"
                  alt=""
                />
                {c.creature.name}
              </button>
            ))}
          </div>
        </aside>
        <section className="min-w-0 space-y-3">
          {enemy && selected ? (
            <>
              <BeyondersEnemySheet
                enemy={enemy}
                habitat={selected.habitat}
                renderStressTest={renderStressTest}
              />
              <div className="flex flex-wrap gap-3">
                <button
                  disabled={busy}
                  className="lotm-btn-gold"
                  onClick={() => onInitiative(enemy)}
                >
                  <Swords size={16} />
                  {arenaImport
                    ? "Adicionar à Arena"
                    : "Enviar direto para iniciativa"}
                </button>
                <button disabled={busy} onClick={() => onClone(enemy)}>
                  <BookPlus size={16} /> Clonar para criaturas da campanha
                </button>
              </div>
            </>
          ) : (
            <p>Nenhuma criatura encontrada.</p>
          )}
        </section>
      </div>
    </Modal>
  );
}
