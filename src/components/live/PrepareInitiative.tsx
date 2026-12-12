import { useState } from "react";
import { ChoiceChips } from "@/components/ui/ChoiceChips";
import { Modal } from "@/components/ui/Modal";
import {
  initiativeOptions,
  prepareInitiative,
  resolveOrdemTies,
  type InitiativeMethod,
} from "@/lib/systems/sceneInitiative";
import type { CampaignSystem } from "@/lib/systems/types";
import type { CharacterData, InitiativeEntry } from "@/lib/v5/types";

export function PrepareInitiative({
  entries,
  characters,
  system,
  save,
  close,
}: {
  entries: InitiativeEntry[];
  characters: CharacterData[];
  system: CampaignSystem;
  save(entries: InitiativeEntry[]): Promise<void>;
  close(): void;
}) {
  const options = initiativeOptions(system);
  const [method, choose] = useState<InitiativeMethod>(options[0][0]);
  const [rows, setRows] = useState(() => prepareInitiative(entries, characters, system, options[0][0]));
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  function apply(m: InitiativeMethod) {
    choose(m);
    setRows(prepareInitiative(rows, characters, system, m));
  }
  return (
    <Modal
      open
      title="Preparar ordem de ação"
      onClose={() => {
        if (!busy) close();
      }}
    >
      <div className="scene-form">
        <ChoiceChips label="Método" value={method} choices={options.map(([value, label]) => ({ value, label }))} onChange={apply} />
        {method === "roll" && (
          <button className="btn-ghost-glass" onClick={() => apply(method)}>
            Rolar novamente
          </button>
        )}
        {system === "ordem_paranormal" &&
          rows
            .filter((r) => characters.some((c) => c.id === r.characterId))
            .some((r, i, pcs) => i > 0 && pcs[i - 1].initiative === r.initiative) && (
            <button className="btn-ghost-glass" onClick={() => setRows(resolveOrdemTies(rows, characters))}>
              Rolar desempate entre fichas
            </button>
          )}
        {system === "vtm_v20" && (
          <small>Ferimentos entram no cálculo. Ajuste a Rapidez disponível antes de confirmar.</small>
        )}
        {system==="etmos"&&<small>Teste de Corpo para fichas vinculadas. Insira o total dos NPCs e desempate entre jogadores por acordo. Artes de combate permite escolher a posição.</small>}
        {system === "generic" && method === "sheet" && (
          <small>Combatentes sem o atributo Iniciativa conservam o valor atual.</small>
        )}
        <ol className="scene-list">
          {rows.map((r, i) => (
            <li key={r.id} className="scene-actions">
              <strong>
                {i + 1}. {r.name}
              </strong>
              <input
                aria-label={`Iniciativa de ${r.name}`}
                type="number"
                style={{ width: "5rem" }}
                value={r.initiative}
                onChange={(e) =>
                  setRows(
                    rows
                      .map((x) =>
                        x.id === r.id ? { ...x, initiative: Math.trunc(Number(e.target.value)) } : x,
                      )
                      .sort((a, b) => b.initiative - a.initiative),
                  )
                }
              />
              {i > 0 && rows[i - 1].initiative === r.initiative && (
                <button
                  className="btn-ghost-glass"
                  onClick={() => {
                    const next = [...rows];
                    [next[i - 1], next[i]] = [next[i], next[i - 1]];
                    setRows(next);
                  }}
                >
                  Adiantar no empate
                </button>
              )}
            </li>
          ))}
        </ol>
        {error && <p role="alert">{error}</p>}
        <button
          className="btn-accent"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            try {
              await save(rows);
              close();
            } catch (e) {
              setError(String(e));
              setBusy(false);
            }
          }}
        >
          Confirmar ordem
        </button>
      </div>
    </Modal>
  );
}
