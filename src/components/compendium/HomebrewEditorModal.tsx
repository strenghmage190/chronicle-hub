"use client";

import { CompendiumEmblem } from "@/components/rpg/CompendiumEmblem";

import {
  Activity,
  AlertTriangle,
  Dices,
  Flame,
  Plus,
  Shield,
  Sparkles,
  Swords,
  Trash2,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { validateDiceFormula } from "@/lib/dice/formula";
import { executeCompendiumItemRoll, type CompendiumItemRollReport } from "@/lib/compendium/rollItem";
import {
  CompendiumItemSchema,
  SYSTEM_PRESETS,
  type ActionType,
  type CompendiumItem,
  type DamageHealInstance,
  type ItemCost,
  type ItemModifier,
  type RollMode,
} from "@/lib/compendium/schema";
import { cn } from "@/lib/utils";

type EditorTab = "geral" | "teste" | "dano" | "custos" | "efeitos";

interface HomebrewEditorModalProps {
  open: boolean;
  canSetVisibility: boolean;
  initialItem: CompendiumItem | null;
  onClose: () => void;
  onSave: (item: CompendiumItem) => Promise<void> | void;
}

const TABS: { id: EditorTab; label: string; icon: typeof Sparkles }[] = [
  { id: "geral", label: "1. Geral", icon: Sparkles },
  { id: "teste", label: "2. Teste e Rolagem", icon: Dices },
  { id: "dano", label: "3. Dano e Cura", icon: Swords },
  { id: "custos", label: "4. Custos e Execução", icon: Zap },
  { id: "efeitos", label: "5. Efeitos e Modif.", icon: Shield },
];

const ACTION_LABELS: { value: ActionType; label: string }[] = [
  { value: "padrao", label: "Padrão" },
  { value: "movimento", label: "Movimento" },
  { value: "completa", label: "Completa" },
  { value: "livre", label: "Livre" },
  { value: "reacao", label: "Reação" },
  { value: "passivo", label: "Passivo" },
];

const ICON_OPTIONS = ["Sparkles", "Swords", "Flame", "Shield", "Zap", "Activity", "BookOpen"];

const INPUT_CLASS =
  "w-full rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-sm text-[var(--color-text)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-primary)] focus:outline-none";

const LABEL_CLASS = "mb-1 block text-xs font-medium text-[var(--color-muted)]";

export function HomebrewEditorModal({
  open,
  canSetVisibility,
  initialItem,
  onClose,
  onSave,
}: HomebrewEditorModalProps) {
  const [tab, setTab] = useState<EditorTab>("geral");
  const [draft, setDraft] = useState<CompendiumItem | null>(initialItem);
  const [tagInput, setTagInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [testReport, setTestReport] = useState<CompendiumItemRollReport | null>(null);

  useEffect(() => {
    if (open && initialItem) {
      setDraft(structuredClone(initialItem));
      setTab("geral");
      setTagInput("");
      setSaveError(null);
      setTestReport(null);
    }
  }, [open, initialItem]);

  const preset = useMemo(() => {
    if (!draft) return SYSTEM_PRESETS.generic;
    return SYSTEM_PRESETS[draft.sistema] ?? SYSTEM_PRESETS.generic;
  }, [draft]);

  const formulaErrors = useMemo(() => {
    if (!draft) return [] as string[];
    const errs: string[] = [];
    if (draft.rolagem.exigeTeste && draft.rolagem.formulaDados.trim()) {
      const check = validateDiceFormula(draft.rolagem.formulaDados);
      if (!check.valid) errs.push(`Teste: ${check.error}`);
    }
    draft.instanciasDanoCura.forEach((inst, idx) => {
      const check = validateDiceFormula(inst.formula);
      if (!check.valid) errs.push(`Dano/Cura #${idx + 1}: ${check.error}`);
    });
    return errs;
  }, [draft]);

  if (!draft) return null;

  const updateDraft = (patch: Partial<CompendiumItem>) => {
    setDraft((prev) => (prev ? { ...prev, ...patch } : prev));
  };

  const handleAddTag = () => {
    const clean = tagInput.trim();
    if (!clean || draft.tags.includes(clean)) {
      setTagInput("");
      return;
    }
    updateDraft({ tags: [...draft.tags, clean] });
    setTagInput("");
  };

  const handleAddDamage = () => {
    const newInst: DamageHealInstance = {
      id: `dmg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      tipoInstancia: "dano",
      formula: "1d8",
      tipoDano: preset.damageTypes[0] ?? "Físico",
      ignoraResistencia: false,
      multiplicaCritico: true,
      escalonamento: "",
    };
    updateDraft({ instanciasDanoCura: [...draft.instanciasDanoCura, newInst] });
  };

  const handleAddCost = () => {
    const newCost: ItemCost = {
      id: `cost-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      recurso: preset.costResources[0] ?? "PE",
      quantidade: 1,
      porUsoOuTurno: "uso",
    };
    updateDraft({ custos: [...draft.custos, newCost] });
  };

  const handleAddModifier = () => {
    const newMod: ItemModifier = {
      id: `mod-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
      alvoTipo: "pericia",
      alvo: preset.skills[0] ?? "Luta",
      valorOuCondicao: "+2",
      ativoQuando: "ativo",
    };
    updateDraft({ modificadores: [...draft.modificadores, newMod] });
  };

  const handleTestRoll = () => {
    if (formulaErrors.length > 0) {
      setSaveError(formulaErrors.join(" | "));
      return;
    }
    setSaveError(null);
    const report = executeCompendiumItemRoll(draft, {
      variables: { FOR: 2, AGI: 2, INT: 2, PRE: 2, VIG: 2 },
    });
    setTestReport(report);
  };

  const handleSubmit = async () => {
    if (formulaErrors.length > 0) {
      setSaveError(formulaErrors.join(" | "));
      return;
    }
    const parsed = CompendiumItemSchema.safeParse({
      ...draft,
      origem: "homebrew",
    });
    if (!parsed.success) {
      setSaveError(parsed.error.issues[0]?.message ?? "Dados inválidos.");
      return;
    }
    setSaving(true);
    setSaveError(null);
    try {
      await onSave(parsed.data);
      onClose();
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Erro ao salvar Homebrew.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={draft.nome ? `Editar Homebrew: ${draft.nome}` : "Novo Item Homebrew"}
      subtitle="Configure mecânicas, rolagens, danos, custos e modificadores compatíveis com as fichas."
      maxWidthClass="rpg-panel max-w-4xl"
      footer={
        <div className="flex w-full flex-col gap-3">
          {testReport && (
            <div className="rounded-lg border border-[var(--color-primary)]/40 bg-black/50 p-3 text-xs">
              <div className="mb-1 flex items-center justify-between font-semibold text-[var(--color-primary)]">
                <span>Prévia — Testar Rolagem ({testReport.itemNome})</span>
                {testReport.isCritical && (
                  <span className="rounded bg-amber-500/20 px-2 py-0.5 text-amber-300">
                    CRÍTICO!
                  </span>
                )}
              </div>
              {testReport.testSummary && (
                <p className="text-[var(--color-text)]">Teste: {testReport.testSummary}</p>
              )}
              {testReport.instances.map((inst) => (
                <p key={inst.id} className="text-[var(--color-text)]">
                  {inst.tipoInstancia === "cura" ? "Cura" : "Dano"} ({inst.tipoDano}):{" "}
                  <span className="font-semibold">{inst.result.summary}</span>
                  {inst.ignoraResistencia ? " [Ignora Resistência]" : ""}
                </p>
              ))}
              {testReport.resistanceSummary && (
                <p className="text-[var(--color-muted)]">{testReport.resistanceSummary}</p>
              )}
              {testReport.costsSummary && (
                <p className="text-[var(--color-muted)]">Custos: {testReport.costsSummary}</p>
              )}
            </div>
          )}

          {(saveError || formulaErrors.length > 0) && (
            <div className="flex items-center gap-2 rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{saveError ?? formulaErrors[0]}</span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleTestRoll}
              className="inline-flex items-center gap-2 rounded-lg border border-[var(--color-primary)]/40 bg-[var(--color-primary)]/15 px-3 py-2 text-xs font-semibold text-[var(--color-primary)] transition hover:bg-[var(--color-primary)]/25"
            >
              <Dices className="h-4 w-4" />
              Testar Rolagem
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-[var(--color-muted)] hover:bg-white/5"
              >
                Cancelar
              </button>
              <button
                type="button"
                disabled={saving || formulaErrors.length > 0}
                onClick={handleSubmit}
                className="rounded-lg bg-[var(--color-primary)] px-4 py-2 text-xs font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Salvando..." : "Salvar Homebrew"}
              </button>
            </div>
          </div>
        </div>
      }
    >
      <div className="rpg-panel mb-4 flex items-center gap-4 p-4" aria-label="Prévia do cabeçalho">
        <CompendiumEmblem item={draft} system={draft.sistema} size="lg" />
        <div className="min-w-0 break-words">
          <p className="text-xs text-[var(--text-secondary)]">{draft.categoria} · {draft.isVisibleToPlayers === false ? "Homebrew privado" : "Homebrew"}</p>
          <h3 className="font-display text-xl">{draft.nome || "Item sem título"}</h3>
          <p className="text-xs text-[var(--text-muted)]">{[draft.subcategoria, draft.nivelOuCirculo, draft.livro_fonte].filter(Boolean).join(" · ")}</p>
        </div>
      </div>
      <div className="mb-4 flex flex-wrap gap-1.5 border-b border-white/10 pb-3">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition",
                active
                  ? "bg-[var(--color-primary)] text-white"
                  : "border border-white/10 bg-white/5 text-[var(--color-muted)] hover:text-[var(--color-text)]"
              )}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* ABA 1: GERAL */}
      {tab === "geral" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            {canSetVisibility && (
              <label className="mb-3 flex items-center gap-2 text-sm">
                <input type="checkbox" checked={draft.isVisibleToPlayers !== false}
                  onChange={e => updateDraft({ isVisibleToPlayers: e.target.checked })} />
                Visível aos jogadores
              </label>
            )}
            <label className={LABEL_CLASS}>Nome *</label>
            <input
              className={INPUT_CLASS}
              value={draft.nome}
              onChange={(e) => updateDraft({ nome: e.target.value })}
              placeholder="Ex.: Lâmina Carmesim, Ritual de Éter Sombrio..."
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Categoria *</label>
            <select
              className={INPUT_CLASS}
              value={draft.categoria}
              onChange={(e) => updateDraft({ categoria: e.target.value })}
            >
              {preset.categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={LABEL_CLASS}>Subcategoria / Linhagem / Elemento</label>
            <input
              className={INPUT_CLASS}
              value={draft.subcategoria}
              onChange={(e) => updateDraft({ subcategoria: e.target.value })}
              placeholder="Ex.: Sangue, Taumaturgia, Arma Tática..."
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Nível / Círculo</label>
            <input
              className={INPUT_CLASS}
              value={draft.nivelOuCirculo}
              onChange={(e) => updateDraft({ nivelOuCirculo: e.target.value })}
              placeholder="Ex.: Nível 2, 3º Círculo..."
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Raridade / Categoria</label>
            <select
              className={INPUT_CLASS}
              value={draft.raridade}
              onChange={(e) => updateDraft({ raridade: e.target.value })}
            >
              {preset.rarities.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={LABEL_CLASS}>Ícone</label>
            <select
              className={INPUT_CLASS}
              value={draft.icone}
              onChange={(e) => updateDraft({ icone: e.target.value })}
            >
              {ICON_OPTIONS.map((ic) => (
                <option key={ic} value={ic}>
                  {ic}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={LABEL_CLASS}>URL da Imagem (opcional)</label>
            <input
              className={INPUT_CLASS}
              value={draft.imagemUrl}
              onChange={(e) => updateDraft({ imagemUrl: e.target.value })}
              placeholder="https://..."
            />
          </div>

          <div className="sm:col-span-2">
            <label className={LABEL_CLASS}>Pré-requisitos</label>
            <input
              className={INPUT_CLASS}
              value={draft.prerequisitos}
              onChange={(e) => updateDraft({ prerequisitos: e.target.value })}
              placeholder="Ex.: Ocultismo 2, Potência 1, NEX 25%..."
            />
          </div>

          <div className="sm:col-span-2">
            <label className={LABEL_CLASS}>Tags Personalizadas</label>
            <div className="flex gap-2">
              <input
                className={INPUT_CLASS}
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddTag();
                  }
                }}
                placeholder="Digite uma tag e pressione Enter"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="shrink-0 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium hover:bg-white/10"
              >
                Adicionar
              </button>
            </div>
            {draft.tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {draft.tags.map((t) => (
                  <span
                    key={t}
                    className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-xs"
                  >
                    {t}
                    <button
                      type="button"
                      onClick={() => updateDraft({ tags: draft.tags.filter((x) => x !== t) })}
                      className="text-[var(--color-muted)] hover:text-red-400"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="sm:col-span-2">
            <label className={LABEL_CLASS}>Descrição Rica & Efeitos Narrativos</label>
            <textarea
              rows={4}
              className={INPUT_CLASS}
              value={draft.descricao}
              onChange={(e) => updateDraft({ descricao: e.target.value })}
              placeholder="Descreva a lore, funcionamento completo e observações..."
            />
          </div>

          <div className="sm:col-span-2">
            <label className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-white/10 bg-black/30 px-3 py-2.5 text-xs text-[var(--color-text)]">
              <input
                type="checkbox"
                checked={draft.isVisibleToPlayers !== false}
                onChange={(e) => updateDraft({ isVisibleToPlayers: e.target.checked })}
                className="h-4 w-4 accent-[var(--color-primary)]"
              />
              <span>Visível para jogadores no Wizard de criação e Compêndio</span>
            </label>
          </div>
        </div>
      )}

      {/* ABA 2: TESTE E ROLAGEM */}
      {tab === "teste" && (
        <div className="space-y-4">
          <label className="flex items-center gap-2 text-sm font-medium text-[var(--color-text)]">
            <input
              type="checkbox"
              checked={draft.rolagem.exigeTeste}
              onChange={(e) =>
                updateDraft({
                  rolagem: { ...draft.rolagem, exigeTeste: e.target.checked },
                })
              }
            />
            Este item exige teste / rolagem de ataque
          </label>

          {draft.rolagem.exigeTeste && (
            <div className="grid grid-cols-1 gap-4 rounded-xl border border-white/10 bg-black/25 p-4 sm:grid-cols-2">
              <div>
                <label className={LABEL_CLASS}>Modo de Rolagem</label>
                <select
                  className={INPUT_CLASS}
                  value={draft.rolagem.modoRolagem}
                  onChange={(e) =>
                    updateDraft({
                      rolagem: { ...draft.rolagem, modoRolagem: e.target.value as RollMode },
                    })
                  }
                >
                  <option value="pool_v5">V5 (Parada d10 + Dados de Fome)</option>
                  <option value="pool_v20">V20 (Parada d10 vs Dificuldade)</option>
                  <option value="ordem_d20">Ordem Paranormal (Xd20 maior + bônus)</option>
                  <option value="formula">Fórmula Livre (ex.: 2d10+5)</option>
                </select>
              </div>

              <div>
                <label className={LABEL_CLASS}>Atributo Base</label>
                <select
                  className={INPUT_CLASS}
                  value={draft.rolagem.atributo}
                  onChange={(e) =>
                    updateDraft({
                      rolagem: { ...draft.rolagem, atributo: e.target.value },
                    })
                  }
                >
                  <option value="">Nenhum</option>
                  {preset.attributes.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={LABEL_CLASS}>Perícia</label>
                <select
                  className={INPUT_CLASS}
                  value={draft.rolagem.pericia}
                  onChange={(e) =>
                    updateDraft({
                      rolagem: { ...draft.rolagem, pericia: e.target.value },
                    })
                  }
                >
                  <option value="">Nenhuma</option>
                  {preset.skills.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className={LABEL_CLASS}>Bônus Fixo</label>
                <input
                  type="number"
                  className={INPUT_CLASS}
                  value={draft.rolagem.bonusFixo}
                  onChange={(e) =>
                    updateDraft({
                      rolagem: { ...draft.rolagem, bonusFixo: Number(e.target.value) || 0 },
                    })
                  }
                />
              </div>

              <div>
                <label className={LABEL_CLASS}>Fórmula Customizada (opcional)</label>
                <input
                  className={INPUT_CLASS}
                  value={draft.rolagem.formulaDados}
                  onChange={(e) =>
                    updateDraft({
                      rolagem: { ...draft.rolagem, formulaDados: e.target.value },
                    })
                  }
                  placeholder="Ex.: 2d10+5 ou 1d20+AGI+5"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={LABEL_CLASS}>Margem Crítico</label>
                  <input
                    type="number"
                    min={2}
                    max={20}
                    className={INPUT_CLASS}
                    value={draft.rolagem.margemCritico}
                    onChange={(e) =>
                      updateDraft({
                        rolagem: {
                          ...draft.rolagem,
                          margemCritico: Number(e.target.value) || 20,
                        },
                      })
                    }
                  />
                </div>
                <div>
                  <label className={LABEL_CLASS}>Multiplicador (×)</label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    className={INPUT_CLASS}
                    value={draft.rolagem.multiplicadorCritico}
                    onChange={(e) =>
                      updateDraft({
                        rolagem: {
                          ...draft.rolagem,
                          multiplicadorCritico: Number(e.target.value) || 2,
                        },
                      })
                    }
                  />
                </div>
              </div>
            </div>
          )}

          {/* Resistência do Alvo */}
          <div className="rounded-xl border border-white/10 bg-black/25 p-4 space-y-3">
            <label className="flex items-center gap-2 text-sm font-medium text-[var(--color-text)]">
              <input
                type="checkbox"
                checked={Boolean(draft.rolagem.resistencia?.habilitado)}
                onChange={(e) =>
                  updateDraft({
                    rolagem: {
                      ...draft.rolagem,
                      resistencia: {
                        habilitado: e.target.checked,
                        atributoOuPericia: draft.rolagem.resistencia?.atributoOuPericia ?? "Vontade",
                        dtModo: draft.rolagem.resistencia?.dtModo ?? "fixa",
                        dtValorOuFormula: draft.rolagem.resistencia?.dtValorOuFormula ?? "15",
                        efeitoSucesso:
                          draft.rolagem.resistencia?.efeitoSucesso ?? "Reduz pela metade",
                        efeitoFalha:
                          draft.rolagem.resistencia?.efeitoFalha ?? "Sofre efeito completo",
                      },
                    },
                  })
                }
              />
              Exige Teste de Resistência do Alvo
            </label>

            {draft.rolagem.resistencia?.habilitado && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className={LABEL_CLASS}>Atributo / Perícia do Alvo</label>
                  <input
                    className={INPUT_CLASS}
                    value={draft.rolagem.resistencia.atributoOuPericia}
                    onChange={(e) =>
                      updateDraft({
                        rolagem: {
                          ...draft.rolagem,
                          resistencia: {
                            ...draft.rolagem.resistencia!,
                            atributoOuPericia: e.target.value,
                          },
                        },
                      })
                    }
                    placeholder="Ex.: Vontade, Fortitude, Vigor + Determinação"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className={LABEL_CLASS}>Cálculo da DT</label>
                    <select
                      className={INPUT_CLASS}
                      value={draft.rolagem.resistencia.dtModo}
                      onChange={(e) =>
                        updateDraft({
                          rolagem: {
                            ...draft.rolagem,
                            resistencia: {
                              ...draft.rolagem.resistencia!,
                              dtModo: e.target.value as "fixa" | "automatica",
                            },
                          },
                        })
                      }
                    >
                      <option value="fixa">DT Fixa</option>
                      <option value="automatica">Automática (Ficha)</option>
                    </select>
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>Valor / Fórmula DT</label>
                    <input
                      className={INPUT_CLASS}
                      value={draft.rolagem.resistencia.dtValorOuFormula}
                      onChange={(e) =>
                        updateDraft({
                          rolagem: {
                            ...draft.rolagem,
                            resistencia: {
                              ...draft.rolagem.resistencia!,
                              dtValorOuFormula: e.target.value,
                            },
                          },
                        })
                      }
                      placeholder="Ex.: 15 ou 10+PRE+PE"
                    />
                  </div>
                </div>

                <div>
                  <label className={LABEL_CLASS}>Efeito em Sucesso</label>
                  <input
                    className={INPUT_CLASS}
                    value={draft.rolagem.resistencia.efeitoSucesso}
                    onChange={(e) =>
                      updateDraft({
                        rolagem: {
                          ...draft.rolagem,
                          resistencia: {
                            ...draft.rolagem.resistencia!,
                            efeitoSucesso: e.target.value,
                          },
                        },
                      })
                    }
                  />
                </div>

                <div>
                  <label className={LABEL_CLASS}>Efeito em Falha</label>
                  <input
                    className={INPUT_CLASS}
                    value={draft.rolagem.resistencia.efeitoFalha}
                    onChange={(e) =>
                      updateDraft({
                        rolagem: {
                          ...draft.rolagem,
                          resistencia: {
                            ...draft.rolagem.resistencia!,
                            efeitoFalha: e.target.value,
                          },
                        },
                      })
                    }
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ABA 3: DANO E CURA */}
      {tab === "dano" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[var(--color-muted)]">
              Adicione quantas instâncias de dano ou cura desejar (ex.: físico + elemental).
            </p>
            <button
              type="button"
              onClick={handleAddDamage}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--color-primary)]/20 px-3 py-1.5 text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary)]/30"
            >
              <Plus className="h-3.5 w-3.5" />
              Adicionar Dano/Cura
            </button>
          </div>

          {draft.instanciasDanoCura.length === 0 && (
            <div className="rounded-xl border border-dashed border-white/15 p-6 text-center text-xs text-[var(--color-muted)]">
              Nenhuma instância configurada. Clique em &ldquo;+ Adicionar Dano/Cura&rdquo;.
            </div>
          )}

          {draft.instanciasDanoCura.map((inst, idx) => {
            const check = validateDiceFormula(inst.formula);
            return (
              <div
                key={inst.id}
                className="rounded-xl border border-white/10 bg-black/30 p-3 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[var(--color-text)]">
                    Instância #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft({
                        instanciasDanoCura: draft.instanciasDanoCura.filter(
                          (x) => x.id !== inst.id
                        ),
                      })
                    }
                    className="text-red-400 hover:text-red-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className={LABEL_CLASS}>Tipo</label>
                    <select
                      className={INPUT_CLASS}
                      value={inst.tipoInstancia}
                      onChange={(e) =>
                        updateDraft({
                          instanciasDanoCura: draft.instanciasDanoCura.map((x) =>
                            x.id === inst.id
                              ? { ...x, tipoInstancia: e.target.value as "dano" | "cura" }
                              : x
                          ),
                        })
                      }
                    >
                      <option value="dano">Dano</option>
                      <option value="cura">Cura</option>
                    </select>
                  </div>

                  <div>
                    <label className={LABEL_CLASS}>Fórmula de Dados *</label>
                    <input
                      className={cn(INPUT_CLASS, !check.valid && "border-red-500")}
                      value={inst.formula}
                      onChange={(e) =>
                        updateDraft({
                          instanciasDanoCura: draft.instanciasDanoCura.map((x) =>
                            x.id === inst.id ? { ...x, formula: e.target.value } : x
                          ),
                        })
                      }
                      placeholder="Ex.: 2d8+FOR, 3d6"
                    />
                    {!check.valid && (
                      <p className="mt-1 text-[11px] text-red-400">{check.error}</p>
                    )}
                  </div>

                  <div>
                    <label className={LABEL_CLASS}>Tipo de Dano / Recurso</label>
                    <select
                      className={INPUT_CLASS}
                      value={inst.tipoDano}
                      onChange={(e) =>
                        updateDraft({
                          instanciasDanoCura: draft.instanciasDanoCura.map((x) =>
                            x.id === inst.id ? { ...x, tipoDano: e.target.value } : x
                          ),
                        })
                      }
                    >
                      {preset.damageTypes.map((dt) => (
                        <option key={dt} value={dt}>
                          {dt}
                        </option>
                      ))}
                      <option value="PV">PV (Cura)</option>
                      <option value="Sanidade">Sanidade</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <label className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={inst.ignoraResistencia}
                      onChange={(e) =>
                        updateDraft({
                          instanciasDanoCura: draft.instanciasDanoCura.map((x) =>
                            x.id === inst.id ? { ...x, ignoraResistencia: e.target.checked } : x
                          ),
                        })
                      }
                    />
                    Ignora Resistência / Armadura
                  </label>

                  <label className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={inst.multiplicaCritico}
                      onChange={(e) =>
                        updateDraft({
                          instanciasDanoCura: draft.instanciasDanoCura.map((x) =>
                            x.id === inst.id ? { ...x, multiplicaCritico: e.target.checked } : x
                          ),
                        })
                      }
                    />
                    Multiplica no Crítico
                  </label>

                  <div>
                    <input
                      className={INPUT_CLASS}
                      value={inst.escalonamento}
                      onChange={(e) =>
                        updateDraft({
                          instanciasDanoCura: draft.instanciasDanoCura.map((x) =>
                            x.id === inst.id ? { ...x, escalonamento: e.target.value } : x
                          ),
                        })
                      }
                      placeholder="Escalonamento (ex.: +1d6 por +2 PE)"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ABA 4: CUSTOS E EXECUÇÃO */}
      {tab === "custos" && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className={LABEL_CLASS}>Tipo de Ação / Execução</label>
              <select
                className={INPUT_CLASS}
                value={draft.acao}
                onChange={(e) => updateDraft({ acao: e.target.value as ActionType })}
              >
                {ACTION_LABELS.map((a) => (
                  <option key={a.value} value={a.value}>
                    {a.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={LABEL_CLASS}>Usos por Cena / Descanso</label>
              <input
                className={INPUT_CLASS}
                value={draft.usosPorCenaOuDescanso}
                onChange={(e) => updateDraft({ usosPorCenaOuDescanso: e.target.value })}
                placeholder="Ex.: 1x por cena, Ilimitado, 3 cargas..."
              />
            </div>

            <div>
              <label className={LABEL_CLASS}>Alcance</label>
              <input
                className={INPUT_CLASS}
                value={draft.alcance}
                onChange={(e) => updateDraft({ alcance: e.target.value })}
                placeholder="Ex.: Pessoal, Toque, Curto (9m)..."
              />
            </div>

            <div>
              <label className={LABEL_CLASS}>Alvo ou Área</label>
              <input
                className={INPUT_CLASS}
                value={draft.alvoOuArea}
                onChange={(e) => updateDraft({ alvoOuArea: e.target.value })}
                placeholder="Ex.: 1 ser, Esfera de 6m de raio..."
              />
            </div>

            <div className="sm:col-span-2">
              <label className={LABEL_CLASS}>Duração</label>
              <input
                className={INPUT_CLASS}
                value={draft.duracao}
                onChange={(e) => updateDraft({ duracao: e.target.value })}
                placeholder="Ex.: Instantânea, Cena, Sustentada, 1 turno..."
              />
            </div>
          </div>

          <div className="space-y-2 border-t border-white/10 pt-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-[var(--color-text)]">
                Custos Configuráveis
              </span>
              <button
                type="button"
                onClick={handleAddCost}
                className="inline-flex items-center gap-1 rounded-lg bg-[var(--color-primary)]/20 px-3 py-1.5 text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary)]/30"
              >
                <Plus className="h-3.5 w-3.5" />
                Adicionar Custo
              </button>
            </div>

            {draft.custos.map((c) => (
              <div
                key={c.id}
                className="grid grid-cols-1 gap-2 rounded-lg border border-white/10 bg-black/30 p-2.5 sm:grid-cols-4"
              >
                <select
                  className={INPUT_CLASS}
                  value={c.recurso}
                  onChange={(e) =>
                    updateDraft({
                      custos: draft.custos.map((x) =>
                        x.id === c.id ? { ...x, recurso: e.target.value } : x
                      ),
                    })
                  }
                >
                  {preset.costResources.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={0}
                  className={INPUT_CLASS}
                  value={c.quantidade}
                  onChange={(e) =>
                    updateDraft({
                      custos: draft.custos.map((x) =>
                        x.id === c.id ? { ...x, quantidade: Number(e.target.value) || 0 } : x
                      ),
                    })
                  }
                />
                <select
                  className={INPUT_CLASS}
                  value={c.porUsoOuTurno}
                  onChange={(e) =>
                    updateDraft({
                      custos: draft.custos.map((x) =>
                        x.id === c.id
                          ? { ...x, porUsoOuTurno: e.target.value as "uso" | "turno" | "cena" }
                          : x
                      ),
                    })
                  }
                >
                  <option value="uso">Por uso</option>
                  <option value="turno">Por turno</option>
                  <option value="cena">Por cena</option>
                </select>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft({ custos: draft.custos.filter((x) => x.id !== c.id) })
                  }
                  className="inline-flex items-center justify-center rounded-lg border border-red-500/20 text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ABA 5: EFEITOS E MODIFICADORES */}
      {tab === "efeitos" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[var(--color-muted)]">
              Buffs, debuffs, resistências e condições aplicados quando ativo ou equipado.
            </p>
            <button
              type="button"
              onClick={handleAddModifier}
              className="inline-flex items-center gap-1 rounded-lg bg-[var(--color-primary)]/20 px-3 py-1.5 text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary)]/30"
            >
              <Plus className="h-3.5 w-3.5" />
              Adicionar Modificador
            </button>
          </div>

          {draft.modificadores.length === 0 && (
            <div className="rounded-xl border border-dashed border-white/15 p-6 text-center text-xs text-[var(--color-muted)]">
              Nenhum modificador configurado.
            </div>
          )}

          {draft.modificadores.map((m) => (
            <div
              key={m.id}
              className="grid grid-cols-1 gap-2 rounded-xl border border-white/10 bg-black/30 p-3 sm:grid-cols-5"
            >
              <select
                className={INPUT_CLASS}
                value={m.alvoTipo}
                onChange={(e) =>
                  updateDraft({
                    modificadores: draft.modificadores.map((x) =>
                      x.id === m.id
                        ? {
                            ...x,
                            alvoTipo: e.target.value as ItemModifier["alvoTipo"],
                          }
                        : x
                    ),
                  })
                }
              >
                <option value="atributo">Atributo</option>
                <option value="pericia">Perícia</option>
                <option value="defesa">Defesa</option>
                <option value="resistencia_dano">Resistência a Dano</option>
                <option value="condicao">Condição / Status</option>
              </select>

              <input
                className={INPUT_CLASS}
                value={m.alvo}
                onChange={(e) =>
                  updateDraft({
                    modificadores: draft.modificadores.map((x) =>
                      x.id === m.id ? { ...x, alvo: e.target.value } : x
                    ),
                  })
                }
                placeholder="Alvo (ex.: Luta, Fogo, Defesa)"
              />

              <input
                className={INPUT_CLASS}
                value={m.valorOuCondicao}
                onChange={(e) =>
                  updateDraft({
                    modificadores: draft.modificadores.map((x) =>
                      x.id === m.id ? { ...x, valorOuCondicao: e.target.value } : x
                    ),
                  })
                }
                placeholder="Valor (ex.: +2, 10, Abalado)"
              />

              <select
                className={INPUT_CLASS}
                value={m.ativoQuando}
                onChange={(e) =>
                  updateDraft({
                    modificadores: draft.modificadores.map((x) =>
                      x.id === m.id
                        ? { ...x, ativoQuando: e.target.value as ItemModifier["ativoQuando"] }
                        : x
                    ),
                  })
                }
              >
                <option value="ativo">Quando Ativo</option>
                <option value="equipado">Quando Equipado</option>
                <option value="sempre">Sempre (Passivo)</option>
              </select>

              <button
                type="button"
                onClick={() =>
                  updateDraft({
                    modificadores: draft.modificadores.filter((x) => x.id !== m.id),
                  })
                }
                className="inline-flex items-center justify-center rounded-lg border border-red-500/20 text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}
