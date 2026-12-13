import { InstinctArt } from "./wizard/AssimilacaoScenes";
import { Package } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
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
  const [target, setTarget] = useState("");
  function finish(mutation?: string) {
    patch((p) => clarity(p, target, mutation));
    dialog.current?.close();
  }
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
    <div className="af-file">
      <h3>Propósitos</h3>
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
              <select
                aria-label={"Estado · " + label}
                disabled={!canEdit}
                value={p.state}
                onChange={(e) => edit({ state: e.target.value as typeof p.state })}
              >
                <option value="ativo">Ativo</option>
                <option value="inerte">Inerte</option>
                {p.state === "clareza" && <option value="clareza">Cumprido</option>}
              </select>
              {canEdit && p.state === "ativo" && (
                <button
                  disabled={!p.text.trim()}
                  onClick={() => {
                    setTarget(p.id);
                    dialog.current?.showModal();
                  }}
                >
                  ✦ Clareza
                </button>
              )}
            </div>
            <textarea
              aria-label={label}
              rows={2}
              disabled={!canEdit}
              value={p.text}
              placeholder="Escreva o propósito…"
              onChange={(e) => edit({ text: e.target.value })}
            />
          </div>
        );
      })}
      <dialog className="af-dialog" ref={dialog} aria-label="Clareza de propósito">
        <h3>Clareza de propósito</h3>
        <p>{purposes.find((p) => p.id === target)?.text}</p>
        <button disabled={!canEdit || data.determinationLevel >= 10} onClick={() => finish()}>
          Recuperar 1 nível de Determinação
        </button>
        <p>Ou neutralize uma Pressão de uma Inoportuna.</p>
        {data.mutations
          .filter((m) => m.category === "inoportuna" && m.pressures > 0)
          .map((m) => (
            <button key={m.id} disabled={!canEdit} onClick={() => finish(m.id)}>
              {m.name} · {m.pressures} → {m.pressures - 1}
            </button>
          ))}
        {!data.mutations.some((m) => m.category === "inoportuna" && m.pressures > 0) && (
          <small>Sem Pressões para neutralizar.</small>
        )}
        <button onClick={() => dialog.current?.close()}>Cancelar</button>
      </dialog>
    </div>
  );
}

export function Monitor({ data, patch, canEdit, rest }: Props & { rest: () => void }) {
  const [amount, setAmount] = useState(1);
  const per = getHealthPerLevel(data.instincts.potencia, data.instincts.resolucao);
  const index = Math.min(5, Math.floor(data.healthDamage / per)),
    level = ASSIMILACAO_HEALTH_LEVELS[index];
  const left = 6 * per - data.healthDamage;
  const effective = Math.min(6, level.level + (data.treatment ?? 0)),
    weekly = effective <= 4;
  const recovery = getNaturalRecoveryAmount(data, weekly ? "week" : "rest");
  return (
    <div className="af-health" data-band={index < 2 ? "healthy" : index < 4 ? "hurt" : "critical"}>
      <div className="af-pulse">
        <div>
          <strong>{left ? level.label : "Saúde esgotada"}</strong>
          <b>
            {left} / {6 * per} PS
          </b>
        </div>
        <svg viewBox="0 0 360 44" preserveAspectRatio="none" aria-hidden>
          <path d="M0 25H50l6-6 6 6h17l7 10 7-32 9 38 6-16h22l9-9 9 9h75l7-4 7 4h14l6 10 7-32 9 38 6-16h23l8-9 9 9h41" />
        </svg>
      </div>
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
      <div className="af-row no-print">
        <input
          aria-label="Quantidade de dano"
          type="number"
          min={1}
          max={per * 6}
          value={amount}
          onChange={(e) => setAmount(Math.min(per * 6, Math.max(1, Math.trunc(+e.target.value))))}
        />
        <button disabled={!canEdit || !left} onClick={() => patch((p) => damage(p, p.healthDamage + amount))}>
          Sofrer dano
        </button>
        <button
          disabled={!canEdit || !data.healthDamage}
          onClick={() => patch((p) => damage(p, p.healthDamage - 1))}
        >
          Curar 1
        </button>
      </div>
      <label>
        Tratamento médico{" "}
        <select
          disabled={!canEdit || !data.healthDamage}
          value={data.treatment ?? 0}
          onChange={(e) => patch((p) => ({ ...p, treatment: +e.target.value }))}
        >
          {Array.from({ length: 6 }, (_, n) => (
            <option key={n} value={n}>
              {n ? "+" + n + " para recuperação" : "Sem tratamento"}
            </option>
          ))}
        </select>
      </label>
      <small>
        {effective < 3 ? "Sem recuperação natural" : weekly ? "Repouso semanal" : "Repouso completo"} · {per} PS
        por nível
      </small>
      <div className="af-row no-print">
        <button
          disabled={!canEdit || !recovery}
          onClick={() =>
            patch((p) => damage(p, p.healthDamage - getNaturalRecoveryAmount(p, weekly ? "week" : "rest")))
          }
        >
          Recuperar +{recovery} PS
        </button>
        <button
          disabled={!canEdit}
          title="Recupera Determinação e Saúde elegível em boas condições"
          onClick={rest}
        >
          Repouso de 8 h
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
      <h3 aria-live="polite">Evoluir · {data.xpDisponivel} XP livres</h3>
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
        <button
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
      <div className="af-dice" key={first + other} aria-hidden>
        {dice.map((die, i) => (
          <span key={i} data-die={die}>
            {die}
          </span>
        ))}
      </div>
      <div className="af-row">
        <button disabled={!canEdit || (!!wild && !data.assimilationPoints)} onClick={() => roll(false)}>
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
  return (
    <div className="af-pool">
      <div className="af-row no-print">
        <button
          aria-pressed={!!wild}
          disabled={!wild && (!canEdit || !data.assimilationPoints)}
          onClick={() => onWild(wild ? null : first)}
        >
          Agir por Instinto · 1 ◀
        </button>
        {!wild && favorite}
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
      <div className="af-stats" data-edit={editing}>
        {([ASSIMILACAO_INSTINCTS, ASSIMILACAO_KNOWLEDGES, ASSIMILACAO_PRACTICES] as const).map((list, i) => (
          <div key={i}>
            <h3>{["Instintos · d6", "Conhecimentos · d10", "Práticas · d10"][i]}</h3>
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
        ))}
      </div>
      {stage}
    </div>
  );
}

export function Pack({ data, patch, canEdit }: Props) {
  const items = data.equipment;
  const [chosen, choose] = useState("");
  const item = items.find((i) => i.id === chosen);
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
        aria-pressed={chosen === i.id}
        style={{ gridColumn: size(i) === 2 ? "span 2" : "auto" }}
        onClick={() => choose(chosen === i.id ? "" : i.id)}
      >
        <Package size={22} aria-hidden />
        <b>{i.name}</b>
        <small>
          {grade(i)} · {qualities[grade(i)]}
        </small>
        <span aria-label={(i.wear ?? 0) + " Pressões"}>
          {"●".repeat(Math.max(0, Math.min(6, i.wear ?? 0)))}
          {"○".repeat(Math.min(6, Math.max(0, grade(i) - (i.wear ?? 0))))}
        </span>
        {uses(i) != null && <small>{uses(i)}/6 usos</small>}
      </button>
    );
  }
  return (
    <div className="af-file">
      {(["body", "bag"] as const).map((k) => {
        const used = k === "body" ? body : bag,
          limit = k === "body" ? 3 : capacity;
        return (
          <div key={k}>
            <h3>
              {k === "body" ? "No corpo" : "Mochila"} · {used}/{limit}
            </h3>
            {used > limit && <p role="alert">Excesso de {used - limit} espaço(s). Redistribua os itens.</p>}
            <div className="af-slots">
              {items.filter((i) => place(i) === k && size(i) > 0).map(slot)}
              {Array.from({ length: Math.max(0, Math.min(60, limit - used)) }, (_, n) => (
                <span key={n}>Livre</span>
              ))}
            </div>
          </div>
        );
      })}
      {items.some((i) => !size(i)) && (
        <>
          <h3>Discretos · 0 espaços</h3>
          <div className="af-slots">{items.filter((i) => !size(i)).map(slot)}</div>
        </>
      )}
      {item && (
        <fieldset className="af-item" disabled={!canEdit}>
          <legend>{item.name}</legend>
          {item.perfilArsenal?.tags?.join(" · ")}
          <label>
            Local{" "}
            <select
              value={place(item)}
              onChange={(e) =>
                set({
                  place: e.target.value as Item["place"],
                  notes: (item.notes ?? "").replace(/^(Corpo|Mochila)\s*·\s*/i, ""),
                })
              }
            >
              <option value="body">Corpo</option>
              <option value="bag">Mochila</option>
            </select>
          </label>
          <label>
            Porte{" "}
            <select value={size(item)} onChange={(e) => set({ size: +e.target.value })}>
              <option value="0">Discreto</option>
              <option value="1">Comum</option>
              <option value="2">Pesado</option>
            </select>
          </label>
          <label>
            Espaçoso ×{" "}
            <input
              type="number"
              min={0}
              max={20}
              value={item.room ?? 0}
              onChange={(e) =>
                set({
                  room: Math.max(0, Math.min(20, Math.floor(+e.target.value))),
                })
              }
            />
          </label>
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
          <div className="af-row">
            <button disabled={!grade(item)} onClick={() => change(wear)}>
              +1 Pressão · {item.wear ?? 0}/{grade(item)}
            </button>
            <button disabled={!item.wear} onClick={() => set({ wear: (item.wear ?? 0) - 1 })}>
              −1 Pressão
            </button>
          </div>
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
              {[6, 5, 4, 3, 2, 1, 0].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <textarea
            aria-label="Observações do item"
            value={item.notes ?? ""}
            onChange={(e) => set({ notes: e.target.value })}
          />
          <button
            onClick={() => {
              if (window.confirm("Remover " + item.name + "?")) {
                patch((d) => ({
                  ...d,
                  equipment: d.equipment.filter((i) => i.id !== chosen),
                }));
                choose("");
              }
            }}
          >
            Remover item
          </button>
        </fieldset>
      )}
    </div>
  );
}
