"use client";

import { Timestamp } from "firebase/firestore";
import { useEffect, useRef, useState } from "react";
import {
  beyondersMastery,
  evaluateBeyonders,
  rollBeyondersPool,
  rerollBeyondersDice,
  selectBeyondersDie,
  type BeyondersDie,
} from "@/lib/dice/engine";
import { useActiveCharacter } from "@/lib/dice/activeCharacter";
import { logDiceRoll, logSecretDiceRoll, subscribeSecretDiceLogs } from "@/lib/firebase/dice";
import { payBeyondersRoll, recordBeyondersClue } from "@/lib/firebase/beyondersDice";
import { BEYONDERS_TAROT_DECK, getPathwaySymbolSrc } from "@/lib/systems/beyondersAssets";
import { isCampaignStoryteller } from "@/lib/systems/permissions";
import type { DiceLogEntry } from "@/lib/v5/types";
import { DiceFace } from "./DiceFace";
import { TarotOracle } from "./TarotOracle";
import type { DiceDrawerPanelProps } from "./DiceDrawerPanel";

function Quantity({
  label,
  value,
  change,
  min = 0,
  max = 30,
}: {
  label: string;
  value: number;
  change: (n: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <label>
      {label}
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        onChange={(e) => change(Math.max(min, Math.min(max, Math.trunc(Number(e.target.value) || 0))))}
      />
    </label>
  );
}
function HistoryEntry({ entry }: { entry: DiceLogEntry }) {
  const raw = entry.details?.dice;
  return (
    <li className="border-t border-amber-200/15 py-3">
      <strong>
        {entry.isSecret ? "Secreta · " : ""}
        {entry.label}
      </strong>
      <p className="text-xs text-slate-300">
        {entry.rollerName} · {entry.summary}
      </p>
      {Array.isArray(raw) && (
        <div className="mt-1 flex flex-wrap gap-1">
          {raw.map(
            (d, i) =>
              typeof d?.value === "number" && (
                <DiceFace
                  key={i}
                  value={d.value}
                  size="sm"
                  kind={d.sides === 12 ? "beyonders-arcane" : "beyonders"}
                />
              ),
          )}
        </div>
      )}
      <span className="destiny-badge">{entry.outcome}</span>
    </li>
  );
}

export function BeyondersDiceTray(props: DiceDrawerPanelProps) {
  const active = useActiveCharacter();
  const linked =
    !props.rollRequest?.detail.npcRoll && active?.campaignId === props.campaign.id && active.system === "beyonders"
      ? active
      : null;
  return <Tray key={linked?.id ?? "free"} {...props} linked={linked} />;
}
function Tray({
  campaign,
  member,
  logs,
  rollRequest,
  onClose,
  linked,
}: DiceDrawerPanelProps & { linked: ReturnType<typeof useActiveCharacter> }) {
  const ctx = linked?.beyonders;
  const req = rollRequest?.detail;
  const gm = isCampaignStoryteller(campaign, member, member.uid);
  const [tab, setTab] = useState("dice");
  const [secret, setSecret] = useState(Boolean(gm && (req?.secret ?? ctx?.secret)));
  const [hiddenLogs, setHiddenLogs] = useState<DiceLogEntry[]>([]);
  const [label, setLabel] = useState(req?.label ?? "Teste narrativo");
  const [attr, setAttr] = useState(req?.beyondersAttribute ?? ctx?.attrs[0]?.value ?? 2);
  const [skill, setSkill] = useState(req?.beyondersSkill ?? 0);
  const [attrKey, setAttrKey] = useState(
    req?.attributeKey ?? (req?.beyondersAttribute !== undefined ? "" : (ctx?.attrs[0]?.key ?? "")),
  );
  const [skillKey, setSkillKey] = useState(req?.skillKey ?? "");
  const [mod, setMod] = useState(req?.beyondersModifier ?? 0);
  const [difficulty, setDifficulty] = useState(1);
  const [sequence, setSequence] = useState(ctx?.sequence ?? 9);
  const [buffs, setBuffs] = useState<string[]>([]);
  const appliedBuffs = (req?.beyondersBuffs ?? []).filter((b) => buffs.includes(b.id));
  const [power, setPower] = useState(false);
  const [analysis, setAnalysis] = useState(false);
  const [extraSuccess, setExtraSuccess] = useState(0);
  const [mitigation, setMitigation] = useState(0);
  const [advantages, setAdvantages] = useState(0);
  const [pe, setPe] = useState(0);
  const [reserve, setReserve] = useState(
    ctx?.reserves.find((s) => s.key === req?.skillKey)?.key ?? ctx?.reserves[0]?.key ?? "",
  );
  const [dice, setDice] = useState<BeyondersDie[]>([]);
  const [cost, setCost] = useState({ pe: 0, whispers: 0, willpower: 0 });
  const [rerollIds, setRerollIds] = useState<string[] | null>(null);
  const [rerolled, setRerolled] = useState(false);
  const [verdict, setVerdict] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const limit = beyondersMastery(ctx?.sequence ?? sequence);
  const base = evaluateBeyonders(dice);
  const result = {
    ...base,
    sucessos: base.sucessos + extraSuccess,
    corrupcao: base.corrupcao + (ctx?.sefirah.extraCorrupcao ?? 0) - mitigation,
  };
  const remaining = base.atuacao - extraSuccess * 2 - mitigation - advantages;
  const catastrophe = result.dadosSelecionados.some((d) => d.tipo === "d12" && d.valorNumerico === 12);
  const roller = { rollerUid: member.uid, rollerName: member.displayName.trim().slice(0, 80) || "Mesa" };
  const attribute = ctx?.attrs.find((s) => s.key === attrKey)?.value ?? attr;
  const ability =
    skillKey === req?.skillKey && req?.beyondersSkill !== undefined
      ? req.beyondersSkill
      : (ctx?.skills.find((s) => s.key === skillKey)?.value ?? skill);
  useEffect(() => {
    const d = dialog.current;
    d?.showModal();
    return () => d?.close();
  }, []);
  useEffect(() => (gm ? subscribeSecretDiceLogs(campaign.id, setHiddenLogs) : undefined), [campaign.id, gm]);
  async function perform(action: () => Promise<void>) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Não foi possível concluir a ação.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function roll() {
    if (power && attribute < 1) throw Error("Sincronia exige um dado de atributo.");
    const pool = rollBeyondersPool(
      attribute + appliedBuffs.reduce((n, b) => n + (b.attributeBonus ?? 0), ctx?.sefirah.autoBonusAtrib ?? 0),
      ability +
        appliedBuffs.reduce((n, b) => n + (b.skillBonus ?? 0), ctx?.sefirah.autoBonusPericia ?? 0) +
        (analysis ? 2 : 0),
      mod,
      power,
    );
    if (!pool.length) throw Error("A parada precisa de pelo menos um dado.");
    const paid =
      linked && (power || pe || analysis)
        ? await payBeyondersRoll(campaign.id, linked.id, power, pe, analysis)
        : { pe: 0, whispers: 0, willpower: 0 };
    setRerollIds(null);
    setRerolled(false);
    setCost(paid);
    setDice(pool);
    setExtraSuccess(0);
    setMitigation(0);
    setAdvantages(0);
    setVerdict("");
  }
  async function reroll() {
    if (!linked || !rerollIds || rerolled) return;
    const replacement = rerollBeyondersDice(dice, rerollIds);
    await payBeyondersRoll(campaign.id, linked.id, false, 0, true);
    setCost((previous) => ({ ...previous, willpower: previous.willpower + 1 }));
    setDice(replacement);
    setRerollIds(null);
    setRerolled(true);
    setExtraSuccess(0);
    setMitigation(0);
    setAdvantages(0);
  }
  async function finish() {
    const outcome = result.sucessos >= difficulty ? "Sucesso" : "Falha";
    const summary = `${result.sucessos} sucessos · ${result.corrupcao} corrupção · ${result.atuacao} atuação`;
    await (secret && gm ? logSecretDiceRoll : logDiceRoll)(campaign.id, {
      ...roller,
      system: "beyonders",
      rollType: "narrative",
      label,
      summary,
      outcome,
      details: {
        dice: dice.map((d) => ({ value: d.valorNumerico, sides: Number(d.tipo.slice(1)), kept: d.selecionado })),
        difficulty,
        modifier: mod,
        successes: result.sucessos,
        corruption: result.corrupcao,
        performance: result.atuacao,
        performanceSpent: base.atuacao - remaining,
        advantages,
        extraSuccess,
        mitigation,
        catastrophe,
        cost,
        ...(linked && { characterId: linked.id, characterName: linked.name }),
      },
    });
    setVerdict(outcome);
  }
  const emblem = getPathwaySymbolSrc(ctx?.pathway) || BEYONDERS_TAROT_DECK[0].src;
  return (
    <dialog ref={dialog} onCancel={onClose} aria-label="Mesa Acima da Névoa Cinza" className="destiny-tray">
      <header className="flex items-center gap-3">
        <img src={emblem} alt="" className="h-14 w-12 object-contain" />
        <div className="min-w-0 flex-1">
          <h2>Mesa Acima da Névoa Cinza</h2>
          <p>
            {linked?.name ?? "Rolagem livre"}
            {ctx?.pathway && " · " + ctx.pathway}
          </p>
        </div>
        <button type="button" onClick={onClose} aria-label="Fechar rolador">
          ×
        </button>
      </header>
      <nav aria-label="Bandeja" className="my-3 flex gap-2">
        {[
          ["dice", "Dados & Destino"],
          ["tarot", "Oráculo de Tarô"],
        ].map(([key, name]) => (
          <button key={key} aria-pressed={tab === key} onClick={() => setTab(key)}>
            {name}
          </button>
        ))}
      </nav>
      <div className="destiny-divider" aria-hidden>
        ◆
      </div>
      <div hidden={tab !== "tarot"}>
        <TarotOracle secret={secret && gm} />
      </div>
      <div hidden={tab !== "dice"}>
        <fieldset disabled={busy || dice.length > 0} className="space-y-3">
          <label>
            Nome do teste
            <input value={label} maxLength={160} onChange={(e) => setLabel(e.target.value)} />
          </label>
          {gm && (
            <label className="destiny-check">
              <input type="checkbox" checked={secret} onChange={(e) => setSecret(e.target.checked)} />
              Rolagem secreta
            </label>
          )}
          <div className="grid grid-cols-2 gap-3">
            {ctx ? (
              <>
                <label>
                  Atributo
                  <select value={attrKey} onChange={(e) => setAttrKey(e.target.value)}>
                    <option value="">Parada inicial ({attr})</option>
                    {ctx.attrs.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.label} · {s.value}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Perícia
                  <select
                    value={skillKey}
                    onChange={(e) => {
                      setSkillKey(e.target.value);
                      setSkill(0);
                    }}
                  >
                    <option value="">Sem perícia</option>
                    {req?.skillKey && !ctx.skills.some((s) => s.key === req.skillKey) && (
                      <option value={req.skillKey}>
                        {req.skillKey} · {req.beyondersSkill}
                      </option>
                    )}
                    {ctx.skills.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.label} · {s.value}
                      </option>
                    ))}
                  </select>
                </label>
              </>
            ) : (
              <>
                <Quantity label="Instinto · d6" value={attr} change={setAttr} />
                <Quantity label="Razão · d10" value={skill} change={setSkill} />
                <Quantity label="Sequência" value={sequence} change={setSequence} max={9} />
              </>
            )}
            <Quantity label="Dificuldade (sucessos)" value={difficulty} min={1} change={setDifficulty} />
            <Quantity label="Modificador de dados" value={mod} min={-30} change={setMod} />
            {ctx && <Quantity label="Custo da ação em PE" value={pe} max={ctx.spirituality} change={setPe} />}
          </div>
          {req?.beyondersBuffs?.map((b) => (
            <label key={b.id} className="destiny-check">
              <input
                type="checkbox"
                checked={buffs.includes(b.id)}
                onChange={(e) => setBuffs(e.target.checked ? [...buffs, b.id] : buffs.filter((id) => id !== b.id))}
              />
              {b.name}
            </label>
          ))}
          {ctx?.sefirah.notes.map((note) => (
            <p key={note}>{note}</p>
          ))}
          {ctx && (
            <p>
              Vontade {ctx.willpower} · Sussurros {ctx.whispers} · Espiritualidade {ctx.spirituality} · Humanidade{" "}
              {ctx.humanity} / Divindade {ctx.divinity}
            </p>
          )}
          <label className="destiny-check">
            <input type="checkbox" checked={power} onChange={(e) => setPower(e.target.checked)} />
            Sincronia Mítica · Instinto vira Arcano d12
            {ctx ? (ctx.whispers > 0 ? " · Usar 1 Sussurro" : " · Gastar 2 Vontade") : ""}
          </label>
          {ctx && (
            <label className="destiny-check">
              <input type="checkbox" checked={analysis} onChange={(e) => setAnalysis(e.target.checked)} />
              Análise Fria · gastar 1 Vontade para adicionar 2d10 em investigação ou conhecimento
            </label>
          )}
          <button disabled={!label.trim()} onClick={() => void perform(roll)}>
            Rolar dados
          </button>
        </fieldset>
        {dice.length > 0 && (
          <section aria-label="Resultado" className="my-4 space-y-3">
            <p>
              Mantenha {limit} {limit === 1 ? "dado gratuito" : "dados gratuitos"}. Dados adicionais exigem
              corrupção.
            </p>
            <div className="flex flex-wrap gap-2">
              {dice.map((d, i) => (
                <button
                  key={d.id}
                  disabled={!!verdict || busy}
                  aria-pressed={rerollIds ? rerollIds.includes(d.id) : d.selecionado}
                  onClick={() => {
                    if (rerollIds) {
                      setRerollIds(
                        rerollIds.includes(d.id)
                          ? rerollIds.filter((id) => id !== d.id)
                          : rerollIds.length < 3
                            ? [...rerollIds, d.id]
                            : rerollIds,
                      );
                      return;
                    }
                    const selection = selectBeyondersDie(dice, d.id, limit);
                    if (selection.novoDados) {
                      setDice(selection.novoDados);
                      setExtraSuccess(0);
                      setMitigation(0);
                      setAdvantages(0);
                    }
                    setError(selection.erro ?? "");
                  }}
                >
                  <DiceFace
                    kind={d.tipo === "d12" ? "beyonders-arcane" : "beyonders"}
                    value={d.valorNumerico}
                    animate
                    delayMs={Math.min(i, 12) * 35}
                  />
                  <small className="block">
                    {d.tipo} · {d.simbolos.map((s) => (s === "null" ? "—" : s)).join(" ")}
                  </small>
                </button>
              ))}
            </div>
            <p>
              S · {result.sucessos} sucessos　 C · {result.corrupcao} corrupção　 A · {result.atuacao} atuação
            </p>
            {linked && !verdict && !rerolled && (
              <div className="flex flex-wrap gap-2">
                {rerollIds ? (
                  <>
                    <button disabled={busy || !rerollIds.length} onClick={() => void perform(reroll)}>
                      Relançar {rerollIds.length} · 1 Vontade
                    </button>
                    <button disabled={busy} onClick={() => setRerollIds(null)}>
                      Cancelar seleção
                    </button>
                  </>
                ) : (
                  <button disabled={busy || !ctx?.willpower} onClick={() => setRerollIds([])}>
                    Resistir ao Destino · escolher até 3 dados
                  </button>
                )}
              </div>
            )}
            {base.atuacao > 0 && !verdict && (
              <fieldset className="flex flex-wrap gap-2" disabled={busy}>
                <legend>Tecelão · {remaining} Atuação disponível</legend>
                <button disabled={remaining < 2} onClick={() => setExtraSuccess((n) => n + 1)}>
                  +1 sucesso · 2 A
                </button>
                <button
                  disabled={remaining < 1 || result.corrupcao < 1}
                  onClick={() => setMitigation((n) => n + 1)}
                >
                  Mitigar corrupção · 1 A
                </button>
                <button disabled={remaining < 1} onClick={() => setAdvantages((n) => n + 1)}>
                  Vantagem narrativa · 1 A
                </button>
                <button
                  onClick={() => {
                    setMitigation(0);
                    setExtraSuccess(0);
                    setAdvantages(0);
                  }}
                >
                  Restituir Atuação
                </button>
              </fieldset>
            )}
            {catastrophe && <p className="text-rose-200">Catástrofe arcana · face 12</p>}
            {verdict ? (
              <strong className="destiny-badge" data-shadow={result.corrupcao > 0 || verdict === "Falha"}>
                {verdict}
              </strong>
            ) : (
              <button
                disabled={!result.dadosSelecionados.length || busy || !!rerollIds}
                onClick={() => void perform(finish)}
              >
                Confirmar resultado
              </button>
            )}
            <button
              disabled={busy}
              onClick={() => {
                setDice([]);
                setVerdict("");
                setError("");
              }}
            >
              Nova rolagem
            </button>
          </section>
        )}
        {ctx && linked && ctx.reserves.length > 0 && (
          <fieldset disabled={busy || dice.length > 0} className="my-3 space-y-2">
            <label>
              Reserva investigativa
              <select value={reserve} onChange={(e) => setReserve(e.target.value)}>
                {ctx.reserves.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label} · {s.value}
                  </option>
                ))}
              </select>
            </label>
            {[false, true].map((spend) => (
              <button
                key={String(spend)}
                onClick={() =>
                  void perform(() =>
                    recordBeyondersClue(campaign.id, linked.id, reserve, spend, secret && gm, roller),
                  )
                }
              >
                {spend ? "Aprofundar · 1 ponto" : "Obter pista fundamental"}
              </button>
            ))}
          </fieldset>
        )}
        {error && (
          <p role="alert" className="text-rose-300">
            {error}
          </p>
        )}
        <h3 className="mt-5">Histórico da Mesa</h3>
        <ul>
          {[...logs, ...(gm ? hiddenLogs : [])]
            .sort(
              (a, b) =>
                (b.createdAt instanceof Timestamp ? b.createdAt.toMillis() : 0) -
                (a.createdAt instanceof Timestamp ? a.createdAt.toMillis() : 0),
            )
            .map((entry) => (
              <HistoryEntry key={entry.id} entry={entry} />
            ))}
        </ul>
      </div>
    </dialog>
  );
}
