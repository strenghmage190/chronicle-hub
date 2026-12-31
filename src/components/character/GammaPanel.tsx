import { levelReward, promote, rewards, trainSkill } from "./gammaLevel";
import {actionsLeft, analysisCost, impulseAfter, readiness} from "./gammaProfiles";
import {
  reportAid,
  generalPower, automaticEffect,
  talentsFor,
  talentBonus,
  talentOptions,
  helpSteps,
  clueMissed,
  type GeneralPower,
} from "./gammaVocations";
import type { Decision } from "./GammaDecision";
import { Dices, X } from "lucide-react";
import { GammaStage } from "./GammaStage";
import { BondMember } from "./GammaSecret";
import { resolveCondition } from "./gammaConsequences";
import { GammaHelp } from "./GammaHelp";
import { safeUuid } from "@/lib/utils";
import { createContext, useContext, useState, useEffect, useRef } from "react";
import { FearControl, FearResult } from "./GammaFear";
import { fearPlan, fearState, criticalEffects, type FearMode } from "./gammaFear";
import {
  aptitudeFields,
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
  tier,
  vocations,
  vocationEffect,
  vocationSummary,
  trainingPenalty,
  progression,
  type Gamma,
  type Result,
  type Attempt,
  type Bond,
  type Phase,
} from "./gamma";
import type { OrdemMetersData } from "./ordemDossierData";

export type Sheet = {
  powers: GeneralPower[];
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
  ask: (request: Decision) => void;
  scene: (mission: boolean) => void;
  armImpulse?: boolean;
  setImpulse?: (active: boolean) => void;
  spend: () => Record<string, unknown>;
};
export const GammaContext = createContext<Sheet | null>(null);
export const useGamma = () => useContext(GammaContext);
const names = Object.entries(attributes);
const grades = ["Neutro", "Afinidade", "Vínculo", "Devoção"];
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
  const [draft, edit] = useState<string>();
  const clamp = (v: number) => Math.max(min, Math.min(max ?? 999, Math.trunc(v)));
  const adjust = (delta: number) => {
    edit(undefined);
    set(clamp(n + delta));
  };
  return (
    <div className="gx-number">
      <span>{label}</span>
      <div>
        <button type="button" aria-label={"Diminuir " + label} disabled={n <= min} onClick={() => adjust(-1)}>
          −
        </button>
        <input
          aria-label={label}
          inputMode={min < 0 ? "text" : "numeric"}
          value={draft ?? n}
          onFocus={(e) => e.currentTarget.select()}
          onBlur={() => edit(undefined)}
          onChange={(e) => {
            const raw = e.target.value;
            if (!(min < 0 ? /^-?\d*$/ : /^\d*$/).test(raw)) return;
            const value = clamp(Number(raw) || 0);
            edit(raw === "" || raw === "-" ? raw : String(value));
            set(value);
          }}
        />
        <button
          type="button"
          aria-label={"Aumentar " + label}
          disabled={n >= (max ?? 999)}
          onClick={() => adjust(1)}
        >
          +
        </button>
      </div>
    </div>
  );
}
function Settings({ s, set }: { s: typeof defaults; set: (v: typeof defaults) => void }) {
  return (
    <div className="gx-pair gx-settings">
      {(["bonus1", "bonus2"] as const).map((k, i) => (
        <div key={k} className="gx-bonus" role="group" aria-label={`Dado bônus ${i + 1}`}>
          <span>Dado bônus {i + 1}</span>
          <div>
            {[0, ...dice].map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={s[k] === d}
                aria-label={`Dado bônus ${i + 1} · ${d ? "d" + d : "Nenhum"}`}
                onClick={() => set({ ...s, [k]: s[k] === d ? 0 : d })}
              >
                {d ? (
                  <b className="gx-inline" data-step={d}>
                    {d}
                  </b>
                ) : (
                  "—"
                )}
              </button>
            ))}
          </div>
        </div>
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
function Bonds({ invoke }: { invoke: (id: string) => void }) {
  const { g, m, save, values, cid, busy, ask } = useGamma()!;
  const [uid, link] = useState("");
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [degree, setDegree] = useState(1);
  const [id, edit] = useState("");
  const used = g.bonds.reduce((n, b) => n + b.degree, 0);
  const cap = budget(values.emo ?? 4, g.vocation, tier(m.level));
  const next = [
    ...g.bonds.filter((b) => b.id !== id),
    {
      name: name.trim(),
      note,
      degree,
      uid,
      id: id || "new",
      used: g.bonds.find((b) => b.id === id)?.used ?? false,
    },
  ];
  function confirmDevotion(person: string, accept: () => void) {
    ask({
      title: "Confirmar Devoção?",
      message: `O jogador vinculado a ${person} poderá ler seu pecado se esta ficha for pública.`,
      action: "Revelar e vincular",
      accept,
    });
  }
  async function saveRelation() {
    if (await save({ bonds: next.map((b) => (b.id === "new" ? { ...b, id: safeUuid() } : b)) })) {
      link("");
      edit("");
      setName("");
      setNote("");
    }
  }
  const fits = (rows: Bond[]) =>
    g.readySheet
      ? grades.every((_, i) => rows.filter((b) => b.degree === i).length <= (i ? 1 : 2))
      : rows.reduce((n, b) => n + b.degree, 0) <= cap;
  return (
    <details open className="gx-relations">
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
      <p>
        Uma invocação por missão. Escolha a relação ao rolar um teste ligado à pessoa. O descanso narrativo
        renova os usos.
      </p>
      {!fits(g.bonds) && <strong>Distribuição excedida. Revise os graus.</strong>}
      {g.bonds.map((b) => (
        <article key={b.id}>
          <strong>
            {b.name} · {grades[b.degree]}
          </strong>
          <div className="gx-bond">
            {[1, 2, 3].map((i) => {
              const target = b.degree === i ? i - 1 : i;
              const bonds = g.bonds.map((x) => (x === b ? { ...x, degree: target } : x));
              return (
                <button
                  key={i}
                  aria-pressed={b.degree >= i}
                  aria-label={b.name + " · " + grades[target]}
                  disabled={busy || (!fits(bonds) && target > b.degree)}
                  onClick={() => {
                    if (target === 3 && b.uid) {
                      confirmDevotion(b.name, () => save({ bonds }));
                      return;
                    }
                    save({ bonds });
                  }}
                >
                  {b.degree >= i ? "◆" : "◇"}
                </button>
              );
            })}
          </div>
          <p>{b.note}</p>
          <button
            onClick={() => {
              link(b.uid ?? "");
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
                ask({
                  title: "Remover relação?",
                  message: `O vínculo com ${b.name} e sua descrição serão removidos desta ficha.`,
                  action: "Remover relação",
                  accept: () => save({ bonds: g.bonds.filter((x) => x !== b) }),
                });
              }}
            >
              Remover
            </button>
          )}
          {b.degree > 0 && !b.used && (
            <button onClick={() => invoke(b.id)}>Invocar relação · 1× por missão</button>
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
              onClick={() =>
                ask({
                  title: "Motivar " + b.name,
                  message: "Uso manual. Para enviar PD à outra ficha, use Ajuda entre agentes.",
                  reason: "Como você ajuda?",
                  action: "Usar relação",
                  accept: (why) => {
                    const d = b.degree === 2 ? 4 : 8;
                    save({
                      bonds: g.bonds.map((x) => (x === b ? { ...b, used: true } : x)),
                      warn: `${b.name} · ${why} · Recuperar ${rollFace(d) + rollFace(d)} PD na ficha de destino.`,
                    });
                  },
                })
              }
            >
              Motivar manualmente
            </button>
          )}
          {b.degree === 3 && !b.used && !g.extraAction && (
            <button
              onClick={() =>
                ask({
                  title: "Usar ação extra?",
                  message: `${b.name} está em perigo e será beneficiado pela ação?`,
                  action: "Usar ação extra",
                  accept: () =>
                    save({
                      extraAction: true,
                      bonds: g.bonds.map((x) => (x === b ? { ...b, used: true } : x)),
                    }),
                })
              }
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
      {!busy && <BondMember cid={cid} uid={uid} change={link} />}
      <div className="gx-grades" role="group" aria-label="Grau da relação">
        {grades.map((l, i) => (
          <button key={l} title={l} aria-label={l} aria-pressed={degree === i} onClick={() => setDegree(i)}>
            {i ? "◆".repeat(i) : "○"}
          </button>
        ))}{" "}
        {grades[degree]}
      </div>
      <button
        disabled={!name.trim() || (!fits(next) && used <= next.reduce((n, b) => n + b.degree, 0))}
        onClick={() => {
          if (degree === 3 && uid && !g.bonds.some((b) => b.uid === uid && b.degree === 3)) {
            confirmDevotion(name.trim(), saveRelation);
          } else void saveRelation();
        }}
      >
        {id ? "Salvar relação" : "Adicionar relação"}
      </button>
    </details>
  );
}
export function GammaVitals() {
  const { g, save, busy, m } = useGamma()!;
  const [resume, setResume] = useState(false);
  const [minimized, minimize] = useState("");
  return (
    <section className="gx gx-vitals">
      {g.pending && (
        <div className="gx-pending">
          <button className="gx-resume" disabled={busy} onClick={() => setResume(true)}>
            <Dices size={16} />
            <span>{minimized === g.pending.id ? "Teste pendente" : "Resolver " + g.pending.name}</span>
            {minimized !== g.pending.id && <small>{g.pending.faces.map((f) => "d" + f).join(" + ")}</small>}
          </button>
          {minimized !== g.pending.id && (
            <button
              aria-label="Recolher teste pendente"
              title="Recolher sem perder a rolagem"
              onClick={() => minimize(g.pending!.id)}
            >
              ×
            </button>
          )}
        </div>
      )}
      {resume && g.pending && <GammaTest close={() => setResume(false)} />}
      <fieldset disabled={busy || !!g.pending}>
        <FearControl
          die={g.fear}
          mode={g.fearMode}
          balance={m.pd + g.tempPD}
          choose={(fearMode) => save({ fearMode })}
          receive={(fear) => save({ fear, ...(!fear ? { fearMode: "" as const } : {}) })}
        />
        {g.warn && <p role="status">{g.warn}</p>}
      </fieldset>
    </section>
  );
}
export function GammaAdjustments({ canEdit }: { canEdit: boolean }) {
  const { g, m, busy, save, pdLimit, armor, spend } = useGamma()!;
  const [draft, setDraft] = useState<typeof defaults>();
  const [resume, open] = useState(false);
  const [feedback, report] = useState("");
  const s = draft ?? g.settings;
  const invalid = Math.max(0, s.attr) + Math.max(0, s.training) > 2;
  async function apply(settings: typeof defaults) {
    if (await save({ settings })) {
      setDraft(undefined);
      report(settings === defaults ? "Ajustes removidos." : "Aplicado aos próximos testes.");
    }
  }
  const [amount, change] = useState(1);
  const [heal, curing] = useState(true);
  const [shield, protect] = useState(false);
  const [emotional, choose] = useState(false);
  const rank = tier(m.level);
  const key = emotional ? "pd" : "pv",
    temp = emotional ? "tempPD" : "tempPV",
    guard = shield && !emotional && armor > 0;
  const cure = Math.min(
    emotional ? pdLimit : m.pvMax,
    m[key] + amount + (heal && g.vocation === "Curandeiro" ? rank + 2 : 0),
  );
  const hit = loss(m[key], g[temp], amount, guard);
  return (
    <section className="ol-sheet gx-case gx-adjustments">
      <h2>Ajustes de teste</h2>
      <div className="gx">
        {!canEdit && <p role="status">Você tem acesso de leitura a esta ficha.</p>}
        {g.pending && canEdit && (
          <div className="gx-wait">
            <p>
              O teste de {g.pending.name} já foi rolado. Os ajustes valem para os próximos testes. Conclua o
              atual para alterar Vida e PD.
            </p>
            <button className="gx-apply" disabled={busy} onClick={() => open(true)}>
              Retomar teste
            </button>
            {resume && <GammaTest close={() => open(false)} />}
          </div>
        )}
        <fieldset disabled={busy} className="gx-modifiers">
          <Settings s={s} set={setDraft} />
          <div className="gx-save">
            <button className="gx-apply" disabled={invalid} onClick={() => apply(s)}>
              Aplicar aos testes
            </button>
            <button onClick={() => apply(defaults)}>Limpar ajustes</button>
            <span role="status">
              {invalid
                ? "Use no máximo dois aumentos de passo."
                : draft
                  ? "Alterações não aplicadas"
                  : feedback}
            </span>
          </div>
        </fieldset>
        <h2>Dano e recuperação</h2>
        <fieldset className="gx-modifiers" disabled={busy || !!g.pending}>
          <div className="gx-thresholds">
            <span>
              Lesão · {m.injuries} testes <b>DT {7 + 3 * m.injuries}</b>
            </span>
            <span>
              Trauma · {m.traumas} testes <b>DT {7 + 3 * m.traumas}</b>
            </span>
          </div>
          <div className="gx-pair">
            <Numeric label="Quantidade" n={amount} set={change} />
            <div className="gx-resource">
              <span>Recurso</span>
              <div>
                <button type="button" aria-pressed={!emotional} onClick={() => choose(false)}>
                  Vida
                </button>
                <button type="button" aria-pressed={emotional} onClick={() => choose(true)}>
                  Determinação
                </button>
              </div>
            </div>
          </div>
          {!emotional && armor > 0 && (
            <label>
              <input type="checkbox" checked={shield} onChange={() => protect(!shield)} /> Armadura −10 ({armor}
              )
            </label>
          )}
          <p className="gx-preview">
            Após dano · {key.toUpperCase()} {m[key]} → {hit.current} · Temporários {g[temp]} → {hit.temp}
          </p>
          <button
            className="gx-damage"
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
        </fieldset>
      </div>
    </section>
  );
}

export function GammaPanel() {
  const [invoking, invoke] = useState("");
  const { g, m, save, scene, ask, busy, values, pdLimit, powers } = useGamma()!;
  const rank = tier(m.level),
    last = g.last;
  const [pv, pd] = limits(m.level, values.fis ?? 4, values.emo ?? 4, g.nature, g.vocation);
  const effect = vocationEffect(g, m.level);
  const general = powers.filter(generalPower);
  const levelUp = promote(g,m,values);
  const unlocked = rewards(m.level);
  const replace = (names:string[], index:number, name:string) =>
    Array.from({length:Math.max(index+1,names.length)},(_,i)=>i===index ? name : names[i] ?? "");
  const slots = [
    ...(["talent1","talent2"] as const).slice(0,effect.slots).map((key,i)=>({
      label: "Poder geral "+(i+1)+" · Talentoso", name:g[key], assign:(name:string)=>({[key]:name}),
    })),
    ...Array.from({ length:unlocked.powers },(_,i)=>({
      label: "Poder geral · nível "+(2+i*3), name:g.levelPowers[i] ?? "",
      assign:(name:string)=>({levelPowers:replace(g.levelPowers,i,name)}),
    })),
  ];
  const nextLevel = [3, 6, 9][rank];
  const resets = {
    rodada: "Avança a rodada e renova Prontidão. A ação extra expira.",
    cena: "Limpa Ímpeto, Análise, aumento de atributo, poderes e condições da cena. Reinicia os testes de lesão e trauma.",
    missão: "Encerra a cena, limpa recursos temporários e renova usos de missão.",
    descanso: "Renova as invocações das relações.",
  };
  function end(p: Phase) {
    if (p === "cena" || p === "missão") scene(p === "missão");
    else if (p === "descanso")
      ask({
        title: "Descanso narrativo?",
        message: resets.descanso,
        action: "Renovar relações",
        accept: () => save(advance(g, p)),
      });
    else save(advance(g, p));
  }
  return (
    <section className="gx">
      <fieldset disabled={busy || !!g.pending}>
        <Bonds invoke={invoke} />
        <details>
          <summary>Estatísticas</summary>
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
              {last.criticalDie && (
                <p>
                  1d8 · {last.criticalDie} — {criticalEffects[last.criticalDie - 1]}
                </p>
              )}
              {last.sources?.length ? <small>{last.sources.join(" · ")}</small> : null}
              <p>
                {last.raw.join(" + ")} → {last.rolls.join(" + ")} · RA {last.high} · RB {last.low} · Dano{" "}
                {last.potential}
              </p>
            </details>
          )}
        </details>
        <details>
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
              {aptitudeFields.map(field => <option key={field}>{"Aptidão · " + field}</option>)}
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
          {g.vocation && (
            <div className="gx-progression">
              <strong>{vocationSummary(g, m.level)}</strong>
              {nextLevel && (
                <small>
                  Nível {nextLevel} · {vocationSummary(g, nextLevel)}
                </small>
              )}
            </div>
          )}
          <div className="gx-progression">
            {levelUp ? <>
              <strong>Nível {m.level + 1} · {levelReward(m.level + 1)}</strong>
              <button type="button" onClick={() => ask({
                title: "Subir para o nível " + (m.level + 1) + "?",
                message: <p>{levelReward(m.level + 1)}. {g.nature
                  ? "Novos limites de " + levelUp.fields["meters.pvMax"] + " PV e " + levelUp.fields.pdLimit + " PD."
                  : "Sem natureza, os limites atuais serão mantidos."} A cena continua.</p>,
                action: "Confirmar nível",
                accept: () => save(levelUp.patch, levelUp.fields),
              })}>Subir de nível</button>
            </> : <strong>{g.pending ? "Conclua o teste para avançar" : "Nível máximo · Lenda"}</strong>}
            {!!g.trainingPoints && <label>
              Treinamento · {g.trainingPoints} passos disponíveis
              <select value="" onChange={e => {
                const key = e.target.value;
                const change = trainSkill(g, m.level, key, values[key] ?? 4);
                if (change) void save({trainingPoints: change.trainingPoints}, {["values." + key]: change.die});
              }}>
                <option value="">Aplicar um passo</option>
                {skills.map(({name}) => {
                  const die = values[name] ?? 4;
                  const change = trainSkill(g, m.level, name, die);
                  return <option key={name} value={name} disabled={!change}>
                    {name} · d{die}{change ? " → d" + change.die : " · limite"}
                  </option>;
                })}
              </select>
            </label>}
          </div>
          {slots.map(({label, name, assign}, i) => {
            const power = general.find(p => p.name === name);
            const auto = power && automaticEffect(power);
            return <div className="gx-progression" key={label}>
              <label>{label}
                <select value={name} onChange={e => save(assign(e.target.value))}>
                  <option value="">Escolher em Poderes</option>
                  {name && !power && <option disabled>{name}</option>}
                  {general.map(p => <option key={p.name} disabled={slots.some((slot,j)=>j!==i && slot.name===p.name)}>{p.name}</option>)}
                </select>
              </label>
              {power && <label>
                Efeito no teste · {power.cost ?? 0} {power.resource || "PD"}
                <select disabled={!!power.resource && power.resource!=="PD"}
                  value={g.talentEffects[name] ?? "auto"}
                  onChange={e => {
                    const effects = {...g.talentEffects};
                    if (e.target.value === "auto") delete effects[name];
                    else effects[name] = e.target.value;
                    void save({talentEffects: effects});
                  }}>
                  <option value="auto">{auto ? "Automático · "+auto : "Sem bônus reconhecido"}</option>
                  <option value="">Usar apenas em Poderes</option>
                  {talentOptions.map(t => <option key={t} value={t}>{t==="Atributo" || t==="Treino" ? t+" +1 passo" : t}</option>)}
                </select>
              </label>}
            </div>;
          })}
          {!!slots.length && <small>Cadastre um Poder geral em Poderes. Bônus simples como +d6 em testes são reconhecidos. Ative o poder na rolagem para pagar o custo.</small>}
          {Array.from({length: unlocked.specializations}, (_,i) =>
            <label key={i}>Especialização · habilidade {i+1}
              <select value={g.specializations[i] ?? ""} onChange={e=>save({specializations: replace(g.specializations,i,e.target.value)})}>
                <option value="">Escolher habilidade cadastrada</option>
                {powers.filter(p=>!generalPower(p)).map(p=><option key={p.name} disabled={g.specializations.some((n,j)=>j!==i && n===p.name)}>{p.name}</option>)}
              </select>
            </label>)}
          {g.nature ? (
            <details className="gx-progression">
              <summary>
                {pv} PV · {pd} PD · Ver cálculo
              </summary>
              <p>
                PV · Físico {values.fis ?? 4} + {m.level} ×{" "}
                {g.nature === "Física" ? 4 : g.nature === "Emocional" ? 2 : 3}
                {g.vocation === "Robusto" ? " + " + 3 * (rank + 1) + " de Robusto" : ""} = {pv}
              </p>
              <p>
                PD · Emoção {values.emo ?? 4} + {m.level} ×{" "}
                {g.nature === "Emocional" ? 4 : g.nature === "Física" ? 2 : 3}
                {g.vocation === "Resoluto" ? " + " + 3 * (rank + 1) + " de Resoluto" : ""} = {pd}
              </p>
              {(m.pvMax !== pv || pdLimit !== pd) && (
                <button onClick={() => save({}, progression(g, m, values))}>Sincronizar limites antigos</button>
              )}
            </details>
          ) : (
            <p>Escolha uma natureza para calcular PV e PD automaticamente.</p>
          )}
        </details>

        <details className="gx-advance">
          <summary>Avançar a sessão</summary>
          {(["rodada", "cena", "missão", "descanso"] as const).map((p) => (
            <button key={p} onClick={() => end(p)}>
              <strong>{p === "descanso" ? "Descanso" : "Fim de " + p}</strong>
              <span>{resets[p]}</span>
            </button>
          ))}
        </details>
      </fieldset>
      {invoking && <GammaTest invoking={invoking} skill="Acrobacia" close={() => invoke("")} />}
      <Help />
    </section>
  );
}

type TestProps = {
  condition?: Attempt["condition"];
  skill?: string;
  attribute?: string;
  close: () => void;
  nextSkill?: string;
  onResolved?: () => void;
  weapon?: { name: string; training?: string; highBonus: number; accuracy: number; capacity?: number };
  rounds?: number;
  action?: string;
  extraDie?: number;
  field?: string;
  invoking?: string;
};
export function GammaTest({
  condition,
  skill: initialSkill,
  attribute = "fis",
  close,
  nextSkill,
  onResolved,
  weapon,
  rounds,
  action,
  extraDie,
  field,
  invoking,
}: TestProps) {
  const [invokedSkill, changeSkill] = useState(initialSkill);
  const skill = invokedSkill;
  const { g, m, value, save, busy, powers, armImpulse, setImpulse } = useGamma()!;
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  const [attr, select] = useState(attribute);
  const [s, set] = useState(g.settings);
  const [difficulty, target] = useState(7);
  const helping = action?.startsWith("Ajudar · ") && g.vocation === "Mentor";
  const [mode, change] = useState<FearMode>(g.fearMode);
  const plan = fearPlan(g.fear, mode);
  const [boost, toggleBoost] = useState(!!armImpulse && !!g.impulse && m.identity.role === "Executor");
  const [nonlethal, reduce] = useState<0 | 1 | 2>();
  const [specialty, specify] = useState(field ?? "");
  const [voc, toggleVoc] = useState(false);
  const [bond, link] = useState(invoking ?? "");
  const [reason, describe] = useState("");
  const role = m.identity.role,
    rank = tier(m.level),
    b = g.bonds.find((x) => x.id === bond && !x.used);
  const [investigation, investigating] = useState("teste");
  const examine = investigation === "examinar";
  const [third, setThird] = useState("");
  const [threshold, nextClue] = useState("");
  const [talentNames, chooseTalents] = useState<string[]>([]);
  const talents = talentsFor(g, m.level, powers).filter((t) => t.effect);
  const chosen = talents.filter((t) => talentNames.includes(t.name));
  const extra = talentBonus(chosen);
  const [aidSplit, splitAid] = useState(() => {
    if (!g.mentorAid || action || invoking || s.attr || s.training) return "";
    const room = Math.max(0, (12 - value(skill ?? "")) / 2);
    return String(Math.min(Math.max(0, g.mentorAid.steps - room), Math.max(0, (12 - value(attr)) / 2)));
  });
  const aid = g.mentorAid && aidSplit !== "" ? g.mentorAid : null;
  const [otherSkill, observe] = useState("");
  const [category, classify] = useState(weapon?.training ?? "");
  const [trained, train] = useState(false);
  const [split, distribute] = useState(1);
  const penalty = weapon && trainingPenalty(category, g.vocation === "Marcial" ? g.specialty : "", trained);
  const canExamine = g.vocation === "Observador" && !!skill && !weapon && !action && !condition && !invoking;
  const clueDT = canExamine && examine && threshold ? Number(threshold) : undefined;
  const dt = helping ? 7 : condition ? 7 + 3 * m[condition] : (clueDT ?? difficulty);
  const effect = vocationEffect(
    g,
    m.level,
    attr,
    weapon ? "ataque" : canExamine && examine ? "examinar" : "teste",
  );
  const special = effect.die;
  const activated = !!special && (voc || (canExamine && examine));
  const cost = plan.cost + extra.cost + (activated ? effect.cost : 0);
  const bonuses = [
    extraDie ?? 0,
    ...extra.dice,
    s.bonus1,
    s.bonus2,
    boost ? 4 : 0,
    b ? bondDie[b.degree] : 0,
    activated ? special : 0,
    plan.bonus,
  ].filter(Boolean);
  const fear = plan.die;
  const title = condition
    ? condition === "injuries"
      ? "Lesão"
      : "Trauma"
    : (action ??
      weapon?.name ??
      (skill === "Aptidão" && specialty ? "Aptidão · " + specialty : skill) ??
      attributes[attr as keyof typeof attributes]);
  let faces: number[] = [],
    warning = "";
  try {
    faces = prepare(
      value(attr),
      skill ? value(skill === "Aptidão" && specialty ? title : skill) : 4,
      bonuses,
      s.attr + extra.steps + (aid ? Number(aidSplit) : 0),
      s.training + extra.training + (aid ? aid.steps - Number(aidSplit) : 0),
      nonlethal,
      penalty ? split : undefined,
    );
  } catch (e) {
    warning = (e as Error).message;
  }
  if (helping && (!skill || !helpSteps(value(skill)))) warning = "Ajudar exige uma perícia d6 ou maior.";
  if (canExamine && examine && threshold && (!Number.isSafeInteger(+threshold) || +threshold <= value(skill!)))
    warning = "Use a DT de uma pista acima do valor passivo.";
  if (weapon && !category) warning = "Escolha a categoria da arma para verificar o treinamento.";
  if (bond && !b) warning = "Relação indisponível. Reabra o teste.";
  if (mode && !g.fear) warning = "O Pavor terminou. Reabra o teste.";
  if (boost && (role !== "Executor" || !g.impulse)) warning = "Ímpeto indisponível. Reabra o teste.";
  if (cost > m.pd + g.tempPD) warning = "PD insuficientes.";
  if (weapon?.capacity && !rounds) warning = "Recarregue antes de atacar.";
  const mod =
    Math.min(2, s.mod + extra.mod + (weapon?.accuracy ?? 0)) +
    Number(rank === 3 && g.vocation === "Perito" && (skill === g.specialty || title === g.specialty));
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
      ...(helping && skill && { helpSteps: helpSteps(value(skill)) }),
      ...(aid && { mentorAid: aid }),
      ...(clueDT && { clueDT }),
      ...(canExamine && examine && skill && {passive: value(skill)}),
      ...(condition ? { condition } : {}),
      dt,
      faces,
      raw,
      rolls: raw,
      sources: [
        boost ? "Ímpeto" : "",
        nonlethal !== undefined ? "Não letal" : "",
        b ? "Relação" : "",
        ...chosen.map((t) => t.name),
        aid ? "Ajuda · " + aid.steps + " passo(s)" : "",
        activated ? g.vocation : "",
        activated && canExamine ? "Examinar" : "",
        activated && canExamine && otherSkill ? otherSkill + " · passivo " + value(otherSkill) : "",
        penalty ? "Sem treinamento · −2 passos" : "",
        mode === "control" ? "Controlar" : mode === "embrace" ? "Abraçar" : "",
        s.bonus1 || s.bonus2 || s.attr || s.training ? "Ajustes" : "",
      ].filter(Boolean),
      fear: p,
      fearDie: fear,
      fearBonus: plan.bonus,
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
        ...(aid && { mentorAid: null }),
        tempPD,
        impulse: g.impulse - Number(boost),
        ...((weapon || helping) && actionsLeft(g)>0 && {actionsUsed:g.actionsUsed+1}),
        fear: p === 1 ? 0 : g.fear,
        fearMode: "",
        bonds: g.bonds.map((x) => (x === b ? { ...x, used: true } : x)),
        warn: b ? b.name + " · " + reason : "",
      },
      { ...fields, ...(weapon?.capacity ? { ["ammo." + weapon.name]: (rounds ?? 1) - 1 } : {}) },
    ).then((ok) => {
      if (ok) setImpulse?.(false);
    });
  }
  const r = g.pending;
  return (
    <dialog
      className="gx gx-dialog"
      aria-label={r?.name ?? title}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <header>
        <strong>{r?.name ?? title}</strong>
        <button
          disabled={busy}
          aria-label="Fechar teste"
          title={r ? "Recolher teste pendente" : "Fechar teste"}
          onClick={close}
        >
          <X size={18} aria-hidden />
        </button>
      </header>
      <fieldset disabled={busy}>
        {r ? (
          <>
            {nextSkill && (
              <p className="gx-wait">
                Confirme {r.name} para abrir o teste de {nextSkill}.
              </p>
            )}
            <Resolve key={r.id + r.rolls.join("-") + String(r.rerolled)} r={r} close={onResolved ?? close} />
          </>
        ) : (
          <>
            {canExamine && (
              <div className="gx-progression">
                <label>
                  Ação de investigação
                  <select value={investigation} onChange={(e) => {
                    investigating(e.target.value);
                    if (e.target.value === "teste" && skill !== initialSkill) {
                      changeSkill(initialSkill);
                      observe("");
                      nextClue("");
                      select(attribute);
                      specify(field ?? "");
                    }
                  }}>
                    <option value="teste">Teste comum</option>
                    <option value="observar">Investigar · Observar sem rolar</option>
                    <option value="examinar">Investigar · Examinar +d{4 + 2 * rank}</option>
                  </select>
                </label>
                {investigation !== "teste" && (
                  <>
                    <label>
                      Segunda perícia do ponto de interesse
                      <select
                        value={otherSkill}
                        onChange={(e) => {
                          observe(e.target.value);
                          setThird("");
                        }}
                      >
                        <option value="">Escolher outra perícia</option>
                        {skills
                          .filter((s) => s.name !== skill)
                          .map((s) => (
                            <option key={s.name}>{s.name}</option>
                          ))}
                      </select>
                    </label>
                    {examine ? (
                      <label>
                        DT da próxima pista de {skill}
                        <input
                          type="number"
                          min="1"
                          placeholder="Se a mesa informar"
                          value={threshold}
                          onChange={(e) => nextClue(e.target.value)}
                        />
                      </label>
                    ) : (
                      <label>
                        Observar outra perícia
                        <select value={third} onChange={(e) => setThird(e.target.value)}>
                          <option value="">Escolher perícia</option>
                          {skills
                            .filter((s) => s.name !== skill && s.name !== otherSkill)
                            .map((s) => (
                              <option key={s.name}>{s.name}</option>
                            ))}
                        </select>
                      </label>
                    )}
                    <small>Pistas passivas até a DT indicada</small>
                    {[skill, otherSkill, examine ? "" : third].map(
                      (n) =>
                        n && (
                          <strong key={n}>
                            {n} · DT {value(n)}
                          </strong>
                        ),
                    )}
                    {examine && otherSkill && skill && (
                      <button type="button" onClick={() => {
                        changeSkill(otherSkill);
                        observe(skill);
                        select(otherSkill === initialSkill ? attribute : skills.find(s => s.name === otherSkill)?.attr ?? attribute);
                        specify(otherSkill === initialSkill ? field ?? "" : "");
                        nextClue("");
                      }}>Examinar com {otherSkill}</button>
                    )}
                  </>
                )}
              </div>
            )}
            {canExamine && investigation === "observar" ? (
              <button className="gx-main" onClick={close}>
                Concluir observação
              </button>
            ) : (
              <>
                <div className="gx-pair">
                  <label>
                    Atributo
                    <select
                      disabled={!!condition}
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
                  {condition ? (
                    <p>
                      {skill} · DT {dt}
                      <br />
                      Tabela d20 +{rank}
                    </p>
                  ) : helping ? (
                    <p>Mentor · DT 7</p>
                  ) : clueDT !== undefined ? (
                    <p>Próxima pista · DT {clueDT}</p>
                  ) : (
                    <Numeric label="Dificuldade" n={dt} set={target} />
                  )}
                </div>
                {invoking && (
                  <label>
                    Perícia do teste
                    <select
                      value={skill}
                      onChange={(e) => {
                        changeSkill(e.target.value);
                        select(skills.find((s) => s.name === e.target.value)?.attr ?? "fis");
                      }}
                    >
                      {skills.map((s) => (
                        <option key={s.name}>{s.name}</option>
                      ))}
                    </select>
                  </label>
                )}
                {skill === "Aptidão" && (
                  <label>
                    Especialidade
                    <select value={specialty} onChange={(e) => specify(e.target.value)}>
                      <option value="">Aptidão geral</option>
                      {aptitudeFields.map((name) => (
                        <option key={name}>{name}</option>
                      ))}
                    </select>
                  </label>
                )}
                {weapon && (
                  <div className="gx-progression">
                    <label>
                      Treinamento da arma
                      <select
                        value={category}
                        onChange={(e) => {
                          classify(e.target.value);
                          train(false);
                        }}
                      >
                        <option value="">Identificar categoria</option>
                        {["Simples", "Históricas", "Táticas", "Pesadas"].map((n) => (
                          <option key={n}>{n}</option>
                        ))}
                      </select>
                    </label>
                    {category &&
                      category !== "Simples" &&
                      (g.vocation === "Marcial" && category === g.specialty ? (
                        <small>Proficiência de Marcial</small>
                      ) : (
                        <label>
                          <input type="checkbox" checked={trained} onChange={(e) => train(e.target.checked)} />{" "}
                          Treinamento por outro poder
                        </label>
                      ))}
                    {penalty && (
                      <label>
                        Sem treinamento · −2 passos
                        <select value={split} onChange={(e) => distribute(Number(e.target.value))}>
                          <option value="1">−1 em cada dado</option>
                          <option value="2">−2 no atributo</option>
                          <option value="0">−2 no treino</option>
                        </select>
                      </label>
                    )}
                  </div>
                )}
                {weapon && (
                  <label>
                    Tipo de dano
                    <select
                      value={nonlethal ?? ""}
                      onChange={(e) =>
                        reduce(e.target.value === "" ? undefined : (Number(e.target.value) as 0 | 1 | 2))
                      }
                    >
                      <option value="">Padrão da arma</option>
                      <option value="1">Não letal · −1 em cada dado</option>
                      <option value="2">Não letal · −2 no atributo</option>
                      <option value="0">Não letal · −2 no treino</option>
                    </select>
                  </label>
                )}
                <details>
                  <summary>Ajustes deste teste</summary>
                  <Settings s={s} set={set} />
                </details>
                {role === "Executor" && (
                  <button aria-pressed={boost} disabled={!g.impulse} onClick={() => toggleBoost(!boost)}>
                    Ímpeto · +d4 · saldo {g.impulse}
                  </button>
                )}
                {g.mentorAid && (
                  <label>
                    Ajuda do Mentor
                    <select value={aidSplit} onChange={(e) => splitAid(e.target.value)}>
                      <option value="">Guardar para outro teste</option>
                      {Array.from({ length: g.mentorAid.steps + 1 }, (_, i) => (
                        <option key={i} value={i}>
                          Atributo +{i} · treino +{g.mentorAid!.steps - i}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                {talents.map((t) => (
                  <button
                    key={t.name}
                    aria-pressed={talentNames.includes(t.name)}
                    onClick={() =>
                      chooseTalents((prev) =>
                        prev.includes(t.name) ? prev.filter((n) => n !== t.name) : [...prev, t.name],
                      )
                    }
                  >
                    {t.name} · {t.effect} · {t.cost} PD
                  </button>
                ))}
                {!!special && !canExamine && (
                  <button aria-pressed={voc} onClick={() => toggleVoc(!voc)}>
                    {g.vocation} +d{special} · {effect.cost} PD
                  </button>
                )}
                <FearControl
                  die={g.fear}
                  mode={mode}
                  choose={change}
                  balance={m.pd + g.tempPD - (cost - plan.cost)}
                  receive={g.fear ? undefined : (fear) => save({ fear, fearMode: "" })}
                />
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
                    aria-label="Como essa relação ajuda?"
                    placeholder="Como essa relação ajuda?"
                    value={reason}
                    onChange={(e) => describe(e.target.value)}
                  />
                )}
                {role === "Analista" && <p>Análise · {g.analysis}/4 disponíveis após rolar</p>}
                <p className="gx-formula">
                  {faces.map((f) => "d" + f).join(" + ")} {mod ? (mod > 0 ? "+" + mod : mod) : ""}{" "}
                  {fear ? " · Pavor d" + fear : ""}
                </p>
                {warning && <p role="alert">{warning}</p>}
                {b && !reason.trim() && <small>Descreva a ajuda da relação para liberar a rolagem.</small>}
                <button className="gx-main" disabled={!!warning || (!!b && !reason.trim())} onClick={roll}>
                  <Dices size={18} aria-hidden /> Rolar · {cost} PD
                </button>
              </>
            )}
          </>
        )}
      </fieldset>
    </dialog>
  );
}
function Resolve({ r, close }: { r: Attempt; close: () => void }) {
  const { g, m, save, pdLimit } = useGamma()!;
  const [rolls, edit] = useState(r.rolls),
    [discard, drop] = useState(-1);
  const role = m.identity.role,
    analysis = role === "Analista";
  const cost = analysisCost(r.rolls,rolls,r.faces,g.analysis);
  const n = cost ?? 0;
  const [noClue, missed] = useState(false);
  const [relevant, markRelevant] = useState(r.attack || !!r.condition || !!r.clueDT);
  const result = finish(r, rolls, discard, relevant);
  const failure = role==="Executor" && result.outcome.startsWith("Falha");
  const impulse = impulseAfter(g.impulse,role,result.outcome,relevant);
  const passiveOnly = r.passive !== undefined && result.total <= r.passive;
  const missedClue = r.sources?.includes("Examinar") && (passiveOnly || clueMissed(result.total, r.clueDT, noClue));
  if (fearState(rolls, r.fear, discard) !== "all") delete result.criticalDie;
  if (n) result.sources = [...(r.sources ?? []), "Análise −" + n];
  function reroll(i: number) {
    const paid = readiness(g,m.pd,r.rolls[i]);
    if (!paid || role !== "Vigilante" || g.receipt?.status==="aceita") return;
    save(
      {
        readyUsed: paid.readyUsed,
        tempPD: paid.tempPD,
        pending: {
          ...r,
          rerolled: true,
          sources: [...(r.sources ?? []), "Prontidão"],
          cost: r.cost + 2,
          rolls: r.rolls.map((v, j) => (i === j ? rollFace(r.faces[i]) : v)),
        },
      },
      { "meters.pd": paid.pd },
    );
  }
  return (
    <>
      <p>
        {attributes[r.attr as keyof typeof attributes]} · DT {r.dt} · {r.cost} PD
      </p>
      <GammaStage
        result={result}
        controls={
          analysis &&
          g.analysis > 0 && (
            <div className="gx-adjust">
              {rolls.map((v, i) => (
                <div key={i} role="group" aria-label={"Dado " + (i + 1)}>
                  {[-1, 1].map((d) => (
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
                </div>
              ))}
              {!!r.fear && <div />}
            </div>
          )
        }
      />
      <FearResult
        r={r}
        rolls={rolls}
        discard={discard}
        draw={() => save({ pending: { ...r, criticalDie: rollFace(8) } })}
      />
      {analysis && g.analysis > 0 && (
        <p>
          Análise · {g.analysis} → {g.analysis - n}{" "}
          <button onClick={() => edit(r.rolls)}>Desfazer ajustes</button>
        </p>
      )}
      <details open={role === "Vigilante" || rolls.length === 4}>
        <summary>
          Memória do teste · RA {result.high} · RB {result.low}
        </summary>
        <p>
          {rolls.filter((v, i) => i !== discard && v >= r.fear).join(" + ") || "0"}
          {rolls.some((v, i) => i !== discard && v >= r.fear) && r.modifier !== 0
            ? " + (" + r.modifier + ")"
            : ""}{" "}
          = {result.total}
        </p>
        {rolls.map((v, i) => (
          <div
            className="gx-row"
            key={i}
            data-cancelled={v < r.fear && i !== discard}
            data-gold={!!r.fearBonus && i === rolls.length - 1}
          >
            <b data-step={r.faces[i]}>{r.faces[i]}</b>
            <span>
              {r.raw[i]} →{" "}
              <strong className={v < r.fear && i !== discard ? "die-annulled" : undefined}>{v}</strong>
              {i === discard ? (
                " · Descarte"
              ) : v < r.fear ? (
                <em>ANULADO</em>
              ) : r.fearBonus && i === rolls.length - 1 ? (
                <em>+ BÔNUS</em>
              ) : null}
            </span>
            {role === "Vigilante" && (
              <button disabled={!readiness(g,m.pd,v) || g.receipt?.status==="aceita"} onClick={() => reroll(i)}>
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
      </details>
      {r.mentorAid && (
        <div className="gx-progression">
          {r.mentorAid.amount > 0 && !r.sources?.includes("RA do Mentor") && (
            <>
              <strong>RA do Mentor · {r.mentorAid.amount}</strong>
              <small>Escolha um dado para substituir ou mantenha a rolagem.</small>
              {r.rolls.map((v, i) => (
                <button
                  key={i}
                  disabled={!!n || v === r.mentorAid?.amount}
                  onClick={() =>
                    save({
                      pending: {
                        ...r,
                        sources: [...(r.sources ?? []), "RA do Mentor"],
                        rolls: r.rolls.map((x, j) => (i === j ? r.mentorAid!.amount : x)),
                      },
                    })
                  }
                >
                  Dado {i + 1} · {v} → {r.mentorAid!.amount}
                </button>
              ))}
            </>
          )}
        </div>
      )}
      {(failure || r.mentorAid) && <div className="gx-progression">
        <label><input type="checkbox" checked={relevant} onChange={e=>markRelevant(e.target.checked)}/> Teste relevante para a história</label>
        {failure && <strong>Ímpeto · {g.impulse} → {impulse} / 3</strong>}
      </div>}
      {r.clueDT && (
        <p>
          Próxima pista · DT {r.clueDT} · {missedClue ? "Sem informação nova · −1 PD" : "Informação revelada"}
        </p>
      )}
      {r.sources?.includes("Examinar") && !r.clueDT && (
        <label>
          <input type="checkbox" disabled={passiveOnly} checked={passiveOnly || noClue} onChange={(e) => missed(e.target.checked)} /> Nenhuma
          informação nova · perder 1 PD
        </label>
      )}
      {r.attack && <p>Dano potencial · {result.potential}</p>}
      {r.condition && (
        <p>
          O registro aplica a consequência e conta o teste nesta cena. Se necessário, a tabela usa d20 +
          {tier(m.level)}.
        </p>
      )}
      {g.receipt?.status === "aceita" && <p>Resolva a ajuda em Caso antes de publicar.</p>}
      <button
        className="gx-main"
        disabled={cost===null || g.receipt?.status === "aceita" || (rolls.length === 4 && discard < 0)}
        onClick={async () => {
          const { fields, patch, summary } = resolveCondition(result, m, g, pdLimit);
          if (r.mentorAid)
            patch.mentorReports = reportAid(g, r.mentorAid, result.outcome.startsWith("Sucesso"), relevant);
          if (missedClue) {
            const paid = loss(m.pd, g.tempPD, 1);
            patch.tempPD = paid.temp;
            fields["meters.pd"] = paid.current;
            result.consequence = "Sem informação nova · −1 PD";
          }
          if (failure) {
            patch.impulse = impulse;
            result.claimed = true;
            if (impulse>g.impulse) result.sources=[...(result.sources??[]),"Ímpeto +1"];
          }
          const final = summary ? { ...result, consequence: summary } : result;
          if (await save({ ...patch, analysis: g.analysis - n, pending: null, last: final }, fields, final))
            close();
        }}
      >
        {r.condition ? "Confirmar e aplicar consequência" : "Confirmar e publicar"}
      </button>
    </>
  );
}

function Help() {
  const sheet = useGamma()!;
  return sheet.visible ? <GammaHelp sheet={sheet} /> : null;
}
