"use client";
import { RollRow, useHistorySearch } from "../../dice/RollHistory";
import { useEffect, useState, useRef } from "react";
import { X, Trash2, RotateCcw, Dices } from "lucide-react";
import { baseBonus, fatigueInfo, specialResult } from "@/lib/systems/etmosChecks";
import { DiceStage } from "./DiceStage";
import { replaySetup, trayEntries } from "./trayHistory";
import "./board.css";
import "./tray.css";
import { exam, examBonus, opposition, recoveryDT } from "@/lib/systems/etmosSchool";
import { grades } from "@/lib/systems/etmos";
import { divine } from "@/lib/systems/etmosModules";
import { attributes, normalizeEtmos } from "@/lib/systems/etmos";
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
  const search = useHistorySearch(sheet ? [sheet] : undefined);
  const entries = trayEntries(logs, campaign, !!onDelete);
  const [onlySecret, setOnlySecret] = useState(false);
  const filteredEntries = entries.filter(e => (!onlySecret || e.isSecret) && search.matches(e));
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
  const [chosen, choose] = useState<number | null>(null);
  const [extra, setExtra] = useState(0);
  const status = d ? fatigueInfo(d, proezas) : null;
  const event = kind === "Evento aleatório",
    initiative = kind === "Iniciativa",
    check = kind === "Fadiga";
  const fixed = event || check;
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
  const base = baseBonus(d, kind);
  function selectKind(next: string) {
    setKind(next);
    setLabel("");
    setMagic(false);
    setCircumstances([]);
    setContest(false);
    setExtra(0);
    setMod(0);
    setDifficulty(next === "Prova" ? 11 : 6);
    setTop(16);
    setError("");
    setRecorded(false);
    choose(null);
  }
  const [circumstances, setCircumstances] = useState<string[]>([]);
  const available =
    d && !request?.npcRoll && !academic && !fixed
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
  const bonus = fixed ? 0 : base + (academic ? 0 : mod + extra) + conditional + mine;
  const startedAuto = useRef(false);
  useEffect(() => {
    if (
      !startedAuto.current &&
      request?.autoRoll &&
      d &&
      ((request.attributeKey === kind && attributes.some(a => a === kind)) ||
        (request.etmosCast?.success && kind === "Conjuração") ||
        (request.skillKey === kind && skillBonus(d, kind) > 0 && !proezas))
    ) {
      startedAuto.current = true;
      void submit();
    }
  }, [request, kind, d, proezas]);

  async function submit(index?: 0 | 1, lucky = false) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const reroll = index !== undefined && last && sheet;
      if (check && !reroll && !status?.limit) throw Error("Este estado não exige teste de fadiga.");
      const r = reroll
        ? rerollEtmos(last.roll, index)
        : rollEtmos(bonus, check ? status!.limit! : ritual ? 10 : event || initiative ? 0 : difficulty);
      const name = reroll ? last.label : [kind, label, ...applied].filter(Boolean).join(" · ");
      const hidden = reroll ? last.secret : secret;
      const value = reroll ? last.attribute : base;
      const special = specialResult(kind, r.dice, r.difficulty);
      const passed = check
        ? r.total <= r.difficulty
        : contest
          ? winsContest(r.total, value, opposing, attr, started)
          : r.success;
      const summary =
        r.dice.join(" + ") +
        " + (" +
        r.bonus +
        ") = " +
        r.total +
        (check
          ? " · Limite " + r.difficulty
          : event || initiative
            ? ""
            : contest
              ? " × " + opposing
              : " · DT " + r.difficulty) +
        (special ? " · " + special : passed ? " · Sucesso" : " · Falha");
      const input = {
        system: "etmos" as const,
        rollerUid: uid,
        rollerName: roller,
        rollType: "etmos_test",
        label: (reroll ? (lucky ? "Sortudo · " : "Empenho · ") : "") + name,
        summary,
        details: {
          ...r,
          ...(!academic && !ritual && !contest && !request?.npcRoll && !check
            ? { setup: { kind, label, mod, extra, applied, magic } }
            : {}),
          ...(sheet ? { characterId: sheet.id } : {}),
          success: event || initiative ? undefined : passed,
          contested: contest,
          ...(contest ? { other: opposing, attr, started } : {}),
        },
        outcome: event || initiative ? "normal" : passed ? "success" : "failure",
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
      choose(null);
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
  const verdict = last ? specialResult(kind, last.roll.dice, last.roll.difficulty) : undefined;
  const context = cast
    ? (magic ? "Conjurar" : "Executar") + " · " + request?.label
    : fixed
      ? kind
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
        {cast && !last ? (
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
            {error && <p role="alert">{error}</p>}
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
                {!request?.npcRoll && !recovery && (
                  <div className="ed-picks" role="group" aria-label="Atalhos de teste">
                    {[
                      ...attributes,
                      "Conjuração",
                      "Sem treino",
                      "Iniciativa",
                      ...(d ? ["Prova"] : []),
                      "Evento aleatório",
                    ].map((k) => (
                      <button key={k} disabled={busy} aria-pressed={kind === k} onClick={() => selectKind(k)}>
                        {k}
                      </button>
                    ))}
                  </div>
                )}
                {status && (kind === "Conjuração" || magic || check) && (
                  <div className="ed-fatigue">
                    <strong>Fadiga · {status.state}</strong>
                    {status.limit && (
                      <>
                        <p>
                          {proezas ? "Proezas" : "Magia não Trivial"} · 2d6 ≤ Corpo +{" "}
                          {status.state === "Exausto" ? 4 : 3} = {status.limit}
                        </p>
                        <p>
                          {status.state === "Exausto"
                            ? "Acima do limite, a magia falha e o custo permanece."
                            : "Acima do limite, a magia ocorre e o orador morre."}
                        </p>
                        {!check && (
                          <button disabled={busy} onClick={() => selectKind("Fadiga")}>
                            Teste de fadiga
                          </button>
                        )}
                      </>
                    )}
                    {check && <p>Consulta avulsa. O Grimório já resolve a fadiga ao conjurar.</p>}
                  </div>
                )}
                {event && (
                  <p>Compare as duas faces com as da mesa. A partir de dois dados iguais há um evento.</p>
                )}
                {initiative && d && (
                  <p>
                    Corpo {d.Corpo}
                    {base > d.Corpo ? " + 3 de Pronto para ação" : ""}
                    {skills(d).includes("Artes de combate")
                      ? " · Artes de combate permite escolher a posição sem rolar."
                      : ""}
                  </p>
                )}
                {academic && !recovery && d?.examResult && <p>Prova já registrada · {d.examResult}</p>}
                {!fixed && (
                  <div className="ed-fields">
                    <label>
                      Teste
                      <select
                        disabled={busy || academic}
                        value={kind}
                        onChange={(e) => selectKind(e.target.value)}
                      >
                        {[
                          ...(request?.npcRoll ? ["Teste de NPC"] : []),
                          ...(academic ? [kind] : []),
                          ...attributes,
                          "Conjuração",
                          "Sem treino",
                          "Iniciativa",
                        ].map((k) => (
                          <option key={k} value={k}>
                            {k === "Sem treino" ? "Sem treino · +0" : k}
                          </option>
                        ))}
                        {d && !academic && (
                          <optgroup label="Minhas habilidades">
                            {[...new Set(skills(d))]
                              .filter((k) => !proezas || k === "Rituais de adivinhação")
                              .map((k) => (
                                <option value={k} key={k}>
                                  {k} {k === "Rituais de adivinhação" ? "· Alma" : "+" + skillBonus(d, k)}
                                </option>
                              ))}
                          </optgroup>
                        )}
                      </select>
                    </label>
                    <label>
                      Ação
                      <input
                        placeholder={kind === "Sem treino" ? "Ex. Ladinagem" : "Opcional"}
                        value={label}
                        disabled={busy}
                        maxLength={90}
                        onChange={(e) => setLabel(e.target.value)}
                      />
                    </label>
                  </div>
                )}
                {!fixed && !academic && !ritual && (
                  <div className="ed-extra" role="group" aria-label="Bônus extraordinário">
                    <span>Bônus extraordinário</span>
                    {[0, 1, 2, 3].map((n) => (
                      <button key={n} aria-pressed={extra === n} disabled={busy} onClick={() => setExtra(n)}>
                        +{n}
                      </button>
                    ))}
                  </div>
                )}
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
                {!fixed && (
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
                    {initiative ? null : !contest ? (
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
                )}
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
                        setCast(undefined);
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
                    (check && !status?.limit) ||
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
                {cast && <p role="status">{cast.summary}</p>}
                <DiceStage
                  dice={last.roll.dice}
                  total={last.roll.total}
                  magic={spell}
                  effort={last.effort}
                  sequence={last.sequence}
                  landings={last.landings}
                  success={last.roll.success}
                  stamp={verdict}
                  selected={chosen}
                  onPick={
                    d && !busy && (d.effort > 0 || (d.origins.includes("Sortudo") && !d.lucky))
                      ? (i) => choose(i === chosen ? null : i)
                      : undefined
                  }
                  caption={last.roll.dice.join(" + ") + " + (" + last.roll.bonus + ") = " + last.roll.total}
                />
                {last.rolled !== undefined && <p>Nova face · {last.rolled} — mantida a melhor.</p>}
                <b>
                  {last.secret ? "Reservado · " : ""}
                  {last.label} · {last.roll.total} ·{" "}
                  {verdict
                    ? verdict
                    : academic && !recovery && last.roll.total >= top
                      ? "Gabarito"
                      : last.roll.success
                        ? "Sucesso"
                        : "Falha"}
                </b>
                <p>
                  {last.roll.dice.join(" + ")} + ({last.roll.bonus}){" "}
                  {check
                    ? " · Limite " + last.roll.difficulty
                    : event || initiative
                      ? ""
                      : contest
                        ? " × " + opposing
                        : " · DT " + last.roll.difficulty}
                </p>
                {d && (
                  <>
                    <small>
                      Empenho · {d.effort}{" "}
                      {d.effort || (d.origins.includes("Sortudo") && !d.lucky)
                        ? "· Escolha um dado antes do veredito"
                        : ""}
                    </small>
                    {chosen !== null && (
                      <div className="ed-again">
                        <p>
                          Dado {chosen + 1} · face {last.roll.dice[chosen]} · fica a melhor face
                        </p>
                        <button disabled={busy || !d.effort} onClick={() => submit(chosen as 0 | 1)}>
                          Rerrolar com 1 Dado de Empenho
                        </button>
                        {d.origins.includes("Sortudo") && (
                          <button disabled={busy || d.lucky} onClick={() => submit(chosen as 0 | 1, true)}>
                            Sortudo
                          </button>
                        )}
                      </div>
                    )}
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
                        setCast(undefined);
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
                  <button
                    disabled={busy}
                    onClick={() => {
                      setCast(undefined);
                      setLast(null);
                      choose(null);
                      resetView();
                    }}
                  >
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
          {!!entries.length && search.controls}
          {onDelete && entries.length > 0 && <button type="button" aria-pressed={onlySecret} onClick={() => setOnlySecret(value => !value)}>
            {onlySecret ? "Mostrar todas" : "Só reservadas"}
          </button>}
          {!filteredEntries.length && <p>{entries.length ? "Nenhum resultado neste filtro." : "Nenhum lançamento ainda."}</p>}
          {filteredEntries.map((e,index) => {
            const setup = replaySetup(e, uid, sheet?.id);
            const canRepeat =
              setup &&
              !academic &&
              !request?.npcRoll &&
              !cast &&
              (attributes.some((a) => a === setup.kind) ||
                ["Conjuração", "Sem treino", "Iniciativa", "Evento aleatório"].includes(setup.kind) ||
                (d &&
                  !proezas &&
                  [...vocabulary.practice, ...vocabulary.theory, ...skills(d)].includes(setup.kind)));
            return (
              <article key={String(!!e.isSecret) + e.id}>
                <RollRow entry={e} latest={index === 0} characters={sheet ? [sheet] : undefined}>
                <div>{e.summary}</div>
                {canRepeat && setup && (
                  <button
                    disabled={busy}
                    onClick={(event) => {
                      setCast(undefined);
                      setLast(null);
                      setKind(setup.kind);
                      choose(null);
                      setExtra(setup.extra);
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
                </RollRow>
              </article>
            );
          })}
        </details>
      </div>
    </aside>
  );
}
