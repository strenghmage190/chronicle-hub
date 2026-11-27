"use client";

import { Dices, Droplet, EyeOff, Flame, Lock, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/ui/ToastProvider";
import type { DiceRollRequest } from "@/lib/dice/dispatch";
import {
  rollGenericDice,
  rollOrdemCheck,
  rollV20Pool,
  rollV5Pool,
  rollV5RouseCheck,
} from "@/lib/dice/engine";
import { formatFirebaseError } from "@/lib/firebase/auth";
import {
  deleteDiceLog,
  deleteSecretDiceLog,
  logDiceRoll,
  logSecretDiceRoll,
  subscribeSecretDiceLogs,
} from "@/lib/firebase/dice";
import { isCampaignStoryteller } from "@/lib/systems/permissions";
import { cn } from "@/lib/utils";
import type { Campaign, CampaignMember, DiceLogEntry } from "@/lib/v5/types";

export interface QueuedDiceRollRequest {
  seq: number;
  detail: DiceRollRequest;
}

interface DiceDrawerPanelProps {
  campaign: Campaign;
  member: CampaignMember;
  logs: DiceLogEntry[];
  rollRequest: QueuedDiceRollRequest | null;
  onClose: () => void;
}

export function DiceDrawerPanel({
  campaign,
  member,
  logs,
  rollRequest,
  onClose,
}: DiceDrawerPanelProps) {
  const { user } = useAuth();
  const { pushToast } = useToast();

  const [secretLogs, setSecretLogs] = useState<DiceLogEntry[]>([]);
  const [secretRoll, setSecretRoll] = useState(false);
  const [rolling, setRolling] = useState(false);

  const system = campaign.system ?? "vtm_v5";
  const isStoryteller = isCampaignStoryteller(campaign, member, user?.uid);

  // V5 controls
  const [v5Label, setV5Label] = useState("Teste de Atributo + Perícia");
  const [v5Pool, setV5Pool] = useState(5);
  const [v5Hunger, setV5Hunger] = useState(1);
  const [v5Diff, setV5Diff] = useState(2);

  // V20 controls
  const [v20Label, setV20Label] = useState("Teste de Atributo + Habilidade");
  const [v20Pool, setV20Pool] = useState(6);
  const [v20Diff, setV20Diff] = useState(6);
  const [v20Specialty, setV20Specialty] = useState(false);

  // Ordem Paranormal controls
  const [ordemLabel, setOrdemLabel] = useState("Teste de Perícia");
  const [ordemAttr, setOrdemAttr] = useState(2);
  const [ordemBonus, setOrdemBonus] = useState(5);

  // Generic / Damage controls
  const [genLabel, setGenLabel] = useState("Rolagem Livre");
  const [genCount, setGenCount] = useState(1);
  const [genSides, setGenSides] = useState(20);
  const [genMod, setGenMod] = useState(0);

  useEffect(() => {
    if (!isStoryteller) {
      setSecretLogs([]);
      return;
    }
    return subscribeSecretDiceLogs(campaign.id, setSecretLogs, () => {});
  }, [campaign.id, isStoryteller]);

  useEffect(() => {
    if (!rollRequest) return;
    const { detail } = rollRequest;
    if (detail.v5Pool !== undefined) setV5Pool(Math.max(1, detail.v5Pool));
    if (detail.v5Hunger !== undefined) setV5Hunger(Math.max(0, Math.min(5, detail.v5Hunger)));
    if (detail.v20Pool !== undefined) setV20Pool(Math.max(1, detail.v20Pool));
    if (detail.v20Diff !== undefined) setV20Diff(Math.max(2, Math.min(10, detail.v20Diff)));
    if (detail.ordemAttr !== undefined) setOrdemAttr(Math.max(0, detail.ordemAttr));
    if (detail.ordemBonus !== undefined) setOrdemBonus(detail.ordemBonus);
    if (detail.genCount !== undefined) setGenCount(Math.max(1, detail.genCount));
    if (detail.genSides !== undefined) setGenSides(Math.max(2, detail.genSides));
    if (detail.genMod !== undefined) setGenMod(detail.genMod);
    if (system === "vtm_v5") setV5Label(detail.label);
    else if (system === "vtm_v20") setV20Label(detail.label);
    else if (system === "ordem_paranormal") setOrdemLabel(detail.label);
    else setGenLabel(detail.label);
  }, [rollRequest, system]);

  const combinedLogs = useMemo(() => {
    if (secretLogs.length === 0) return logs;
    const stamp = (v: unknown) => {
      const ts = v as { toMillis?: () => number; seconds?: number } | null | undefined;
      if (ts && typeof ts.toMillis === "function") return ts.toMillis();
      if (ts && typeof ts.seconds === "number") return ts.seconds * 1000;
      return 0;
    };
    return [...logs, ...secretLogs].sort((a, b) => stamp(b.createdAt) - stamp(a.createdAt));
  }, [logs, secretLogs]);

  const rollerName = member.displayName || user?.displayName || "Mesa";
  const saveRoll = (input: Parameters<typeof logDiceRoll>[1]) =>
    isStoryteller && secretRoll
      ? logSecretDiceRoll(campaign.id, input)
      : logDiceRoll(campaign.id, input);

  const handleRollV5 = async () => {
    if (!user) return;
    setRolling(true);
    try {
      const res = rollV5Pool(v5Pool, v5Hunger, v5Diff);
      await saveRoll({
        rollerUid: user.uid,
        rollerName,
        system: "vtm_v5",
        rollType: "v5_pool",
        label: v5Label.trim() || `Parada ${v5Pool}d10`,
        summary: res.summary,
        details: {
          normalDice: res.normalDice,
          hungerDice: res.hungerDice,
          successes: res.successes,
          difficulty: res.difficulty,
        },
        outcome: res.outcome,
      });
    } catch (err) {
      pushToast({
        title: "Erro ao rolar dados",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setRolling(false);
    }
  };

  const handleRouseCheck = async () => {
    if (!user) return;
    setRolling(true);
    try {
      const res = rollV5RouseCheck();
      await saveRoll({
        rollerUid: user.uid,
        rollerName,
        system: "vtm_v5",
        rollType: "v5_rouse",
        label: "Teste de Sangue (Rouse Check)",
        summary: res.summary,
        details: { die: res.die, passed: res.passed },
        outcome: res.passed ? "success" : "failure",
      });
    } catch (err) {
      pushToast({
        title: "Erro ao rolar Teste de Sangue",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setRolling(false);
    }
  };

  const handleRollV20 = async () => {
    if (!user) return;
    setRolling(true);
    try {
      const res = rollV20Pool(v20Pool, v20Diff, v20Specialty);
      await saveRoll({
        rollerUid: user.uid,
        rollerName,
        system: "vtm_v20",
        rollType: "v20_pool",
        label: v20Label.trim() || `Parada ${v20Pool}d10 (Dif ${v20Diff})`,
        summary: res.summary,
        details: {
          dice: res.dice,
          difficulty: res.difficulty,
          successes: res.successes,
          ones: res.ones,
          specialty: res.specialty,
        },
        outcome: res.outcome,
      });
    } catch (err) {
      pushToast({
        title: "Erro ao rolar dados",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setRolling(false);
    }
  };

  const handleRollOrdem = async () => {
    if (!user) return;
    setRolling(true);
    try {
      const res = rollOrdemCheck(ordemAttr, ordemBonus);
      await saveRoll({
        rollerUid: user.uid,
        rollerName,
        system: "ordem_paranormal",
        rollType: "ordem_check",
        label: ordemLabel.trim() || `${ordemAttr}d20 + ${ordemBonus}`,
        summary: res.summary,
        details: {
          dice: res.dice,
          chosen: res.chosen,
          bonus: res.bonus,
          total: res.total,
        },
        outcome: res.outcome,
      });
    } catch (err) {
      pushToast({
        title: "Erro ao rolar teste",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setRolling(false);
    }
  };

  const handleRollGeneric = async (
    customCount?: number,
    customSides?: number,
    customMod?: number,
    customLabel?: string
  ) => {
    if (!user) return;
    setRolling(true);
    try {
      const c = customCount ?? genCount;
      const s = customSides ?? genSides;
      const m = customMod ?? genMod;
      const res = rollGenericDice(c, s, m);
      await saveRoll({
        rollerUid: user.uid,
        rollerName,
        system,
        rollType: "generic",
        label: customLabel ?? (genLabel.trim() || `${c}d${s}`),
        summary: res.summary,
        details: { dice: res.dice, sides: res.sides, modifier: res.modifier, total: res.total },
        outcome: "normal",
      });
    } catch (err) {
      pushToast({
        title: "Erro ao rolar dados",
        description: formatFirebaseError(err),
        variant: "error",
      });
    } finally {
      setRolling(false);
    }
  };

  const handleDeleteLog = async (entry: DiceLogEntry) => {
    if (!isStoryteller) return;
    try {
      if (entry.isSecret) {
        await deleteSecretDiceLog(campaign.id, entry.id);
      } else {
        await deleteDiceLog(campaign.id, entry.id);
      }
    } catch (err) {
      pushToast({
        title: "Erro ao remover rolagem",
        description: formatFirebaseError(err),
        variant: "error",
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="flex h-full w-full max-w-md flex-col border-l border-[var(--border)] bg-[var(--bg-sidebar)] shadow-2xl backdrop-blur-xl">
        <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-3.5">
          <div className="flex items-center gap-2">
            <Dices className="h-5 w-5 text-[var(--accent-muted)]" strokeWidth={1.75} />
            <h2 className="font-display text-base font-semibold text-[var(--text-primary)]">
              Rolador & Feed em Tempo Real
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] transition hover:bg-[var(--bg-surface-elevated)] hover:text-[var(--text-primary)]"
            aria-label="Fechar rolador de dados"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 border-b border-[var(--border)] p-4">
          {isStoryteller ? (
            <label className="flex cursor-pointer items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/75 px-3 py-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-secondary)]">
                <EyeOff className="h-3.5 w-3.5 text-amber-400" />
                Rolagem secreta (só o Mestre vê)
              </span>
              <input
                type="checkbox"
                checked={secretRoll}
                onChange={(e) => setSecretRoll(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
            </label>
          ) : null}
          {system === "vtm_v5" ? (
            <div className="space-y-3">
              <input
                type="text"
                value={v5Label}
                onChange={(e) => setV5Label(e.target.value)}
                placeholder="Nome do teste (ex.: Destreza + Furtividade)"
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-xs text-zinc-100"
              />
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-2 text-center">
                  <label className="text-[10px] text-zinc-400 uppercase">Parada (d10)</label>
                  <input
                    type="number"
                    min={1}
                    max={25}
                    value={v5Pool}
                    onChange={(e) => setV5Pool(Math.max(1, Number(e.target.value) || 1))}
                    className="font-mono-num mt-0.5 w-full bg-transparent text-center text-base font-bold text-white"
                  />
                </div>
                <div className="rounded-xl border border-red-900/50 bg-[#0d0d0d] p-2 text-center">
                  <label className="text-[10px] text-red-400 uppercase">Fome (0–5)</label>
                  <input
                    type="number"
                    min={0}
                    max={5}
                    value={v5Hunger}
                    onChange={(e) =>
                      setV5Hunger(Math.max(0, Math.min(5, Number(e.target.value) || 0)))
                    }
                    className="font-mono-num mt-0.5 w-full bg-transparent text-center text-base font-bold text-red-400"
                  />
                </div>
                <div className="rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-2 text-center">
                  <label className="text-[10px] text-zinc-400 uppercase">Dificuldade</label>
                  <input
                    type="number"
                    min={1}
                    max={12}
                    value={v5Diff}
                    onChange={(e) => setV5Diff(Math.max(1, Number(e.target.value) || 1))}
                    className="font-mono-num mt-0.5 w-full bg-transparent text-center text-base font-bold text-white"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={rolling}
                  onClick={handleRollV5}
                  className="btn-accent flex-1 rounded-xl py-2.5 text-xs font-bold"
                >
                  Rolar {v5Pool}d10 ({Math.min(v5Pool, v5Hunger)} Fome)
                </button>
                <button
                  type="button"
                  disabled={rolling}
                  onClick={handleRouseCheck}
                  className="inline-flex items-center gap-1 rounded-xl border border-red-800/60 bg-red-950/60 px-3 py-2.5 text-xs font-semibold text-red-200 hover:bg-red-900/70"
                >
                  <Droplet className="h-3.5 w-3.5" /> Sangue
                </button>
              </div>
            </div>
          ) : system === "vtm_v20" ? (
            <div className="space-y-3">
              <input
                type="text"
                value={v20Label}
                onChange={(e) => setV20Label(e.target.value)}
                placeholder="Nome do teste (ex.: Destreza + Furtividade)"
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-xs text-zinc-100"
              />
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-2 text-center">
                  <label className="text-[10px] text-zinc-400 uppercase">Parada (d10)</label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={v20Pool}
                    onChange={(e) => setV20Pool(Math.max(1, Number(e.target.value) || 1))}
                    className="font-mono-num mt-0.5 w-full bg-transparent text-center text-base font-bold text-white"
                  />
                </div>
                <div className="rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-2 text-center">
                  <label className="text-[10px] text-zinc-400 uppercase">Dificuldade (2–10)</label>
                  <input
                    type="number"
                    min={2}
                    max={10}
                    value={v20Diff}
                    onChange={(e) =>
                      setV20Diff(Math.max(2, Math.min(10, Number(e.target.value) || 6)))
                    }
                    className="font-mono-num mt-0.5 w-full bg-transparent text-center text-base font-bold text-amber-300"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs text-zinc-300">
                <input
                  type="checkbox"
                  checked={v20Specialty}
                  onChange={(e) => setV20Specialty(e.target.checked)}
                  className="h-4 w-4"
                />
                Especialização ativa (10 conta 2 sucessos)
              </label>
              <button
                type="button"
                disabled={rolling}
                onClick={handleRollV20}
                className="btn-accent w-full rounded-xl py-2.5 text-xs font-bold"
              >
                Rolar {v20Pool}d10 (Dif {v20Diff})
              </button>
            </div>
          ) : system === "ordem_paranormal" ? (
            <div className="space-y-3">
              <input
                type="text"
                value={ordemLabel}
                onChange={(e) => setOrdemLabel(e.target.value)}
                placeholder="Ex.: Investigação, Pontaria, Ocultismo..."
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-xs text-zinc-100"
              />
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-2 text-center">
                  <label className="text-[10px] text-cyan-400 uppercase">
                    Dados Atributo (d20)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={8}
                    value={ordemAttr}
                    onChange={(e) =>
                      setOrdemAttr(Math.max(0, Math.min(8, Number(e.target.value) || 0)))
                    }
                    className="font-mono-num mt-0.5 w-full bg-transparent text-center text-base font-bold text-cyan-300"
                  />
                </div>
                <div className="rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-2 text-center">
                  <label className="text-[10px] text-zinc-400 uppercase">
                    Bônus Perícia
                  </label>
                  <select
                    value={ordemBonus}
                    onChange={(e) => setOrdemBonus(Number(e.target.value))}
                    className="font-mono-num mt-0.5 w-full bg-transparent text-center text-sm font-bold text-white"
                  >
                    <option value={0}>+0 (Destreinado)</option>
                    <option value={5}>+5 (Treinado)</option>
                    <option value={10}>+10 (Veterano)</option>
                    <option value={15}>+15 (Expert)</option>
                  </select>
                </div>
              </div>
              <button
                type="button"
                disabled={rolling}
                onClick={handleRollOrdem}
                className="btn-accent w-full rounded-xl py-2.5 text-xs font-bold"
              >
                Rolar {ordemAttr <= 0 ? "2d20 (menor)" : `${ordemAttr}d20 (maior)`} +{" "}
                {ordemBonus}
              </button>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {[4, 6, 8, 10, 12, 100].map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={rolling}
                    onClick={() => handleRollGeneric(1, s, 0, `Dano / Rolagem 1d${s}`)}
                    className="font-mono-num rounded-lg border border-[#2a2a2e] bg-[#0d0d0d] px-2.5 py-1 text-[11px] text-zinc-300 hover:border-cyan-600"
                  >
                    1d{s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <input
                type="text"
                value={genLabel}
                onChange={(e) => setGenLabel(e.target.value)}
                placeholder="Nome do teste..."
                className="w-full rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] px-3 py-2 text-xs text-zinc-100"
              />
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-2 text-center">
                  <label className="text-[10px] text-zinc-400 uppercase">Qtd</label>
                  <input
                    type="number"
                    min={1}
                    max={30}
                    value={genCount}
                    onChange={(e) => setGenCount(Math.max(1, Number(e.target.value) || 1))}
                    className="font-mono-num mt-0.5 w-full bg-transparent text-center text-base font-bold text-white"
                  />
                </div>
                <div className="rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-2 text-center">
                  <label className="text-[10px] text-zinc-400 uppercase">Dado</label>
                  <select
                    value={genSides}
                    onChange={(e) => setGenSides(Number(e.target.value))}
                    className="font-mono-num mt-0.5 w-full bg-transparent text-center text-sm font-bold text-white"
                  >
                    {[4, 6, 8, 10, 12, 20, 100].map((s) => (
                      <option key={s} value={s}>
                        d{s}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="rounded-xl border border-[#2a2a2e] bg-[#0d0d0d] p-2 text-center">
                  <label className="text-[10px] text-zinc-400 uppercase">Mod</label>
                  <input
                    type="number"
                    value={genMod}
                    onChange={(e) => setGenMod(Number(e.target.value) || 0)}
                    className="font-mono-num mt-0.5 w-full bg-transparent text-center text-base font-bold text-white"
                  />
                </div>
              </div>
              <button
                type="button"
                disabled={rolling}
                onClick={() => handleRollGeneric()}
                className="btn-accent w-full rounded-xl py-2.5 text-xs font-bold"
              >
                Rolar {genCount}d{genSides}
                {genMod !== 0 ? (genMod > 0 ? ` + ${genMod}` : ` - ${Math.abs(genMod)}`) : ""}
              </button>
            </div>
          )}
        </div>

        {/* Live Feed */}
        <div className="flex-1 space-y-2 overflow-y-auto p-4">
          {combinedLogs.length === 0 ? (
            <p className="py-8 text-center text-xs text-zinc-500">
              Nenhuma rolagem registrada nesta sessão ainda.
            </p>
          ) : (
            combinedLogs.map((entry) => {
              const normalDice = Array.isArray(entry.details?.normalDice)
                ? (entry.details.normalDice as number[])
                : null;
              const hungerDice = Array.isArray(entry.details?.hungerDice)
                ? (entry.details.hungerDice as number[])
                : null;
              const v20Dice =
                entry.rollType === "v20_pool" && Array.isArray(entry.details?.dice)
                  ? (entry.details.dice as number[])
                  : null;
              const v20Target =
                typeof entry.details?.difficulty === "number" ? entry.details.difficulty : 6;

              const isMessy = entry.outcome === "messy_critical";
              const isBestial =
                entry.outcome === "bestial_failure" || entry.outcome === "botch";

              return (
                <div
                  key={entry.id}
                  className={cn(
                    "space-y-1.5 rounded-xl border bg-[#161618] p-3",
                    isMessy || isBestial
                      ? "border-red-700/70 bg-red-950/20"
                      : entry.outcome === "critical"
                        ? "border-amber-600/60"
                        : "border-[#2a2a2e]"
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-zinc-100">
                        <span>{entry.rollerName}</span>
                        <span className="font-normal text-zinc-400">· {entry.label}</span>
                        {entry.isSecret ? (
                          <span className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-950/60 px-1.5 py-0.5 text-[10px] font-medium text-amber-200">
                            <Lock className="h-2.5 w-2.5" /> Secreta
                          </span>
                        ) : null}
                      </p>
                      <p className="font-mono-num mt-0.5 text-xs font-medium text-zinc-200">
                        {(isMessy || isBestial) && (
                          <Flame className="mr-1 inline h-3.5 w-3.5 text-red-400" />
                        )}
                        {entry.summary}
                      </p>
                    </div>
                    {isStoryteller ? (
                      <button
                        type="button"
                        onClick={() => void handleDeleteLog(entry)}
                        className="text-zinc-600 hover:text-red-400"
                        title="Remover do log"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    ) : null}
                  </div>

                  {normalDice || hungerDice ? (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {(normalDice ?? []).map((d, i) => (
                        <span
                          key={`n-${i}`}
                          className={cn(
                            "font-mono-num inline-flex h-6 w-6 items-center justify-center rounded border text-[11px] font-bold",
                            d === 10
                              ? "border-amber-400 bg-amber-950/60 text-amber-200"
                              : d >= 6
                                ? "border-zinc-400 bg-zinc-800 text-white"
                                : "border-[#2a2a2e] bg-[#0d0d0d] text-zinc-500"
                          )}
                        >
                          {d}
                        </span>
                      ))}
                      {(hungerDice ?? []).map((d, i) => (
                        <span
                          key={`h-${i}`}
                          className={cn(
                            "font-mono-num inline-flex h-6 w-6 items-center justify-center rounded border text-[11px] font-bold",
                            d === 10
                              ? "border-red-400 bg-red-600 text-white"
                              : d === 1
                                ? "border-red-500 bg-red-950 text-red-300"
                                : d >= 6
                                  ? "border-red-700 bg-[#8a0303] text-white"
                                  : "border-red-900/60 bg-red-950/40 text-red-400"
                          )}
                          title="Dado de Fome"
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  ) : v20Dice ? (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {v20Dice.map((d, i) => (
                        <span
                          key={`v20-${i}`}
                          className={cn(
                            "font-mono-num inline-flex h-6 w-6 items-center justify-center rounded border text-[11px] font-bold",
                            d === 10
                              ? "border-amber-400 bg-amber-950/60 text-amber-200"
                              : d === 1
                                ? "border-red-600 bg-red-950/60 text-red-300"
                                : d >= v20Target
                                  ? "border-zinc-400 bg-zinc-800 text-white"
                                  : "border-[#2a2a2e] bg-[#0d0d0d] text-zinc-500"
                          )}
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
