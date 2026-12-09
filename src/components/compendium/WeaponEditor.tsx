import { useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import {
  CompendiumItemSchema,
  SYSTEM_PRESETS,
  type CompendiumItem,
} from "@/lib/compendium/schema";
import { createWeapon, weaponModels } from "@/lib/compendium/weapons";

export function WeaponEditor({
  initial,
  isNew,
  storyteller,
  onSave,
  onClose,
}: {
  initial: CompendiumItem;
  isNew: boolean;
  storyteller: boolean;
  onSave: (item: CompendiumItem) => Promise<void>;
  onClose: () => void;
}) {
  const [draft, setDraft] = useState(initial);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const weapon = draft.arma!;
  const preset = SYSTEM_PRESETS[draft.sistema];
  const formula =
    draft.sistema === "ordem_paranormal" || draft.sistema === "generic";
  const patch = (fields: Partial<CompendiumItem>) =>
    setDraft({ ...draft, ...fields });
  const damage = (fields: Partial<typeof weapon>) =>
    patch({ arma: { ...weapon, ...fields } });
  async function submit(event: FormEvent) {
    event.preventDefault();
    setSaving(true);
    try {
      const parsed = CompendiumItemSchema.safeParse({
        ...draft,
        nome: draft.nome.trim(),
      });
      if (!parsed.success) throw new Error(parsed.error.issues[0].message);
      await onSave(parsed.data);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Falha ao salvar arma.");
    } finally {
      setSaving(false);
    }
  }
  const choices = (values: string[]) =>
    values.map((v) => <option key={v}>{v}</option>);
  return (
    <Modal open title={isNew ? "Nova arma" : "Editar arma"} onClose={onClose}>
      <form
        onSubmit={submit}
        className="compendium-filter-fields grid gap-4 sm:grid-cols-2"
      >
        {isNew && (
          <label className="sm:col-span-2">
            Partir de um modelo
            <select
              defaultValue={initial.nome}
              onChange={(e) => {
                const model = weaponModels.find(
                  (name) => name === e.target.value,
                );
                if (model)
                  setDraft({
                    ...createWeapon(draft.sistema, model),
                    id: draft.id,
                    isVisibleToPlayers: draft.isVisibleToPlayers ?? true,
                  });
              }}
            >
              <option value="" disabled>
                Escolher modelo
              </option>
              {choices([...weaponModels])}
            </select>
          </label>
        )}
        <label>
          Nome
          <input
            required
            maxLength={140}
            value={draft.nome}
            onChange={(e) => patch({ nome: e.target.value })}
          />
        </label>
        <label>
          Alcance
          <input
            value={draft.alcance}
            onChange={(e) => patch({ alcance: e.target.value })}
          />
        </label>
        {draft.sistema === "generic" ? (
          <>
            <label>
              Atributo da ficha
              <input
                required
                value={draft.rolagem.atributo}
                onChange={(e) =>
                  patch({
                    rolagem: { ...draft.rolagem, atributo: e.target.value },
                  })
                }
              />
            </label>
            <label>
              Perícia da ficha
              <input
                required
                value={draft.rolagem.pericia}
                onChange={(e) =>
                  patch({
                    rolagem: { ...draft.rolagem, pericia: e.target.value },
                  })
                }
              />
            </label>
          </>
        ) : (
          <>
            <label>
              {draft.sistema === "assimilacao" ? "Instinto" : "Atributo"}
              <select
                value={draft.rolagem.atributo}
                onChange={(e) =>
                  patch({
                    rolagem: { ...draft.rolagem, atributo: e.target.value },
                  })
                }
              >
                {choices(preset.attributes)}
              </select>
            </label>
            <label>
              {draft.sistema === "assimilacao" ? "Aptidão" : "Perícia"}
              <select
                value={draft.rolagem.pericia}
                onChange={(e) =>
                  patch({
                    rolagem: { ...draft.rolagem, pericia: e.target.value },
                  })
                }
              >
                {choices(preset.skills)}
              </select>
            </label>
          </>
        )}
        <label>
          {formula
            ? "Fórmula de dano"
            : draft.sistema === "vtm_v5"
              ? "Bônus à margem"
              : draft.sistema === "vtm_v20"
                ? "Dados de dano da arma"
                : "Dano no acerto"}
          {formula ? (
            <input
              required
              value={weapon.formula}
              onChange={(e) => damage({ formula: e.target.value })}
            />
          ) : (
            <input
              type="number"
              min={0}
              max={50}
              required
              value={weapon.danoBase}
              onChange={(e) => damage({ danoBase: Number(e.target.value) })}
            />
          )}
        </label>
        <label>
          Tipo de dano
          <select
            value={weapon.tipoDano}
            onChange={(e) => damage({ tipoDano: e.target.value })}
          >
            {choices(preset.damageTypes)}
          </select>
        </label>
        {draft.sistema === "vtm_v20" && (
          <label>
            <input
              type="checkbox"
              checked={weapon.somaForca}
              onChange={(e) => damage({ somaForca: e.target.checked })}
            />{" "}
            Somar Força ao dano
          </label>
        )}
        {draft.sistema === "ordem_paranormal" && (
          <>
            <label>
              Margem de ameaça
              <input
                type="number"
                required
                min={2}
                max={20}
                value={draft.rolagem.margemCritico}
                onChange={(e) =>
                  patch({
                    rolagem: {
                      ...draft.rolagem,
                      margemCritico: Number(e.target.value),
                    },
                  })
                }
              />
            </label>
            <label>
              Multiplicador crítico
              <input
                type="number"
                required
                min={1}
                max={5}
                value={draft.rolagem.multiplicadorCritico}
                onChange={(e) =>
                  patch({
                    rolagem: {
                      ...draft.rolagem,
                      multiplicadorCritico: Number(e.target.value),
                    },
                  })
                }
              />
            </label>
          </>
        )}
        <label className="sm:col-span-2">
          Descrição
          <textarea
            value={draft.descricao}
            onChange={(e) => patch({ descricao: e.target.value })}
          />
        </label>
        {storyteller && (
          <label>
            <input
              type="checkbox"
              checked={draft.isVisibleToPlayers !== false}
              onChange={(e) => patch({ isVisibleToPlayers: e.target.checked })}
            />{" "}
            Visível aos jogadores
          </label>
        )}
        {error && <p role="alert">{error}</p>}
        <button
          disabled={saving}
          className="codex-filter justify-center sm:col-span-2"
        >
          {saving ? "Salvando…" : "Salvar arma"}
        </button>
      </form>
    </Modal>
  );
}
