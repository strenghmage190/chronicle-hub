"use client";
import { useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useToast } from "@/components/ui/ToastProvider";
import { parseMonsterText } from "../../../../packages/beyonders-sheet/balance";
import {
  actions,
  sanitizeBeyondersEnemy,
  threats,
  type Enemy,
} from "@/lib/systems/beyondersEnemy";
import {
  generateBeyondersNpc,
  npcArchetypes,
} from "@/lib/systems/beyondersNpcGenerator";

const numbers = {
  healthPoints: "PV",
  defense: "Defesa",
  absorption: "Absorção",
  initiative: "Iniciativa",
  movement: "Deslocamento",
  espiritualidade: "Espiritualidade",
};
const listFields = {
  attacks: {
    name: "Nome",
    dicePool: "Dados",
    damage: "Dano",
    damageType: "Tipo de dano",
    range: "Alcance",
    criticalEffect: "Crítico",
    qualities: "Qualidades",
    notes: "Notas",
  },
  abilities: {
    name: "Nome",
    actionType: "Tipo de ação",
    description: "Descrição",
    effects: "Efeitos",
  },
  creatureSkills: { name: "Perícia", attr: "Atributo", points: "Pontos" },
};
const labels = {
  attacks: "Ataques",
  abilities: "Habilidades",
  creatureSkills: "Perícias",
};
type ListKey = keyof typeof listFields;
export function BeyondersCreatureEditor({
  initial,
  onClose,
  onSave,
  onSimulate,
  busy,
}: {
  initial: Enemy;
  onSimulate: (enemy: Enemy) => void;
  onClose: () => void;
  onSave: (e: Enemy) => void;
  busy: boolean;
}) {
  const [e, set] = useState(() => sanitizeBeyondersEnemy(initial));
  const [tool, setTool] = useState(""),
    [markdown, setMarkdown] = useState(""),
    [uploading, setUploading] = useState(false);
  const [arch, setArch] = useState(npcArchetypes[0]),
    [level, setLevel] = useState<1 | 2 | 3>(2);
  const { pushToast } = useToast();
  function patch<K extends keyof Enemy>(key: K, value: Enemy[K]) {
    set((old) => ({ ...old, [key]: value }));
  }
  function importText() {
    if (!markdown.trim()) return;
    const parsed = parseMonsterText(markdown);
    if (!parsed.name) {
      pushToast({
        title: "Inclua o título da ficha no Markdown.",
        variant: "error",
      });
      return;
    }
    set(sanitizeBeyondersEnemy({ ...e, ...parsed }));
    setTool("");
  }
  return (
    <Modal
      open
      onClose={onClose}
      title="Editar criatura"
      maxWidthClass="max-w-4xl"
    >
      <div className="creature-form space-y-4">
        <nav className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => onSimulate(sanitizeBeyondersEnemy(e))}
          >
            Balancear (Stress Test)
          </button>
          <button onClick={() => setTool(tool === "import" ? "" : "import")}>
            Importar via Texto (Markdown)
          </button>
          <button
            onClick={() => setTool(tool === "generate" ? "" : "generate")}
          >
            Gerar NPC Rápido
          </button>
        </nav>
        {tool === "import" && (
          <section>
            <label>
              Ficha em Markdown
              <textarea
                rows={6}
                value={markdown}
                onChange={(ev) => setMarkdown(ev.target.value)}
              />
            </label>
            <button disabled={!markdown.trim()} onClick={importText}>
              Aplicar ao rascunho
            </button>
          </section>
        )}
        {tool === "generate" && (
          <section>
            <label>
              Arquétipo
              <select
                value={arch}
                onChange={(ev) => setArch(ev.target.value as typeof arch)}
              >
                {npcArchetypes.map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
            <label>
              Ameaça
              <select
                value={level}
                onChange={(ev) =>
                  setLevel(Number(ev.target.value) as typeof level)
                }
              >
                {threats.slice(0, 3).map((v, i) => (
                  <option key={v} value={i + 1}>
                    {v}
                  </option>
                ))}
              </select>
            </label>
            <button
              onClick={() => {
                set(
                  sanitizeBeyondersEnemy({
                    ...generateBeyondersNpc(arch, level),
                    id: e.id,
                    imageUrl: e.imageUrl,
                  }),
                );
                setTool("");
              }}
            >
              Gerar rascunho
            </button>
          </section>
        )}
        <form
          onSubmit={(ev) => {
            ev.preventDefault();
            onSave(e);
          }}
        >
          <fieldset disabled={busy} className="space-y-4">
            <label>
              Nome
              <input
                required
                maxLength={120}
                value={e.name}
                onChange={(ev) => patch("name", ev.target.value)}
              />
            </label>
            <label>
              Descrição
              <textarea
                value={e.description}
                onChange={(ev) => patch("description", ev.target.value)}
              />
            </label>
            <ImageUpload
              value={e.imageUrl || null}
              onChange={(v) => patch("imageUrl", v || "")}
              onUploadingChange={setUploading}
            />
            <label>
              <input
                type="checkbox"
                checked={e.isNpc}
                onChange={(ev) => patch("isNpc", ev.target.checked)}
              />{" "}
              NPC
            </label>
            <label>
              Nível de ameaça
              <select
                value={e.threatLevel}
                onChange={(ev) =>
                  patch("threatLevel", ev.target.value as Enemy["threatLevel"])
                }
              >
                {threats.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            <label>
              Sequência recomendada
              <input
                value={e.recommendedSequence}
                onChange={(ev) => patch("recommendedSequence", ev.target.value)}
              />
            </label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {(Object.keys(numbers) as (keyof typeof numbers)[]).map((k) => (
                <label key={k}>
                  {numbers[k]}
                  <input
                    type="number"
                    min={0}
                    max={
                      k === "healthPoints"
                        ? 99999
                        : k === "espiritualidade"
                          ? 99
                          : 999
                    }
                    value={e[k]}
                    onChange={(ev) => patch(k, Number(ev.target.value))}
                  />
                </label>
              ))}
            </div>
            <details>
              <summary>
                Atributos, perícias básicas e composição das defesas
              </summary>
              {(["attributes", "skills"] as const).map((k) => (
                <fieldset key={k}>
                  <legend>
                    {k === "attributes" ? "Atributos" : "Perícias básicas"}
                  </legend>
                  <div className="grid grid-cols-2 gap-2">
                    {Object.entries(e[k] ?? {}).map(([n, v]) => (
                      <label key={n}>
                        {n}
                        <input
                          type="number"
                          min={0}
                          max={99}
                          value={v}
                          onChange={(ev) =>
                            set({
                              ...e,
                              [k]: { ...e[k], [n]: Number(ev.target.value) },
                            })
                          }
                        />
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}
              {(
                [
                  "initiativeBreakdown",
                  "defenseBreakdown",
                  "absorptionBreakdown",
                ] as const
              ).map((k, i) => (
                <label key={k}>
                  {
                    [
                      "Composição da iniciativa",
                      "Composição da defesa",
                      "Composição da absorção",
                    ][i]
                  }
                  <input
                    value={e[k]}
                    onChange={(ev) => patch(k, ev.target.value)}
                  />
                </label>
              ))}
            </details>
            {(Object.keys(listFields) as ListKey[]).map((k) => {
              const items = e[k] ?? [];
              return (
                <section key={k}>
                  <h3>{labels[k]}</h3>
                  {items.map((row, i) => (
                    <fieldset
                      key={i}
                      className="grid grid-cols-2 gap-2 border-b border-[var(--border)] py-2"
                    >
                      {Object.entries(listFields[k]).map(([field, title]) => {
                        const value = String(
                          Object.entries(row).find(
                            ([key]) => key === field,
                          )?.[1] ?? "",
                        );
                        function change(v: string | number) {
                          set({
                            ...e,
                            [k]: items.map((r, j) =>
                              j === i ? { ...r, [field]: v } : r,
                            ),
                          });
                        }
                        return (
                          <label key={field}>
                            {title}
                            {field === "actionType" ? (
                              <select
                                value={value}
                                onChange={(ev) => change(ev.target.value)}
                              >
                                {actions.map((a) => (
                                  <option key={a}>{a}</option>
                                ))}
                              </select>
                            ) : (
                              <input
                                type={
                                  field === "points" || field === "dicePool"
                                    ? "number"
                                    : "text"
                                }
                                min={0}
                                max={99}
                                value={value}
                                onChange={(ev) =>
                                  change(
                                    ev.target.type === "number"
                                      ? Number(ev.target.value)
                                      : ev.target.value,
                                  )
                                }
                              />
                            )}
                          </label>
                        );
                      })}
                      {k === "abilities" && (
                        <details>
                          <summary>Modificadores de combate</summary>
                          <textarea
                            aria-label="Modificadores em JSON"
                            defaultValue={JSON.stringify(
                              e.abilities[i].modifiers ?? {},
                              null,
                              2,
                            )}
                            onChange={(ev) => {
                              const field = ev.currentTarget;
                              try {
                                const modifiers: unknown = JSON.parse(
                                  field.value || "{}",
                                );
                                if (
                                  !modifiers ||
                                  typeof modifiers !== "object" ||
                                  Array.isArray(modifiers) ||
                                  Object.values(modifiers).some(
                                    (v) =>
                                      !["number", "string", "boolean"].includes(
                                        typeof v,
                                      ),
                                  )
                                )
                                  throw new Error();
                                field.setCustomValidity("");
                                patch(
                                  "abilities",
                                  e.abilities.map((a, j) =>
                                    j === i ? { ...a, modifiers } : a,
                                  ),
                                );
                              } catch {
                                field.setCustomValidity(
                                  "Use um objeto JSON com valores numéricos, texto ou verdadeiro/falso.",
                                );
                              }
                            }}
                          />
                        </details>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          set({ ...e, [k]: items.filter((_, j) => j !== i) })
                        }
                      >
                        Remover
                      </button>
                    </fieldset>
                  ))}
                  <button
                    type="button"
                    disabled={items.length >= 40}
                    onClick={() =>
                      set({
                        ...e,
                        [k]: [
                          ...items,
                          k === "abilities"
                            ? {
                                name: "",
                                actionType: "Ação Principal",
                                description: "",
                              }
                            : k === "attacks"
                              ? { name: "", dicePool: 3, damage: "1d6" }
                              : { name: "", attr: "", points: 1 },
                        ],
                      })
                    }
                  >
                    Adicionar · {labels[k]}
                  </button>
                </section>
              );
            })}
            {(["weaknesses", "vulnerabilities"] as const).map((k) => (
              <label key={k}>
                {k === "weaknesses" ? "Fraquezas" : "Vulnerabilidades"} (uma por
                linha)
                <textarea
                  value={e[k]?.join("\n")}
                  onChange={(ev) => patch(k, ev.target.value.split("\n"))}
                />
              </label>
            ))}
            <label>
              Táticas e notas
              <textarea
                value={e.notes}
                onChange={(ev) => patch("notes", ev.target.value)}
              />
            </label>
            <button
              className="btn-accent"
              disabled={uploading || !e.name.trim()}
            >
              Salvar criatura
            </button>
          </fieldset>
        </form>
      </div>
    </Modal>
  );
}
