import { GammaHelp } from "./GammaHelp";
import { safeUuid } from "@/lib/utils";
import { createContext, useContext, useState, useEffect, useRef } from "react";
import { Eye } from "lucide-react";
import {
  skills,
  attributes,
  advance,
  budget,
  defaults,
  dice,
  finish,
  limits,
  loss,
  prepare,
  rollFace,
  step,
  tier,
  vocations,
  type Gamma,
  type Result,
  type Attempt,
  type Bond,
  type Phase,
} from "./gamma";
import type { OrdemMetersData } from "./ordemDossierData";

export type Sheet = {
  cid: string;
  id: string;
  visible: boolean;
  g: Gamma;
  m: OrdemMetersData;
  pdLimit: number;
  armor: number;
  busy: boolean;
  values: Record<string, number>;
  value: (k: string) => number;
  save: (
    patch: Partial<Gamma>,
    fields?: Record<string, unknown>,
    result?: Result,
    peer?: { id: string; rev: number },
  ) => Promise<boolean>;
  scene: (mission: boolean) => void;
  spend: () => Record<string, unknown>;
};
export const GammaContext = createContext<Sheet | null>(null);
export const useGamma = () => useContext(GammaContext);
const names = Object.entries(attributes);
const grades = ["Neutra", "Afinidade", "Vínculo", "Devoção"];
const bondDie = [0, 6, 8, 12];
function Numeric({
  label,
  n,
  set,
  max,
  min = 0,
}: {
  label: string;
  n: number;
  set: (v: number) => void;
  max?: number;
  min?: number;
}) {
  return (
    <label>
      {label}
      <input
        type="number"
        min={min}
        max={max}
        value={n}
        onChange={(e) => set(Math.max(min, Math.min(max ?? 999, Math.trunc(+e.target.value))))}
      />
    </label>
  );
}
function Settings({ s, set }: { s: typeof defaults; set: (v: typeof defaults) => void }) {
  return (
    <div className="gx-pair">
      {(["bonus1", "bonus2"] as const).map((k, i) => (
        <label key={k}>
          Dado bônus {i + 1}
          <select value={s[k]} onChange={(e) => set({ ...s, [k]: +e.target.value })}>
            {[0, ...dice].map((d) => (
              <option key={d} value={d}>
                {d ? "d" + d : "Nenhum"}
              </option>
            ))}
          </select>
        </label>
      ))}
      {(["attr", "training", "mod", "damage"] as const).map((k, i) => (
        <Numeric
          key={k}
          label={["Passos · atributo", "Passos · treino", "Modificador", "Dano adicional"][i]}
          min={-99}
          max={i === 3 ? 999 : 2}
          n={s[k]}
          set={(v) => set({ ...s, [k]: v })}
        />
      ))}
    </div>
  );
}
function Bonds() {
  const { g, m, save, values } = useGamma()!;
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [degree, setDegree] = useState(1);
  const [id, edit] = useState("");
  const used = g.bonds.reduce((n, b) => n + b.degree, 0);
  const cap = budget(values.emo ?? 4, g.vocation, tier(m.level));
  const next = [
    ...g.bonds.filter((b) => b.id !== id),
    { name: name.trim(), note, degree, id: id || "new", used: g.bonds.find((b) => b.id === id)?.used ?? false },
  ];
  const fits = (rows: Bond[]) =>
    g.readySheet
      ? grades.every((_, i) => rows.filter((b) => b.degree === i).length <= (i ? 1 : 2))
      : rows.reduce((n, b) => n + b.degree, 0) <= cap;
  return (
    <details>
      <summary>Relações · {g.readySheet ? g.bonds.length + "/5" : used + "/" + cap}</summary>
      <label>
        <input type="checkbox" checked={g.readySheet} onChange={() => save({ readySheet: !g.readySheet })} />{" "}
        Personagem pronto
      </label>
      <small>
        {g.readySheet
          ? "2 neutras e uma de cada grau"
          : "Emoção ÷ 2" + (g.vocation === "Cativante" ? " + " + (tier(m.level) + 1) + " de Cativante" : "")}
      </small>
      {!fits(g.bonds) && <strong>Distribuição excedida. Revise os graus.</strong>}
      {g.bonds.map((b) => (
        <article key={b.id}>
          <strong>
            {b.name} · {grades[b.degree]}
          </strong>
          <p>{b.note}</p>
          <button
            onClick={() => {
              edit(b.id);
              setName(b.name);
              setNote(b.note);
              setDegree(b.degree);
            }}
          >
            Editar
          </button>
          {b.used ? (
            " Usada nesta missão"
          ) : (
            <button
              onClick={() => {
                if (confirm("Remover " + b.name + "?")) save({ bonds: g.bonds.filter((x) => x !== b) });
              }}
            >
              Remover
            </button>
          )}
          {b.degree > 0 && !b.used && (
            <small>
              +d{bondDie[b.degree]} no teste
              {b.degree >= 2 ? " · Motivar outra pessoa com 2d" + (b.degree === 2 ? 4 : 8) + " PD" : ""}
              {b.degree === 3 ? " · Ação extra em defesa do alvo" : ""}
            </small>
          )}
          {b.degree >= 2 && !b.used && (
            <button
              onClick={() => {
                const why = prompt("Como você ajuda " + b.name + "?");
                if (!why?.trim()) return;
                const d = b.degree === 2 ? 4 : 8;
                save({
                  bonds: g.bonds.map((x) => (x === b ? { ...b, used: true } : x)),
                  warn:
                    b.name +
                    " · " +
                    why +
                    " · Recuperar " +
                    (rollFace(d) + rollFace(d)) +
                    " PD na ficha de destino.",
                });
              }}
            >
              Motivar
            </button>
          )}
          {b.degree === 3 && !b.used && !g.extraAction && (
            <button
              onClick={() => {
                if (confirm("A pessoa está em perigo e será beneficiada?"))
                  save({ extraAction: true, bonds: g.bonds.map((x) => (x === b ? { ...b, used: true } : x)) });
              }}
            >
              Ação extra
            </button>
          )}
        </article>
      ))}
      <input
        placeholder="Nome da relação"
        aria-label="Nome da relação"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
      <input
        placeholder="Natureza e descrição"
        aria-label="Descrição da relação"
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <div>
        {grades.map((l, i) => (
          <button key={l} title={l} aria-label={l} aria-pressed={degree === i} onClick={() => setDegree(i)}>
            {i ? "◆".repeat(i) : "○"}
          </button>
        ))}{" "}
        {grades[degree]}
      </div>
      <button
        disabled={!name.trim() || (!fits(next) && used <= next.reduce((n, b) => n + b.degree, 0))}
        onClick={async () => {
          if (await save({ bonds: next.map((b) => (b.id === "new" ? { ...b, id: safeUuid() } : b)) })) {
            edit("");
            setName("");
            setNote("");
          }
        }}
      >
        {id ? "Salvar relação" : "Adicionar relação"}
      </button>
    </details>
  );
}
export function GammaPanel() {
  const { g, m, save, scene, busy, values, pdLimit, armor, spend } = useGamma()!;
  const [resume, setResume] = useState(false);
  const [s, set] = useState(g.settings);
  const [section, show] = useState(0);
  const [amount, change] = useState(1);
  const [heal, curing] = useState(false);
  const [shield, protect] = useState(false);
  const [emotional, choose] = useState(false);
  const [attr, select] = useState("fis");
  const rank = tier(m.level),
    role = m.identity.role,
    a = role === "Analista",
    x = role === "Executor",
    v = role === "Vigilante",
    last = g.last;
  const [pv, pd] = limits(m.level, values.fis ?? 4, values.emo ?? 4, g.nature, g.vocation);
  const key = emotional ? "pd" : "pv",
    temp = emotional ? "tempPD" : "tempPV",
    guard = shield && !emotional && armor > 0;
  const cure = Math.min(
    emotional ? pdLimit : m.pvMax,
    m[key] + amount + (heal && g.vocation === "Curandeiro" ? rank + 2 : 0),
  );
  const hit = loss(m[key], g[temp], amount, guard);
  function end(p: Phase) {
    if (p !== "rodada" && !confirm("Confirmar fim de " + p + "?")) return;
    if (p === "cena" || p === "missão") scene(p === "missão");
    else save(advance(g, p));
  }
  return (
    <section className="gx">
      {g.pending && (
        <button className="gx-main" disabled={busy} onClick={() => setResume(true)}>
          Resolver {g.pending.name}
        </button>
      )}
      {resume && g.pending && <GammaTest close={() => setResume(false)} />}
      <fieldset disabled={busy || !!g.pending}>
        <details open>
          <summary>
            {a
              ? "Análise · " + g.analysis + "/4"
              : x
                ? "Ímpeto · " + g.impulse + "/3"
                : v
                  ? "Prontidão · " +
                    (g.readyUsed ? "usada" : m.pd + g.tempPD < 2 ? "PD insuficientes" : "disponível")
                  : "Escolha o perfil na identidade"}
          </summary>
          {a && (
            <>
              <p>Gaste uma ação para analisar. Após rolar, cada marcador altera uma face em ±1.</p>
              <button disabled={g.analysis >= 4} onClick={() => save({ analysis: Math.min(4, g.analysis + 2) })}>
                Analisar (+2)
              </button>
            </>
          )}
          {x && (
            <>
              <p>
                Uma falha relevante concede um espaço. Use 1 para +d4 ao rolar ou 3 para elevar um atributo nesta
                cena.
              </p>
              <button
                disabled={!last?.outcome.startsWith("Falha") || last.claimed || g.impulse === 3}
                onClick={() =>
                  last && save({ impulse: g.impulse + 1, last: { ...last, relevant: true, claimed: true } })
                }
              >
                Registrar falha relevante
              </button>
              <select aria-label="Elevar atributo" value={attr} onChange={(e) => select(e.target.value)}>
                {names.map(([k, l]) => (
                  <option key={k} value={k}>
                    {l}
                  </option>
                ))}
              </select>
              <button
                disabled={g.impulse < 3 || !!g.raised || (values[attr] ?? 4) >= 12}
                onClick={() => save({ raised: attr, impulse: 0 })}
              >
                Elevar (3)
              </button>
              {g.raised && <small>{attributes[g.raised as keyof typeof attributes]} +1 passo nesta cena</small>}
            </>
          )}
          {v && <p>Uma vez por rodada, gaste 2 PD para rerrolar um dado diferente de 1. Mantenha a nova face.</p>}
          {(a || x) && (
            <details>
              <summary>Ajustar contador</summary>
              {Array.from({ length: a ? 5 : 4 }, (_, i) => (
                <button key={i} onClick={() => save(a ? { analysis: i } : { impulse: i })}>
                  {i}
                </button>
              ))}
            </details>
          )}
        </details>
        <div className="gx-fear" data-active={!!g.fear}>
          <Eye size={19} /> Pavor {g.fear ? "d" + g.fear : "—"}
          <button disabled={g.fear === 12} onClick={() => save({ fear: g.fear ? step(g.fear, 1) : 6 })}>
            Receber
          </button>
          {!!g.fear && <button onClick={() => save({ fear: 0 })}>Encerrar</button>}
        </div>
        {g.warn && <p role="status">{g.warn}</p>}
        <div className="gx-tabs">
          {["Estatísticas", "Informações", "Ajustes"].map((item, i) => (
            <button key={item} aria-pressed={section === i} onClick={() => show(i)}>
              {item}
            </button>
          ))}
        </div>
        <div hidden={section !== 0}>
          <p>
            Cena {g.scene} · Rodada {g.round} · Patamar +{rank}
          </p>
          <p>
            Lesão · DT {7 + 3 * m.injuries} &nbsp; Trauma · DT {7 + 3 * m.traumas}
          </p>
          {last && (
            <details>
              <summary>
                {last.name} · {last.total}
              </summary>
              {last.outcome} · DT {last.dt}
              {last.sources?.length ? <small>{last.sources.join(" · ")}</small> : null}
              <p>
                {last.raw.join(" + ")} → {last.rolls.join(" + ")} · RA {last.high} · RB {last.low} · Dano{" "}
                {last.potential}
              </p>
            </details>
          )}
        </div>
        <div hidden={section !== 2}>
          <Settings s={s} set={set} />
          <button onClick={() => save({ settings: s })}>Aplicar aos testes</button>
          <button
            onClick={() => {
              set(defaults);
              save({ settings: defaults });
            }}
          >
            Limpar ajustes
          </button>
          <p>
            Lesão · {m.injuries} testes · DT {7 + 3 * m.injuries}
            <br />
            Trauma · {m.traumas} testes · DT {7 + 3 * m.traumas}
          </p>
          <div className="gx-pair">
            <Numeric label="Quantidade" n={amount} set={change} />
            <label>
              Recurso
              <select value={key} onChange={(e) => choose(e.target.value === "pd")}>
                <option value="pv">Vida</option>
                <option value="pd">PD</option>
              </select>
            </label>
          </div>
          {!emotional && armor > 0 && (
            <label>
              <input type="checkbox" checked={shield} onChange={() => protect(!shield)} /> Armadura −10 ({armor})
            </label>
          )}
          <p>
            {key.toUpperCase()} {m[key]} → {hit.current} · Temporários {g[temp]} → {hit.temp}
          </p>
          <button
            disabled={!amount}
            onClick={() =>
              save(
                {
                  [temp]: hit.temp,
                  warn:
                    hit.current === 0 && amount > (guard ? 10 : 0) + g[temp]
                      ? "Verifique " + (emotional ? "Trauma" : "Lesão") + " nas consequências."
                      : "",
                },
                { ["meters." + key]: hit.current, ...(guard ? spend() : {}) },
              )
            }
          >
            Sofrer dano
          </button>
          {g.vocation === "Curandeiro" && (
            <label>
              <input type="checkbox" checked={heal} onChange={() => curing(!heal)} /> Cura própria +{rank + 2}
            </label>
          )}
          <button onClick={() => save({}, { ["meters." + key]: cure })}>Recuperar até {cure}</button>
          <button onClick={() => save({ [temp]: amount })}>Definir temporários</button>
        </div>
        <div hidden={section !== 1}>
          <details open>
            <summary>Progressão · nível {m.level}</summary>
            <p>
              {["Iniciante", "Veterano", "Elite", "Lenda"][rank]} · Bônus +{rank}
            </p>
            {(["nature", "vocation"] as const).map((k) => (
              <label key={k}>
                {k === "nature" ? "Natureza" : "Vocação"}
                <select
                  value={g[k]}
                  onChange={(e) => save({ [k]: e.target.value, ...(k === "vocation" ? { specialty: "" } : {}) })}
                >
                  <option value="">Escolher</option>
                  {(k === "nature" ? ["Física", "Equilibrada", "Emocional"] : vocations).map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
            ))}
            {g.vocation === "Perito" && (
              <select
                aria-label="Especialidade"
                value={g.specialty}
                onChange={(e) => save({ specialty: e.target.value })}
              >
                <option value="">Perícia</option>
                {skills.map((s) => (
                  <option key={s.name}>{s.name}</option>
                ))}
              </select>
            )}
            {g.vocation === "Marcial" && (
              <select
                aria-label="Proficiência"
                value={g.specialty}
                onChange={(e) => save({ specialty: e.target.value })}
              >
                <option value="">Proficiência</option>
                <option>Históricas</option>
                <option>Táticas</option>
              </select>
            )}
            {g.vocation === "Observador" && (
              <p>
                Investigar permite escolher duas perícias do ponto de interesse. Em Examinar, marque o bônus do
                Observador.
              </p>
            )}
            {g.vocation === "Cativante" && <p>Na criação, pode começar com mais um ponto alocado.</p>}
            {g.vocation === "Focado" && (
              <select aria-label="Foco" value={g.specialty} onChange={(e) => save({ specialty: e.target.value })}>
                <option value="">Atributo</option>
                {names.map(([k, l]) => (
                  <option key={k} value={k}>
                    {l}
                  </option>
                ))}
              </select>
            )}
            {g.vocation === "Curandeiro" && <p>Curas +{rank + 2} pontos</p>}
            {g.vocation === "Mentor" && <p>Ajudar · DT 7. Ofereça sua RA ao aliado.</p>}
            {g.vocation === "Talentoso" &&
              (["talent1", "talent2"] as const)
                .slice(0, rank >= 2 ? 2 : 1)
                .map((k) => (
                  <input
                    key={k}
                    placeholder="Poder escolhido"
                    defaultValue={g[k]}
                    onBlur={(e) => save({ [k]: e.target.value })}
                  />
                ))}
            {g.nature && (
              <button
                onClick={() =>
                  save(
                    {},
                    {
                      "meters.pvMax": pv,
                      "meters.pv": Math.min(pv, m.pv),
                      pdLimit: pd,
                      "meters.pd": Math.min(pd, m.pd),
                    },
                  )
                }
              >
                Aplicar máximos · {pv} PV / {pd} PD
              </button>
            )}
          </details>
          <Bonds />
        </div>
        <details>
          <summary>Avançar a sessão</summary>
          {(["rodada", "cena", "missão", "descanso"] as const).map((p) => (
            <button key={p} onClick={() => end(p)}>
              {p === "descanso" ? "Descanso · renovar relações" : "Fim de " + p}
            </button>
          ))}
        </details>
      </fieldset>
      <Help />
    </section>
  );
}

type TestProps = {
  skill?: string;
  attribute?: string;
  close: () => void;
  weapon?: { name: string; highBonus: number; accuracy: number; capacity?: number };
  rounds?: number;
};
export function GammaTest({ skill, attribute = "fis", close, weapon, rounds }: TestProps) {
  const { g, m, value, save, busy } = useGamma()!;
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  const [attr, select] = useState(attribute);
  const [s, set] = useState(g.settings);
  const [dt, target] = useState(7);
  const [mode, change] = useState("");
  const [boost, toggleBoost] = useState(false);
  const [voc, toggleVoc] = useState(false);
  const [bond, link] = useState("");
  const [reason, describe] = useState("");
  const role = m.identity.role,
    rank = tier(m.level),
    b = g.bonds.find((x) => x.id === bond && !x.used);
  const special =
    g.vocation === "Marcial" && weapon
      ? 6 + rank * 2
      : (g.vocation === "Focado" && attr === g.specialty) || (g.vocation === "Observador" && skill)
        ? 4 + rank * 2
        : 0;
  const cost =
    (mode === "control" ? 1 : mode === "embrace" ? 5 : 0) +
    (voc && special && g.vocation !== "Observador" ? rank + 2 : 0);
  const bonuses = [
    s.bonus1,
    s.bonus2,
    boost ? 4 : 0,
    b ? bondDie[b.degree] : 0,
    mode === "embrace" ? g.fear : 0,
    voc ? special : 0,
  ].filter(Boolean);
  const fear = !g.fear || mode === "embrace" ? 0 : mode === "control" ? step(g.fear, -1) : g.fear;
  const title = weapon?.name ?? skill ?? attributes[attr as keyof typeof attributes];
  let faces: number[] = [],
    warning = "";
  try {
    faces = prepare(value(attr), skill ? value(skill) : 4, bonuses, s.attr, s.training);
  } catch (e) {
    warning = (e as Error).message;
  }
  if (boost && (role !== "Executor" || !g.impulse)) warning = "Ímpeto indisponível. Reabra o teste.";
  if (cost > m.pd + g.tempPD) warning = "PD insuficientes.";
  if (weapon?.capacity && !rounds) warning = "Recarregue antes de atacar.";
  const mod =
    Math.min(2, s.mod + (weapon?.accuracy ?? 0)) +
    Number(rank === 3 && g.vocation === "Perito" && skill === g.specialty);
  function pay(n: number) {
    const r = loss(m.pd, g.tempPD, n);
    return { tempPD: r.temp, fields: { "meters.pd": r.current } };
  }
  function roll() {
    const raw = faces.map(rollFace),
      p = fear ? rollFace(fear) : 0;
    const pending: Attempt = {
      id: safeUuid(),
      attr,
      name: title,
      dt,
      faces,
      raw,
      rolls: raw,
      sources: [
        boost ? "Ímpeto" : "",
        b ? "Relação" : "",
        voc ? g.vocation : "",
        mode === "control" ? "Controlar" : mode === "embrace" ? "Abraçar" : "",
        s.bonus1 || s.bonus2 || s.attr || s.training ? "Ajustes" : "",
      ].filter(Boolean),
      fear: p,
      modifier: mod,
      attack: !!weapon,
      damage: s.damage + (weapon?.highBonus ?? 0),
      rerolled: false,
      cost,
    };
    const { tempPD, fields } = pay(cost);
    save(
      {
        pending,
        tempPD,
        impulse: g.impulse - Number(boost),
        fear: p === 1 ? 0 : g.fear,
        bonds: g.bonds.map((x) => (x === b ? { ...x, used: true } : x)),
        warn: b ? b.name + " · " + reason : "",
      },
      { ...fields, ...(weapon?.capacity ? { ["ammo." + weapon.name]: (rounds ?? 1) - 1 } : {}) },
    );
  }
  const r = g.pending;
  return (
    <dialog
      className="gx gx-dialog"
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <header>
        <strong>{r?.name ?? title}</strong>
        <button disabled={busy} aria-label="Fechar teste" onClick={close}>
          ×
        </button>
      </header>
      <fieldset disabled={busy}>
        {r ? (
          <Resolve key={r.id + r.rolls.join("-") + String(r.rerolled)} r={r} close={close} />
        ) : (
          <>
            <div className="gx-pair">
              <label>
                Atributo
                <select
                  value={attr}
                  onChange={(e) => {
                    select(e.target.value);
                    toggleVoc(false);
                  }}
                >
                  {names.map(([k, l]) => (
                    <option key={k} value={k}>
                      {l} · d{value(k)}
                    </option>
                  ))}
                </select>
              </label>
              <Numeric label="Dificuldade" n={dt} set={target} />
            </div>
            <details>
              <summary>Ajustes deste teste</summary>
              <Settings s={s} set={set} />
            </details>
            {role === "Executor" && (
              <button aria-pressed={boost} disabled={!g.impulse} onClick={() => toggleBoost(!boost)}>
                Ímpeto · +d4 (1/{g.impulse})
              </button>
            )}
            {!!special && (
              <button aria-pressed={voc} onClick={() => toggleVoc(!voc)}>
                {g.vocation === "Observador" ? "Examinar" : g.vocation} +d{special}{" "}
                {g.vocation === "Focado" && rank === 2 ? "· confirmar 4 PD com a mesa" : ""}
              </button>
            )}
            {!!g.fear && (
              <label className="gx-fear" data-active="true">
                <Eye /> Pavor d{g.fear}
                <select value={mode} onChange={(e) => change(e.target.value)}>
                  <option value="">Rolar à parte</option>
                  <option value="control">Controlar · 1 PD</option>
                  <option value="embrace">Abraçar · 5 PD</option>
                </select>
              </label>
            )}
            {g.bonds.some((x) => x.degree && !x.used) && (
              <label>
                Relação
                <select value={bond} onChange={(e) => link(e.target.value)}>
                  <option value="">Nenhuma</option>
                  {g.bonds
                    .filter((x) => x.degree && !x.used)
                    .map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.name} +d{bondDie[x.degree]}
                      </option>
                    ))}
                </select>
              </label>
            )}
            {b && (
              <input
                placeholder="Como essa relação ajuda?"
                value={reason}
                onChange={(e) => describe(e.target.value)}
              />
            )}
            <p>
              {faces.map((f) => "d" + f).join(" + ")} {mod ? (mod > 0 ? "+" + mod : mod) : ""}{" "}
              {fear ? " · Pavor d" + fear : ""}
            </p>
            {warning && <p role="alert">{warning}</p>}
            <button className="gx-main" disabled={!!warning || (!!b && !reason.trim())} onClick={roll}>
              Rolar · {cost} PD
            </button>
          </>
        )}
      </fieldset>
    </dialog>
  );
}
function Resolve({ r, close }: { r: Attempt; close: () => void }) {
  const { g, m, save } = useGamma()!;
  const [rolls, edit] = useState(r.rolls),
    [discard, drop] = useState(-1);
  const role = m.identity.role,
    analysis = role === "Analista";
  const n = rolls.reduce((sum, v, i) => sum + Math.abs(v - r.rolls[i]), 0);
  const result = finish(r, rolls, discard, false);
  if (n) result.sources = [...(r.sources ?? []), "Análise −" + n];
  function reroll(i: number) {
    const paid = loss(m.pd, g.tempPD, 2);
    save(
      {
        readyUsed: true,
        tempPD: paid.temp,
        pending: {
          ...r,
          rerolled: true,
          sources: [...(r.sources ?? []), "Prontidão"],
          cost: r.cost + 2,
          rolls: r.rolls.map((v, j) => (i === j ? rollFace(r.faces[i]) : v)),
        },
      },
      { "meters.pd": paid.current },
    );
  }
  return (
    <>
      <p>
        {attributes[r.attr as keyof typeof attributes]} · DT {r.dt} · {r.cost} PD
      </p>
      {!!r.fear && (
        <p className="gx-fear" data-active="true">
          <Eye /> Pavor {r.fear} · {r.fear === 1 ? "Efeito encerrado" : "Anula faces menores que " + r.fear}
        </p>
      )}
      {analysis && (
        <p>
          Análise · {g.analysis} → {g.analysis - n} <button onClick={() => edit(r.rolls)}>Desfazer ajustes</button>
        </p>
      )}
      {rolls.map((v, i) => (
        <div className="gx-row" key={i}>
          <b data-step={r.faces[i]}>{r.faces[i]}</b>
          <span>
            {r.raw[i]} → <strong>{v}</strong>
            {v < r.fear ? " · anulado" : ""}
          </span>
          {analysis &&
            [-1, 1].map((d) => (
              <button
                key={d}
                aria-label={(d < 0 ? "Diminuir" : "Aumentar") + " dado " + (i + 1)}
                disabled={
                  v + d < 1 ||
                  v + d > r.faces[i] ||
                  (n === g.analysis && Math.abs(v + d - r.rolls[i]) > Math.abs(v - r.rolls[i]))
                }
                onClick={() => edit(rolls.map((x, j) => (i === j ? v + d : x)))}
              >
                {d < 0 ? "−" : "+"}
              </button>
            ))}
          {role === "Vigilante" && (
            <button disabled={v === 1 || g.readyUsed || m.pd + g.tempPD < 2} onClick={() => reroll(i)}>
              Rerrolar · 2 PD
            </button>
          )}
          {rolls.length === 4 && (
            <button aria-pressed={discard === i} onClick={() => drop(i)}>
              Descartar
            </button>
          )}
        </div>
      ))}
      {rolls.length === 4 && discard < 0 ? (
        <p>Escolha um descarte.</p>
      ) : (
        <p aria-live="polite">
          <strong>
            {result.total} · {result.outcome}
          </strong>{" "}
          · RA {result.high} · RB {result.low}
          {r.attack ? " · Dano " + result.potential : ""}
        </p>
      )}
      {g.receipt?.status === "aceita" && <p>Resolva a ajuda em Recursos antes de publicar.</p>}
      <button
        className="gx-main"
        disabled={g.receipt?.status === "aceita" || (rolls.length === 4 && discard < 0)}
        onClick={async () => {
          if (await save({ analysis: g.analysis - n, pending: null, last: result }, {}, result)) close();
        }}
      >
        Confirmar e publicar
      </button>
    </>
  );
}

function Help() {
  const sheet = useGamma()!;
  return sheet.visible ? <GammaHelp sheet={sheet} /> : null;
}
