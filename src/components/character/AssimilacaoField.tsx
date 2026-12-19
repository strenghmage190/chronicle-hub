import { FieldDecision, FieldDialog } from "./AssimFieldDialog";
import { GearEditor } from "./AssimGearEditor";
import {
  consume,
  gearRoll,
  locationOf,
  locations,
  relocate,
  storeItem,
  strikeOf,
  type Location,
} from "@/lib/systems/assimilacaoGear";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { AssimDie } from "../dice/assimilacao/AssimDie";
import { InstinctArt } from "./wizard/AssimilacaoScenes";
import { Package, Pencil, Check, Brain, Wrench, Zap } from "lucide-react";
import { Fragment, useEffect, useId, useRef, useState, type ReactNode } from "react";
import {
  ASSIMILACAO_INSTINCTS,
  ASSIMILACAO_KNOWLEDGES,
  ASSIMILACAO_PRACTICES,
  ASSIMILACAO_HEALTH_LEVELS,
  getHealthPerLevel,
  getNaturalRecoveryAmount,
  type AssimilacaoSheetData as Sheet,
  type AssimilacaoInstinctKey as Instinct,
  type AssimilacaoAptitude as Apt,
  type AssimilacaoEquipmentItem as Item,
} from "@/lib/systems/assimilacao";
import { ranks } from "@/lib/systems/assimilacaoRanks";
import {
  advance,
  price,
  clarity,
  damage,
  place,
  size,
  inventory,
  qualities,
  grade,
  setGrade,
  uses,
  maxUses,
  wear,
  type Stat,
} from "@/lib/systems/assimilacaoField";
import { HealthBands } from "./shared/AssimilationTrackers";

type Props = {
  data: Sheet;
  canEdit: boolean;
  patch: (change: (prev: Sheet) => Sheet) => void;
};
const stats = [...ASSIMILACAO_INSTINCTS, ...ASSIMILACAO_KNOWLEDGES, ...ASSIMILACAO_PRACTICES];

export function PurposeFile({ data, canEdit, patch }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [editing, setEditing] = useState("");
  const [target, setTarget] = useState("");
  function finish(mutation?: string) {
    patch((p) => clarity(p, target, mutation));
    dialog.current?.close();
  }
  const [reading, setReading] = useState("");
  const purposes = data.purposes.slice();
  for (const type of ["pessoal", "coletivo"] as const) {
    for (let i = purposes.filter((x) => x.type === type).length; i < 2; i++)
      purposes.push({
        id: "novo-" + type + i,
        type,
        text: "",
        state: type === "pessoal" ? "ativo" : "inerte",
      });
  }
  return (
    <div className="af-file af-goals">
      {purposes.map((p, i) => {
        const label =
          (p.type === "pessoal" ? "Pessoal " : "Coletivo ") +
          (1 + purposes.slice(0, i).filter((x) => p.type === x.type).length);
        function edit(delta: Partial<typeof p>) {
          patch((d) => ({
            ...d,
            purposes: purposes.map((row) => (row.id === p.id ? { ...row, ...delta } : row)),
          }));
        }
        return (
          <div key={p.id} className="af-purpose">
            <div className="af-row">
              <b>{label}</b>
              {editing === p.id && canEdit ? (
                <select
                  aria-label={"Estado · " + label}
                  disabled={!canEdit}
                  data-state={p.state} value={p.state}
                  onChange={(e) => edit({ state: e.target.value as typeof p.state })}
                >
                  <option value="ativo">Ativo</option>
                  <option value="inerte">Inerte</option>
                  {p.state === "clareza" && <option value="clareza">Cumprido</option>}
                </select>
              ) : (
                <span data-status={p.state}>
                  {p.state === "clareza" ? "Cumprido" : p.state === "ativo" ? "Ativo" : "Inerte"}
                </span>
              )}
              {canEdit && p.state === "ativo" && (
                <button
                  disabled={!p.text.trim()}
                  onClick={() => {
                    setTarget(p.id);
                    dialog.current?.showModal();
                  }}
                >
                  + Clareza
                </button>
              )}
              {canEdit && (
                <button
                  className="no-print"
                  aria-label={(editing === p.id ? "Concluir " : "Editar ") + label}
                  aria-expanded={editing === p.id}
                  onClick={() => setEditing(editing === p.id ? "" : p.id)}
                >
                  {editing === p.id ? <Check size={16} /> : <Pencil size={16} />}
                </button>
              )}
            </div>
            <p className={editing === p.id && canEdit ? "hidden print:block" : ""}>
              {p.text.length > 96 ? (
                <>
                  <span className="hidden print:inline">{p.text}</span>
                  <button className="no-print min-h-11 text-left" aria-expanded={reading === p.id}
                    onClick={() => setReading(reading === p.id ? "" : p.id)}>
                    {reading === p.id ? p.text : p.text.slice(0, 96) + "…"} <b>{reading === p.id ? "Recolher" : "Ler mais"}</b>
                  </button>
                </>
              ) : p.text || "Sem propósito registrado"}
            </p>
            {editing === p.id && canEdit && (
              <textarea
                className="no-print"
                autoFocus
                aria-label={label}
                rows={2}
                disabled={!canEdit}
                value={p.text}
                placeholder="Escreva o propósito…"
                onChange={(e) => edit({ text: e.target.value })}
              />
            )}
          </div>
        );
      })}
      <FieldDialog section="Prontuário" ref={dialog} title="Clareza de propósito">
        <p>{purposes.find((p) => p.id === target)?.text}</p>
        <button className="af-primary" disabled={!canEdit || data.determinationLevel >= 10} onClick={() => finish()}>
          Recuperar 1 nível de Determinação
        </button>
        <p>Ou neutralize uma Pressão de uma Inoportuna.</p>
        {data.mutations
          .filter((m) => m.category === "inoportuna" && m.pressures > 0)
          .map((m) => (
            <button className="af-primary" key={m.id} disabled={!canEdit} onClick={() => finish(m.id)}>
              {m.name} · {m.pressures} → {m.pressures - 1}
            </button>
          ))}
        {!data.mutations.some((m) => m.category === "inoportuna" && m.pressures > 0) && (
          <small>Sem Pressões para neutralizar.</small>
        )}
        <button onClick={() => dialog.current?.close()}>Cancelar</button>
      </FieldDialog>
    </div>
  );
}

function PointControls({ label, lower, raise, children }: {
  label: string;
  lower?: () => void;
  raise?: () => void;
  children: ReactNode;
}) {
  return (
    <div role="group" aria-label={label} className="af-counter">
      <button type="button" disabled={!lower} onClick={lower} aria-label={"Diminuir " + label} title={"Diminuir " + label}>−</button>
      {children}
      <button type="button" disabled={!raise} onClick={raise} aria-label={"Aumentar " + label} title={"Aumentar " + label}>+</button>
    </div>
  );
}

export function Experience({ value }: { value: number }) {
  const label = useRef<HTMLSpanElement>(null);
  const previous = useRef(value);
  useEffect(() => {
    const delta = value - previous.current;
    previous.current = value;
    const node = label.current;
    if (!delta || !node?.getClientRects().length ||
      !node.closest('.assim-sheet[data-fx="on"]') ||
      document.documentElement.hasAttribute("data-assim-keyboard") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const flash = node.animate([
      { transform: `translateY(${delta > 0 ? 4 : -4}px)`, color: delta > 0 ? "#84eff1" : "#ffaaaa" },
      { transform: "translateY(0)" },
    ], { duration: 200, easing: "cubic-bezier(0.23, 1, 0.32, 1)" });
    return () => flash.cancel();
  }, [value]);
  return <span className="af-xp-value" ref={label}>{value} XP</span>;
}

export function Monitor({ data, patch, canEdit, rest }: Props & { rest: () => void }) {
  const [amount, setAmount] = useState("");
  const [adjusting, setAdjusting] = useState(false);
  const controlsId = useId();
  const toggle = useRef<HTMLButtonElement>(null);
  const [focusAmount, setFocusAmount] = useState(false);
  const per = getHealthPerLevel(data.instincts.potencia, data.instincts.resolucao);
  const index = Math.min(5, Math.floor(data.healthDamage / per)),
    level = ASSIMILACAO_HEALTH_LEVELS[index];
  const left = 6 * per - data.healthDamage;
  const effective = Math.min(6, level.level + (data.treatment ?? 0)),
    weekly = effective <= 4;
  const recovery = getNaturalRecoveryAmount(data, weekly ? "week" : "rest");
  const points = Number(amount);
  const valid = Number.isInteger(points) && points > 0 && points <= per * 6;
  const invalid = amount !== "" && !valid;
  const health = <b aria-live="polite">{left} / {6 * per} PS</b>;
  function adjust(delta: number) {
    patch(p => damage(p, p.healthDamage - delta));
    if (adjusting) {
      setAdjusting(false);
      setAmount("");
      toggle.current?.focus({ preventScroll: true });
    }
  }
  return (
    <div className="af-health" data-band={index < 2 ? "healthy" : index < 4 ? "hurt" : "critical"}>
      <div className="af-pulse">
        <div>
          <strong>{left ? level.label : "Saúde esgotada"}</strong>
          {canEdit ? (
            <PointControls label="saúde"
              lower={left ? () => adjust(-1) : undefined}
              raise={data.healthDamage ? () => adjust(1) : undefined}>
              <button ref={toggle} type="button" className="af-health-total"
                title="Ajustar vários pontos de saúde"
                aria-label={`${left} / ${6 * per} PS, ajustar pontos de saúde`}
                aria-expanded={adjusting} aria-controls={adjusting ? controlsId : undefined}
                onClick={(event) => {
                  setFocusAmount(event.detail === 0 || window.matchMedia("(pointer: fine)").matches);
                  setAmount("");
                  setAdjusting(!adjusting);
                }}>
                {health}
              </button>
            </PointControls>
          ) : health}
        </div>
        <svg viewBox="0 0 360 44" preserveAspectRatio="none" aria-hidden>
          <path d="M0 25H50l6-6 6 6h17l7 10 7-32 9 38 6-16h22l9-9 9 9h75l7-4 7 4h14l6 10 7-32 9 38 6-16h23l8-9 9 9h41" />
        </svg>
      </div>
      {canEdit && adjusting && (
        <div className="af-health-adjust no-print" id={controlsId} onKeyDown={e => {
          if (e.key === "Escape") {
            e.stopPropagation();
            setAdjusting(false);
            toggle.current?.focus();
          }
        }}>
          <input autoFocus={focusAmount} aria-label="Quantidade de pontos de saúde"
            aria-invalid={invalid} aria-describedby={invalid ? controlsId + "-error" : undefined} type="number" inputMode="numeric"
            min={1} max={per * 6} placeholder="PS" value={amount} onChange={e => setAmount(e.target.value)} />
          <button type="button" disabled={!valid || !left} onClick={() => adjust(-points)}>− Dano</button>
          <button type="button" disabled={!valid || !data.healthDamage} onClick={() => adjust(points)}>+ Cura</button>
          {invalid && (
            <small role="status" id={controlsId + "-error"}>
              Use um número inteiro de 1 a {per * 6} PS.
            </small>
          )}
        </div>
      )}
      <p>
        {level.level === 2
          ? "−2 Sucessos. Gaste 1 ponto de Determinação para agir."
          : level.level === 1
            ? "Inconsciente · ações com teste exigem 2 Adaptações."
            : level.penalty.split(".")[0] + "."}
      </p>
      <HealthBands
        healthDamage={data.healthDamage}
        healthPerLevel={per}
        currentHealthLevelIndex={index}
        canEdit={canEdit}
        onDamage={(value) => patch((p) => damage(p, value))}
      />
      <div className="af-care af-row">
        <small>
          {effective < 3 ? "Sem recuperação natural" : weekly ? "Repouso semanal" : "Repouso completo"} · {per} PS por nível
        </small>
        {data.healthDamage > 0 && (
          <>
            <select
              aria-label="Tratamento médico"
              title="Tratamento médico"
              disabled={!canEdit}
              value={data.treatment ?? 0}
              onChange={(e) => patch((p) => ({ ...p, treatment: +e.target.value }))}
            >
              {Array.from({ length: 6 }, (_, n) => (
                <option key={n} value={n}>
                  {n ? "+" + n + " para recuperação" : "Sem tratamento"}
                </option>
              ))}
            </select>

            <button
              disabled={!canEdit || !recovery}
              onClick={() =>
                patch((p) => damage(p, p.healthDamage - getNaturalRecoveryAmount(p, weekly ? "week" : "rest")))
              }
            >
              Recuperar +{recovery} PS
            </button>
          </>
        )}
        <button
          disabled={!canEdit}
          title="Recupera Determinação e Saúde elegível em boas condições"
          onClick={rest}
        >
          Repouso de 8&nbsp;h
        </button>
      </div>
    </div>
  );
}

export function Evolution({ data, patch, canEdit, traits }: Props & { traits: () => void }) {
  const [stat, pick] = useState<Stat>("medicina"),
    [mutated, confirm] = useState(false);
  const { value, group, cost } = price(data, stat);
  return (
    <div className="af-evolve">
      <h3 aria-live="polite"><Experience value={data.xpDisponivel} /> livres</h3>
      <div className="af-file">
        <select aria-label="Aptidão para evoluir" value={stat} onChange={(e) => pick(e.target.value as Stat)}>
          {stats.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label} · {price(data, s.key).value}
            </option>
          ))}
        </select>
        {group === "instincts" && (
          <label>
            <input type="checkbox" checked={mutated} onChange={(e) => confirm(e.target.checked)} /> Passei por
            uma mutação nesta sessão
          </label>
        )}
        <button className="af-primary"
          disabled={!canEdit || value >= 5 || cost > data.xpDisponivel || (group === "instincts" && !mutated)}
          onClick={() => patch((d) => advance(d, stat, mutated))}
        >
          {value >= 5 ? "Nível máximo" : "Elevar para " + (value + 1) + " · " + cost + " XP"}
        </button>
        {cost > data.xpDisponivel && value < 5 && (
          <small>Saldo insuficiente · faltam {cost - data.xpDisponivel} XP.</small>
        )}
        <button disabled={!canEdit} onClick={traits}>
          Comprar característica com autorização da mesa
        </button>
      </div>
    </div>
  );
}

export function RollStage({
  data,
  first,
  second,
  wild,
  canEdit,
  roll,
}: Pick<Props, "data" | "canEdit"> & {
  first: Instinct;
  second: Apt;
  wild: Instinct | null;
  roll: (effort: boolean) => void;
}) {
  const values = { ...data.instincts, ...data.knowledges, ...data.practices };
  const other = wild ?? second;
  const label = (k: Stat) => stats.find((s) => s.key === k)?.label;
  const dice = wild
    ? Array(values[first] + values[other]).fill("d12")
    : [...Array(values[first]).fill("d6"), ...Array(values[second]).fill("d10")];
  return (
    <div className="af-roll no-print" data-wild={!!wild}>
      <strong>
        {label(first)} + {label(other)}
      </strong>
      <p>
        {wild
          ? values[first] + values[other] + "d12 · Manter 2"
          : values[first] + "d6 + " + values[second] + "d10 · Manter 1"}
      </p>
      <div className="af-dice" aria-hidden>
        {dice.map((die, i) => (
          <AssimDie key={i} type={die} index={i}>{die}</AssimDie>
        ))}
      </div>
      <div className="af-row">
        <button disabled={!canEdit || (!!wild && (!data.assimilationPoints && data.determinationPoints < 2))} onClick={() => roll(false)}>
          Rolar teste
        </button>
        {!wild && (
          <button disabled={!canEdit || !data.determinationPoints} onClick={() => roll(true)}>
            Empenho · −1 ▶
          </button>
        )}
      </div>
    </div>
  );
}

export function Pool({
  data,
  first,
  second,
  onFirst,
  onSecond,
  wild,
  onWild,
  stage,
  canEdit,
  favorite,
  editing,
  patch,
}: Props & {
  first: Instinct;
  second: Apt;
  onFirst: (i: Instinct) => void;
  onSecond: (a: Apt) => void;
  wild: Instinct | null;
  onWild: (i: Instinct | null) => void;
  stage: ReactNode;
  favorite: ReactNode;
  editing: boolean;
}) {
  const values = { ...data.instincts, ...data.knowledges, ...data.practices };
  const other = wild ?? second;
  const [group, setGroup] = useState(() => (ASSIMILACAO_KNOWLEDGES.some((a) => a.key === second) ? 1 : 2));
  return (
    <div className="af-pool">
      {stage}
      <div className="af-row no-print">
        <button
          className="af-parasite"
          aria-pressed={!!wild}
          disabled={!wild && (!canEdit || (!data.assimilationPoints && data.determinationPoints < 2))}
          onClick={() => onWild(wild ? null : first)}
        >
          Agir por Instinto · {data.assimilationPoints ? "1 ◀" : "2 ▶"}
        </button>
        {!wild && favorite}
      </div>
      <div className="af-stats" data-edit={editing}>
        {([ASSIMILACAO_INSTINCTS, ASSIMILACAO_KNOWLEDGES, ASSIMILACAO_PRACTICES] as const).map((list, i) => (
          <Fragment key={i}>
            {i === 1 && (
              <>
                <div className="af-row af-switch no-print" role="group" aria-label="Combinar com">
                  <button
                    aria-pressed={!wild && group === 1}
                    onClick={() => {
                      onWild(null);
                      setGroup(1);
                    }}
                  >
                    <Brain size={15} /> Conhecimentos · d10
                  </button>
                  <button
                    aria-pressed={!wild && group === 2}
                    onClick={() => {
                      onWild(null);
                      setGroup(2);
                    }}
                  >
                    <Wrench size={15} /> Práticas · d10
                  </button>
                  {wild && (
                    <button
                      aria-pressed="true"
                      onClick={() => onWild(null)}
                      title="Voltar ao teste com aptidão"
                    >
                      <Zap size={15} /> 2º Instinto · d12
                    </button>
                  )}
                </div>
                {wild && (
                  <label>
                    Segundo Instinto{" "}
                    <select value={wild} onChange={(e) => onWild(e.target.value as Instinct)}>
                      {ASSIMILACAO_INSTINCTS.map((i) => (
                        <option value={i.key} key={i.key}>
                          {i.label}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </>
            )}
            <div className="af-group" data-inactive={!!i && (!!wild || group !== i)}>
              <h3 className={i ? "hidden print:block" : ""}>
                {["Instintos", "Conhecimentos", "Práticas"][i]} · <span className="font-mono-num">{i ? "d10" : "d6"}</span>
              </h3>
              {list.map(({ key, label }) => {
                const n = values[key],
                  { group } = price(data, key);
                const adjust = (delta: number) =>
                  patch((d) => ({
                    ...d,
                    [group]: { ...d[group], [key]: n + delta },
                  }));
                return (
                  <div key={key} className="af-stat" data-instinct={!i ? key : undefined}>
                    {editing && (
                      <button
                        aria-label={"Diminuir " + label}
                        disabled={n <= (i ? 0 : 1)}
                        onClick={() => adjust(-1)}
                      >
                        −
                      </button>
                    )}
                    <button
                      aria-pressed={first === key || other === key}
                      onClick={() => {
                        if (!i) onFirst(key as Instinct);
                        else {
                          onWild(null);
                          onSecond(key as Apt);
                        }
                      }}
                    >
                      {!i && <InstinctArt kind={key as Instinct} />}
                      <span>
                        {label}
                        <small>{ranks[key][n] ?? "Excepcional"}</small>
                      </span>
                      <b>{n}</b>
                    </button>
                    {editing && (
                      <button aria-label={"Aumentar " + label} disabled={n >= 8} onClick={() => adjust(1)}>
                        +
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </Fragment>
        ))}
      </div>
    </div>
  );
}

export function Pack({ data, patch, canEdit, characterId }: Props & { characterId: string }) {
  const items = data.equipment;
  const [dragged, setDragged] = useState("");
  const moving = items.find(i => i.id === dragged);
  const [adding, setAdding] = useState<Location | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  function openSlot(location: NonNullable<typeof adding>) {
    choose("");
    setAdding(location);
    dialog.current?.showModal();
  }
  const [removing, setRemoving] = useState(false);
  const [chosen, choose] = useState("");
  const item = items.find((i) => i.id === chosen);
  const strike = item && strikeOf(item);
  const target = item && locationOf(item) === "body" ? "bag" : "body";
  function save(row: Item) {
    patch((d) => ({ ...d, equipment: storeItem(d.equipment, row) }));
    choose(row.id);
    dialog.current?.close();
  }
  const { body, bag, capacity } = inventory(items);
  const change = (fn: (row: Item) => Item) =>
    patch((d) => ({
      ...d,
      equipment: d.equipment.map((i) => (i.id === chosen ? fn(i) : i)),
    }));
  const set = (delta: Partial<Item>) => change((i) => ({ ...i, ...delta }));
  function slot(i: Item) {
    return (
      <button
        key={i.id}
        draggable={canEdit && !!size(i)}
        data-broken={grade(i) === 0 || undefined}
        data-place={locationOf(i)}
        onDragStart={event => {
          if (!canEdit || !size(i)) return event.preventDefault();
          event.dataTransfer.effectAllowed = "move";
          event.dataTransfer.setData("application/x-assim-item", i.id);
          setDragged(i.id);
        }}
        onDragEnd={() => setDragged("")}
        aria-pressed={chosen === i.id}
        style={{ gridColumn: size(i) === 2 ? "span 2" : "auto" }}
        onClick={() => choose(chosen === i.id ? "" : i.id)}
      >
        <i className="af-item-icon"><Package size={22} aria-hidden />
        {grade(i) === 0 && <svg className="af-fracture" aria-hidden viewBox="0 0 24 24">
          <path d="M15 0L9 8L14 11L7 16L12 18L8 24M14 11L19 10L22 14" />
        </svg>}</i>
        <b>{i.name}</b>
        <small>
          {grade(i)} · {qualities[grade(i)]}
        </small>
        <span aria-label={(i.wear ?? 0) + " Pressões"}>
          {"●".repeat(Math.max(0, Math.min(6, i.wear ?? 0)))}
          {"○".repeat(Math.min(6, Math.max(0, grade(i) - (i.wear ?? 0))))}
        </span>
        {uses(i) != null && (
          <small>
            {uses(i)}/{maxUses(i)} usos
          </small>
        )}
      </button>
    );
  }
  return (
    <div className="af-file">
      {(["body", "bag"] as const).map((k) => {
        const used = k === "body" ? body : bag,
          limit = k === "body" ? 3 : capacity;
        const destination = canEdit && moving && locationOf(moving) !== k ? relocate(moving, k) : null;
        const fits = destination && storeItem(items, destination) !== items;
        return (
          <div key={k} data-storage={k} data-drop={destination ? (fits ? "yes" : "no") : undefined}
            onDragOver={event => {
              if (!fits) return;
              event.preventDefault();
              event.dataTransfer.dropEffect = "move";
            }}
            onDrop={event => {
              if (!destination || !fits || event.dataTransfer.getData("application/x-assim-item") !== dragged) return;
              event.preventDefault();
              setDragged("");
              save(destination);
            }}>
            <h3>
              {k === "body" ? "No corpo" : "Mochila"} · <span className="font-mono-num">{used}/{limit}</span>
              {destination && <small> · {fits ? "Solte aqui" : "Sem espaço"}</small>}
            </h3>
            {used > limit && <p role="alert">Excesso de {used - limit} espaço(s). Redistribua os itens.</p>}
            <div className="af-slots">
              {items.filter((i) => place(i) === k && size(i) > 0).map(slot)}
              {used < limit && canEdit && (
                <button
                  className="af-empty no-print"
                  style={{ gridColumn: "span " + (3 - (used % 3)) }}
                  aria-label={k === "body" ? "Adicionar ao corpo" : "Adicionar à mochila"}
                  onClick={() => openSlot(k)}
                >
                  <b>+ Adicionar</b>
                  <small>{limit - used} {limit - used === 1 ? "espaço livre" : "espaços livres"}</small>
                </button>
              )}
            </div>
          </div>
        );
      })}
      {canEdit && (
        <button className="af-action no-print" onClick={() => openSlot("discrete")}>
          + Discreto · 0 espaços
        </button>
      )}
      <FieldDialog wide section="Mochila"
        title={item ? "Editar equipamento" : adding ? "Adicionar · " + locations[adding] : "Adicionar equipamento"}
        ref={dialog}
        onClose={() => setAdding(null)}
      >
        {adding && canEdit && (
          <GearEditor
            items={items}
            destination={adding}
            existing={item}
            save={save}
          />
        )}
      </FieldDialog>
      {items.some((i) => !size(i)) && (
        <>
          <h3>Discretos · <span className="font-mono-num">0</span> espaços</h3>
          <div className="af-slots">{items.filter((i) => !size(i)).map(slot)}</div>
        </>
      )}
      {item && (
        <fieldset className="af-item" disabled={!canEdit}>
          <legend>{item.name}</legend>
          {item.perfilArsenal?.tags?.join(" · ")}
          <div className="ag-actions no-print">
            <button
              onClick={() => {
                setAdding(locationOf(item));
                dialog.current?.showModal();
              }}
            >
              Editar item
            </button>
            <button
              disabled={storeItem(items, relocate(item, target)) === items}
              onClick={() => save(relocate(item, target))}
            >
              {target === "bag" ? "Guardar na Mochila" : "Sacar p/ Corpo"}
            </button>
            {uses(item) != null && (
              <button disabled={!uses(item)} onClick={() => change(consume)}>
                Usar (−1 uso)
              </button>
            )}
            {strike && (
              <>
                <button
                  disabled={!grade(item)}
                  onClick={() => requestDiceRoll(gearRoll(item, characterId, false))}
                >
                  Atacar
                </button>
                <button
                  className="af-primary"
                  disabled={!grade(item)}
                  onClick={() => requestDiceRoll(gearRoll(item, characterId, true))}
                >
                  {strike.die === "fixo"
                    ? "Dano fixo · " + strike.count
                    : "Rolar dano · " + strike.count + strike.die}
                </button>
              </>
            )}
          </div>
          <label>
            Qualidade{" "}
            <select value={grade(item)} onChange={(e) => change((i) => setGrade(i, +e.target.value))}>
              {qualities.map((q, n) => (
                <option value={n} key={q}>
                  {n} · {q}
                </option>
              ))}
            </select>
          </label>
          <PointControls label="pressão do item"
            lower={item.wear ? () => change(i => ({ ...i, wear: Math.max(0, (i.wear ?? 0) - 1) })) : undefined}
            raise={grade(item) ? () => change(wear) : undefined}>
            <span aria-live="polite">Pressão · {item.wear ?? 0}/{grade(item)}</span>
          </PointControls>
          {grade(item) > 3 && (
            <label>
              Sucessos usados na sessão{" "}
              <select value={item.bonuses ?? 0} onChange={(e) => set({ bonuses: +e.target.value })}>
                {Array.from({ length: grade(item) - 2 }, (_, n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
          )}
          <label>
            Usos do artefato{" "}
            <select
              value={uses(item) ?? ""}
              onChange={(e) => set({ uses: e.target.value === "" ? null : +e.target.value })}
            >
              <option value="">Sem contador</option>
              {Array.from({ length: 1 + Math.min(99, maxUses(item)) }, (_, n) => n).map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <textarea
            aria-label="Observações do item"
            value={item.notes ?? ""}
            onChange={(e) => set({ notes: e.target.value })}
          />
          <button className="af-danger" onClick={() => setRemoving(true)}>Remover item</button>
          {removing && canEdit && (
            <FieldDecision section="Mochila" title="Remover item?" danger accept="Remover"
              onClose={() => setRemoving(false)}
              onAccept={() => {
                patch((d) => ({ ...d, equipment: d.equipment.filter((i) => i.id !== chosen) }));
                setRemoving(false);
                choose("");
              }}>
              <p>{item.name} sairá do inventário.</p>
            </FieldDecision>
          )}
        </fieldset>
      )}
    </div>
  );
}
