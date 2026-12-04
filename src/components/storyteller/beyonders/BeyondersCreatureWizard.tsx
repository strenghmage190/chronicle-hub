"use client";
import dynamic from "next/dynamic";
import { useState, type ReactNode } from "react";
import { Modal } from "@/components/ui/Modal";
import { ImageUpload } from "@/components/ui/ImageUpload";
import {
  SEQUENCE_SCALING,
  ENCOUNTER_MULTIPLIERS,
  calculateScaledStats,
  getPathwaySynergy,
} from "../../../../packages/beyonders-sheet/balance";
import { ALL_PATHS } from "../../../../packages/beyonders-sheet/styles/css/skiltreepa/skillTreeRegistry";
import { PATHS_BY_NAME } from "../../../../packages/beyonders-sheet/data/pathways/path-index";
import {
  sanitizeBeyondersEnemy,
  type Enemy,
} from "@/lib/systems/beyondersEnemy";
import { BeyondersEnemySheet } from "./BeyondersEnemySheet";
const SkillTree = dynamic(
  () =>
    import(
      "../../../../packages/beyonders-sheet/styles/css/skiltreepa/SkillTree"
    ),
  { ssr: false },
);
type Sequence = keyof typeof SEQUENCE_SCALING;
type Encounter = keyof typeof ENCOUNTER_MULTIPLIERS;
const levels = {
  lacaio: "Baixa",
  soldado: "Média",
  elite: "Alta",
  chefe: "Crítica",
};
export function BeyondersCreatureWizard({
  onClose,
  onSave,
  busy,
  renderStressTest,
}: {
  onClose: () => void;
  onSave: (e: Enemy) => void;
  busy: boolean;
  renderStressTest?: (e: Enemy) => ReactNode;
}) {
  const [step, setStep] = useState(0),
    [name, setName] = useState(""),
    [image, setImage] = useState<string | null>(null),
    [upload, setUpload] = useState(false);
  const [seq, setSeq] = useState<Sequence>(9),
    [tier, setTier] = useState<Encounter>("soldado"),
    [players, setPlayers] = useState(4);
  const [pathId, setPath] = useState(""),
    [ids, setIds] = useState<string[]>([]),
    [tree, setTree] = useState(false);
  const path = ALL_PATHS.find((p) => p.id === pathId);
  const pathName = Object.keys(PATHS_BY_NAME).find(
    (k) => k.startsWith("CAMINHO") && PATHS_BY_NAME[k] === path,
  );
  const stats = calculateScaledStats(seq, tier, players),
    synergy = getPathwaySynergy(pathName);
  const nodes = path
    ? [...path.sequences.flatMap((s) => s.nodes), ...path.keystones].filter(
        (n) => ids.includes(n.id),
      )
    : [];
  const enemy = sanitizeBeyondersEnemy({
    name,
    imageUrl: image,
    threatLevel: levels[tier],
    recommendedSequence: "Sequência " + seq,
    healthPoints: stats.hp,
    defense: stats.def,
    absorption: stats.abs,
    attacks: [{ name: "Ataque", dicePool: stats.atkPool, damage: stats.dmg }],
    notes: pathName ? "Caminho: " + pathName : "",
    abilities: nodes.map((n) => ({
      name: n.label,
      description: n.description,
      actionType: /passiv/i.test(n.description)
        ? "Passivo"
        : /reação/i.test(n.description)
          ? "Reação"
          : "Ação Principal",
    })),
  });
  const close = () => (tree ? setTree(false) : onClose());
  return (
    <Modal
      open
      title={
        ["Criar criatura", "Poderes da criatura", "Revisar criatura"][step]
      }
      maxWidthClass="max-w-5xl"
      onClose={close}
    >
      <div className="creature-form space-y-4">
        {step === 0 && (
          <>
            <label>
              Nome
              <input
                autoFocus
                maxLength={120}
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </label>
            <ImageUpload
              value={image}
              onChange={setImage}
              onUploadingChange={setUpload}
            />
            <label>
              Sequência
              <select
                value={seq}
                onChange={(e) => setSeq(Number(e.target.value) as Sequence)}
              >
                {Object.keys(SEQUENCE_SCALING)
                  .reverse()
                  .map((n) => (
                    <option key={n}>{n}</option>
                  ))}
              </select>
            </label>
            <label>
              Tipo de encontro
              <select
                value={tier}
                onChange={(e) => setTier(e.target.value as Encounter)}
              >
                {Object.entries(ENCOUNTER_MULTIPLIERS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Jogadores
              <select
                value={players}
                onChange={(e) => setPlayers(Number(e.target.value))}
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            <p>
              {stats.hp} PV · Defesa {stats.def} · Absorção {stats.abs}
            </p>
          </>
        )}
        {step === 1 && (
          <>
            <label>
              Caminho
              <select
                value={pathId}
                onChange={(e) => {
                  setPath(e.target.value);
                  setIds([]);
                  setTree(false);
                }}
              >
                <option value="">Mundano</option>
                {ALL_PATHS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>
            <p>{synergy.focusLabel}</p>
            {path && (
              <button onClick={() => setTree(!tree)}>
                {tree ? "Concluir seleção" : "Escolher poderes da árvore"}
              </button>
            )}
            {tree && path && (
              <SkillTree
                key={path.id}
                mode="embedded"
                initialPathId={path.id}
                availablePaths={[path.id]}
                sequence={seq}
                isMonsterMode={true}
                freeUnlockedNodeIds={ids}
                onFreeUnlockedNodeIdsChange={setIds}
                onBack={() => setTree(false)}
              />
            )}
            {nodes.length > 0 && <p>{nodes.map((n) => n.label).join(" · ")}</p>}
          </>
        )}
        {step === 2 && (
          <BeyondersEnemySheet
            enemy={enemy}
            renderStressTest={renderStressTest}
          />
        )}
        <footer className="flex gap-3">
          {step > 0 && (
            <button
              disabled={busy}
              onClick={() => {
                setTree(false);
                setStep(step - 1);
              }}
            >
              Voltar
            </button>
          )}
          {step < 2 ? (
            <button
              className="btn-accent"
              disabled={!name.trim() || upload}
              onClick={() => {
                setTree(false);
                setStep(step + 1);
              }}
            >
              Continuar
            </button>
          ) : (
            <button
              className="btn-accent"
              disabled={busy}
              onClick={() => onSave(enemy)}
            >
              Salvar na campanha
            </button>
          )}
        </footer>
      </div>
    </Modal>
  );
}
