"use client";
import { useEffect, useState, useRef } from "react";
import { X, Trash2, RotateCcw, Dices } from "lucide-react";
import { DiceStage } from "./DiceStage";
import { replaySetup, trayEntries } from "./trayHistory";
import "./board.css";
import "./tray.css";
import { exam, examBonus, opposition, recoveryDT } from "@/lib/systems/etmosSchool";
import { grades } from "@/lib/systems/etmos";
import { divine } from "@/lib/systems/etmosModules";
import { attributes, normalizeEtmos, type Attribute } from "@/lib/systems/etmos";
import { skills, skillBonus, vocabulary, expertDamage } from "@/lib/systems/etmosLexicon";
import { rollEtmos, rerollEtmos, winsContest } from "@/lib/dice/etmos";
import { commitEtmos } from "@/lib/firebase/etmos";
import { logDiceRoll, logSecretDiceRoll } from "@/lib/firebase/dice";
import type { CharacterData, DiceLogEntry } from "@/lib/v5/types";
import { formatFirebaseError } from "@/lib/firebase/auth";
import type { DiceRollRequest } from "@/lib/dice/dispatch";

type Roll = ReturnType<typeof rollEtmos>;
type Result = {
  roll: Roll;
  label: string;
  secret: boolean;
  attribute: number;
  effort: number[];
  sequence: number;
  landings: number[];
  rolled?: number;
};
export default function Tray({
  sheet,
  request,
  campaign,
  proezas,
  uid,
  roller,
  logs,
  onDelete,
  onClose,
}: {
  sheet?: CharacterData | null;
  request?: DiceRollRequest;
  campaign: string;
  proezas: boolean;
  uid: string;
  roller: string;
  logs: DiceLogEntry[];
  onDelete?: (entry: DiceLogEntry) => void;
  onClose: () => void;
}) {
  const [privateRoll, setSecret] = useState(request?.secret === true);
  const secret = !!onDelete && privateRoll;
  const [magic, setMagic] = useState(!!request?.etmosMagic);
  const [cast, setCast] = useState(request?.etmosCast);
  const entries = trayEntries(logs, campaign, !!onDelete);
  const scroll = useRef<HTMLDivElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const sequence = useRef(Date.now());
  useEffect(() => {
    const previous = document.activeElement;
    close.current?.focus({ preventScroll: true });
    return () => {
      if (previous instanceof HTMLElement && previous.isConnected) previous.focus({ preventScroll: true });
    };
  }, []);
  function resetView() {
    if (scroll.current) scroll.current.scrollTop = 0;
  }
  const d = sheet ? normalizeEtmos(sheet.systemData) : null;
  const [kind, setKind] = useState(
    request?.npcRoll ? "Teste de NPC" : request?.skillKey || request?.attributeKey || "Corpo",
  );
  const [label, setLabel] = useState(request?.label || "");
  const [mod, setMod] = useState(request?.genMod || 0),
    [difficulty, setDifficulty] = useState(request?.etmosDifficulty ?? 6);
  const [contest, setContest] = useState(false),
    [other, setOther] = useState(6),
    [attr, setAttr] = useState(2),
    [started, setStarted] = useState(true);
  const [last, setLast] = useState<Result | null>(null),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const recovery = kind === "Recuperação",
    academic = kind === "Prova" || recovery;
  const [top, setTop] = useState(16),
    [own, setOwn] = useState(0),
    [rival, setRival] = useState(0);
  const [mine, theirs] = contest && kind === "Conjuração" ? opposition(own, rival) : [0, 0];
  const opposing = other + theirs;
  const [recorded, setRecorded] = useState(false);
  const injury = d ? expertDamage(d, kind) : 0;
  const ritual = kind === "Rituais de adivinhação";
  const trait = ritual || kind === "Conjuração" ? "Alma" : kind;
  const attrRoll = attributes.some((a) => a === trait);
  const base = d ? (academic ? examBonus(d) : attrRoll ? d[trait as Attribute] : skillBonus(d, kind)) : 0;
  const [circumstances, setCircumstances] = useState<string[]>([]);
  const available =
    d && !request?.npcRoll && !academic
      ? [
          ...d.origins.filter((o) =>
            [
              "Memória fotográfica",
              "Criado em dois mundos",
              ...(!attrRoll || proezas ? ["Ensino formal mundano", "Criado no Fantástico"] : []),
            ].includes(o),
          ),
          ...(kind === "Conjuração" || contest
            ? d.oral
                .slice(0, skills(d).filter((k) => k === "Expert em oratória").length)
                .filter((x) => d.actions.includes(x))
                .map((x) => "Expert · " + x)
            : []),
          ...skills(d).filter((x) =>
            [
              ...(proezas && attrRoll && !ritual && skillBonus(d, x) > 0 ? [x] : []),
              "Protetor",
              "Pesquisador",
              "Fanático por Mundanos",
              "Fanático por Fantásticos",
              ...(kind === "Conjuração" ? ["Acuidade mágica"] : []),
            ].includes(x),
          ),
        ]
      : [];
  const applied = [...new Set(available.filter((x) => circumstances.includes(x)))];
  const points = (x: string) =>
    x.startsWith("Expert ·") || x === "Memória fotográfica" ? 2 : d ? skillBonus(d, x) || 1 : 1;
  const conditional = applied.reduce((total, x) => total + points(x), 0);
  const bonus = base + (academic ? 0 : mod) + conditional + mine;
  async function submit(index?: 0 | 1, lucky = false) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const reroll = index !== undefined && last && sheet;
      const r = reroll ? rerollEtmos(last.roll, index) : rollEtmos(bonus, ritual ? 10 : difficulty);
      const name = reroll ? last.label : [kind, label, ...applied].filter(Boolean).join(" · ");
      const hidden = reroll ? last.secret : secret;
      const value = reroll ? last.attribute : base;
      const passed = contest ? winsContest(r.total, value, opposing, attr, started) : r.success;
      const summary =
        r.dice.join(" + ") +
        " + (" +
        r.bonus +
        ") = " +
        r.total +
        (contest ? " × " + opposing : " · DT " + r.difficulty) +
        (passed ? " · Sucesso" : " · Falha");
      const input = {
        system: "etmos" as const,
        rollerUid: uid,
        rollerName: roller,
        rollType: "etmos_test",
        label: (reroll ? (lucky ? "Sortudo · " : "Empenho · ") : "") + name,
        summary,
        details: {
          ...r,
          ...(!academic && !ritual && !contest && !request?.npcRoll
            ? { setup: { kind, label, mod, applied, magic } }
            : {}),
          ...(sheet ? { characterId: sheet.id } : {}),
          success: passed,
          contested: contest,
          ...(contest ? { other: opposing, attr, started } : {}),
        },
        outcome: passed ? "success" : "failure",
      };
      if (reroll) {
        await commitEtmos(
          campaign,
          sheet.id,
          (current) => {
            if (lucky && current.origins.includes("Sortudo") && !current.lucky)
              return { ...current, lucky: true };
            if (lucky || current.effort < 1) throw Error("Recurso indisponível.");
            return { ...current, effort: current.effort - 1 };
          },
          input,
          hidden,
        );
      } else if (ritual && sheet) {
        await commitEtmos(campaign, sheet.id, divine, input, hidden);
      } else await (hidden ? logSecretDiceRoll : logDiceRoll)(campaign, input);
      setLast({
        roll: { ...r, success: passed },
        label: name,
        secret: hidden,
        attribute: value,
        sequence: ++sequence.current,
        landings: r.dice.map((_, i) => (reroll && last && i !== index ? last.landings[i] : sequence.current)),
        effort: reroll && last ? [...last.effort, ...(lucky ? [] : [index])] : [],
        rolled: "rolled" in r && typeof r.rolled === "number" ? r.rolled : undefined,
      });
      resetView();
    } catch (e) {
      setError(formatFirebaseError(e));
    } finally {
      setBusy(false);
    }
  }
  const spell = magic || kind === "Conjuração";
  const context = cast
    ? (magic ? "Conjurar" : "Executar") + " · " + request?.label
    : (spell && label ? label + " · " : "") + kind + " " + (base >= 0 ? "+" : "") + base;
  return (
    <aside
      role="dialog"
      aria-label="Bandeja de dados"
      className="ez-dice ed-drawer no-print"
      data-world={d?.world}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          onClose();
        }
      }}
    >
      <header>
        <div>
          <small>
            {roller} / {last?.secret || (!last && secret) ? "Reservado" : "Mesa"}
          </small>
          <h2>{context}</h2>
        </div>
        <button ref={close} aria-label="Fechar bandeja" onClick={onClose}>
          <X size={20} />
        </button>
      </header>
      <div ref={scroll} className="et-studio chronicle-scroll ed-scroll">
        {cast ? (
          <>
            <DiceStage
              dice={cast.dice}
              total={cast.dice.length ? cast.dice.reduce((n, v) => v + n, 0) : undefined}
              success={cast.success}
              magic={magic}
              effort={[]}
              sequence={sequence.current}
              caption={cast.summary}
            />
            <p role="status">{cast.summary}</p>
            <button
              onClick={() => {
                setCast(undefined);
                setLabel("");
                setMagic(false);
              }}
            >
              Novo teste
            </button>
          </>
        ) : (
          <>
            {!last && !recorded && (
              <>
                <div className="ed-fields">
                  <label>
                    Teste
                    <select
                      disabled={busy || academic || !!last}
                      value={kind}
                      onChange={(e) => {
                        setCircumstances([]);
                        setMagic(false);
                        setKind(e.target.value);
                        setContest(false);
                        setLast(null);
                        setLabel("");
                      }}
                    >
                      {[
                        ...(request?.npcRoll ? ["Teste de NPC"] : []),
                        ...(academic ? [kind] : []),
                        ...attributes,
                        "Conjuração",
                        ...new Set(
                          d ? skills(d).filter((k) => !proezas || k === "Rituais de adivinhação") : [],
                        ),
                      ].map((k) => (
                        <option key={k}>{k}</option>
                      ))}
                      {d && !proezas && !academic && !request?.npcRoll && (
                        <optgroup label="Sem treinamento · +0">
                          {[...vocabulary.practice, ...vocabulary.theory]
                            .filter((k) => !skills(d).includes(k) && k !== "Rituais de adivinhação")
                            .map((k) => (
                              <option key={k}>{k}</option>
                            ))}
                        </optgroup>
                      )}
                    </select>
                  </label>
                  <label>
                    Ação
                    <input
                      placeholder="Opcional"
                      value={label}
                      disabled={busy}
                      maxLength={90}
                      onChange={(e) => setLabel(e.target.value)}
                    />
                  </label>
                </div>
                {injury > 0 && <p>Expert · +{injury} em Ferimentos se acertar o ataque.</p>}
                {!!available.length && (
                  <details>
                    <summary>Condições do teste · +{conditional}</summary>
                    {[...new Set(available)].map((x) => (
                      <label key={x}>
                        <input
                          type="checkbox"
                          disabled={busy || !!last}
                          checked={applied.includes(x)}
                          onChange={() =>
                            setCircumstances(
                              applied.includes(x)
                                ? applied.filter((t) => t !== x)
                                : [
                                    ...applied.filter(
                                      (t) => !x.startsWith("Expert ·") || !t.startsWith("Expert ·"),
                                    ),
                                    x,
                                  ],
                            )
                          }
                        />{" "}
                        {x} · +{points(x)}
                      </label>
                    ))}
                  </details>
                )}
                <div className="et-cols">
                  <label>
                    Ajuste
                    <input
                      disabled={busy || !!last || academic}
                      type="number"
                      value={mod}
                      onChange={(e) => setMod(+e.target.value)}
                    />
                  </label>
                  {!contest ? (
                    <label>
                      Dificuldade
                      <input
                        type="number"
                        disabled={busy || !!last || ritual || recovery}
                        value={ritual ? 10 : difficulty}
                        onChange={(e) => setDifficulty(+e.target.value)}
                      />
                    </label>
                  ) : (
                    <>
                      <label>
                        Rival antes do bônus de grau
                        <input
                          disabled={!!last}
                          type="number"
                          value={other}
                          onChange={(e) => setOther(+e.target.value)}
                        />
                      </label>
                      <label>
                        Atributo rival
                        <input
                          disabled={!!last}
                          type="number"
                          value={attr}
                          onChange={(e) => setAttr(+e.target.value)}
                        />
                      </label>
                    </>
                  )}
                </div>
                {academic && !recovery && (
                  <label>
                    Gabarito
                    <input
                      disabled={busy || !!last}
                      type="number"
                      value={top}
                      onChange={(e) => setTop(+e.target.value)}
                    />
                  </label>
                )}
                {contest && kind === "Conjuração" && (
                  <fieldset disabled={busy || !!last}>
                    <legend>
                      Duelo de magias · bônus +{mine} × +{theirs}
                    </legend>
                    {[own, rival].map((value, i) => (
                      <label key={i}>
                        {i ? "Grau rival" : "Meu grau"}
                        <select value={value} onChange={(e) => (i ? setRival : setOwn)(+e.target.value)}>
                          {grades.map((g, n) => (
                            <option key={g} value={n}>
                              {g}
                            </option>
                          ))}
                        </select>
                      </label>
                    ))}
                  </fieldset>
                )}
                {attrRoll && !ritual && (
                  <label>
                    <input
                      type="checkbox"
                      disabled={busy || !!last}
                      checked={contest}
                      onChange={(e) => {
                        setLast(null);
                        setContest(e.target.checked);
                      }}
                    />{" "}
                    Teste contestado
                  </label>
                )}
                {contest && (
                  <label>
                    <input
                      type="checkbox"
                      disabled={!!last}
                      checked={started}
                      onChange={(e) => setStarted(e.target.checked)}
                    />{" "}
                    Iniciei a disputa
                  </label>
                )}
                {ritual && (
                  <p>{d?.ritual ? "Ritual já feito nesta sessão." : "Alma · DT 10 · +4 Estresse ao rolar"}</p>
                )}
                {onDelete && (
                  <label>
                    <input
                      type="checkbox"
                      checked={secret}
                      disabled={busy}
                      onChange={(e) => setSecret(e.target.checked)}
                    />{" "}
                    Rolagem secreta
                  </label>
                )}
                <div className="ed-formula">
                  <span>
                    2d6 {bonus >= 0 ? "+" : "−"} {Math.abs(bonus)}
                  </span>
                  {d && <span>Empenho · {d.effort}</span>}
                </div>
                <button
                  className="et-mark ed-roll"
                  disabled={
                    busy ||
                    !!last ||
                    (academic &&
                      (recorded ||
                        !d ||
                        (!recovery && (!!d.examResult || top <= difficulty)) ||
                        (recovery && d.recovered))) ||
                    (ritual && d?.ritual)
                  }
                  onClick={() => submit()}
                >
                  <Dices size={23} /> {busy ? "Rolando…" : "Rolar na mesa"}
                </button>
              </>
            )}
            {last && (
              <div className="ed-result" aria-live="polite">
                <DiceStage
                  dice={last.roll.dice}
                  total={last.roll.total}
                  magic={spell}
                  effort={last.effort}
                  sequence={last.sequence}
                  landings={last.landings}
                  success={last.roll.success}
                  caption={last.roll.dice.join(" + ") + " + (" + last.roll.bonus + ") = " + last.roll.total}
                />
                {last.rolled !== undefined && <p>Nova face · {last.rolled} — mantida a melhor.</p>}
                <b>
                  {last.secret ? "Reservado · " : ""}
                  {last.label} · {last.roll.total} ·{" "}
                  {academic && !recovery && last.roll.total >= top
                    ? "Gabarito"
                    : last.roll.success
                      ? "Sucesso"
                      : "Falha"}
                </b>
                <p>
                  {last.roll.dice.join(" + ")} + ({last.roll.bonus}){" "}
                  {contest ? " × " + opposing : " · DT " + last.roll.difficulty}
                </p>
                {d && (
                  <>
                    <small>Antes do veredito · conserve a melhor face</small>
                    {last.roll.dice.map((face, i) => (
                      <div key={i} className="et-row">
                        <button disabled={busy || !d.effort} onClick={() => submit(i as 0 | 1)}>
                          Dado {i + 1} ({face}) · Empenho ({d.effort})
                        </button>
                        {d.origins.includes("Sortudo") && (
                          <button disabled={busy || d.lucky} onClick={() => submit(i as 0 | 1, true)}>
                            Sortudo
                          </button>
                        )}
                      </div>
                    ))}
                  </>
                )}
                {academic && sheet ? (
                  <button
                    disabled={busy}
                    onClick={async () => {
                      setBusy(true);
                      setError("");
                      try {
                        await commitEtmos(campaign, sheet.id, (v) => {
                          if (
                            examBonus(v) !== last.roll.bonus ||
                            (recovery && recoveryDT(v) !== last.roll.difficulty)
                          )
                            throw Error("Bônus ou dificuldade alterados. Reabra a prova.");
                          return exam(
                            v,
                            last.roll.total - last.roll.bonus,
                            recovery,
                            recovery ? 11 : last.roll.difficulty,
                            top,
                          );
                        });
                        setLast(null);
                        setRecorded(true);
                      } catch (e) {
                        setError(formatFirebaseError(e));
                      } finally {
                        setBusy(false);
                      }
                    }}
                  >
                    Registrar resultado
                  </button>
                ) : (
                  <button disabled={busy} onClick={() => setLast(null)}>
                    Encerrar teste
                  </button>
                )}
              </div>
            )}
            {recorded && <p role="status">Resultado registrado na ficha.</p>}
            {error && <p role="alert">{error}</p>}
          </>
        )}
        <details className="ed-history">
          <summary>Histórico da mesa · {entries.length}</summary>
          {!entries.length && <p>Nenhum lançamento ainda.</p>}
          {entries.map((e) => {
            const timestamp = e.createdAt as { toDate?: () => Date } | null;
            const date = typeof timestamp?.toDate === "function" ? timestamp.toDate() : null;
            const setup = replaySetup(e, uid, sheet?.id);
            const canRepeat =
              setup &&
              !academic &&
              !request?.npcRoll &&
              !cast &&
              (attributes.some((a) => a === setup.kind) ||
                setup.kind === "Conjuração" ||
                (d &&
                  !proezas &&
                  [...vocabulary.practice, ...vocabulary.theory, ...skills(d)].includes(setup.kind)));
            return (
              <article key={String(!!e.isSecret) + e.id}>
                <div>
                  {date?.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}{" "}
                  {e.isSecret ? "· Reservado · " : " · "}
                  {e.rollerName}
                </div>
                <strong>{e.label}</strong>
                <div>{e.summary}</div>
                {canRepeat && setup && (
                  <button
                    disabled={busy}
                    onClick={(event) => {
                      setLast(null);
                      setKind(setup.kind);
                      setMod(setup.mod);
                      setDifficulty(setup.difficulty);
                      setLabel(setup.label);
                      setContest(false);
                      setCircumstances(setup.applied);
                      setMagic(setup.magic);
                      setSecret(!!e.isSecret);
                      setError("");
                      event.currentTarget.closest("details")?.removeAttribute("open");
                      resetView();
                      close.current?.focus({ preventScroll: true });
                    }}
                  >
                    <RotateCcw size={15} /> Rolar de novo
                  </button>
                )}
                {onDelete && (
                  <button aria-label={"Excluir registro de " + e.label} onClick={() => onDelete(e)}>
                    <Trash2 size={16} />
                  </button>
                )}
              </article>
            );
          })}
        </details>
      </div>
    </aside>
  );
}
