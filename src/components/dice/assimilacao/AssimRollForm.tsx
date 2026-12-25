import { useState } from "react";
import { Dices } from "lucide-react";
import type { DiceRollRequest } from "@/lib/dice/dispatch";
import { rollAssimilacaoPool } from "@/lib/dice/engine";
import { healthLevel, healthPenalty, type AssimilationTray } from "@/lib/dice/pendingAssimilation";
import {
  ASSIMILACAO_INSTINCTS,
  ASSIMILACAO_KNOWLEDGES,
  ASSIMILACAO_PRACTICES,
  resolveAssimilationTestOutcome,
  type AssimilacaoSheetData,
} from "@/lib/systems/assimilacao";
import { readAptitude } from "../AssimilacaoPoolSelector";
import { AssimDie } from "./AssimDie";
import { AssimTrayStepper } from "./AssimTrayStepper";

export type RollMode = "Teste" | "Dano" | "Assimilação";
type Setup = Pick<
  AssimilationTray,
  | "res"
  | "label"
  | "byInstinct"
  | "origin"
  | "substitute"
  | "perseverance"
  | "damage"
  | "isAssimilationTest"
  | "keepAll"
  | "critical"
  | "penalty"
>;

export function AssimRollForm({
  data,
  mode,
  request,
  submit,
}: {
  data?: AssimilacaoSheetData;
  mode: RollMode;
  request?: DiceRollRequest;
  submit: (setup: Setup) => void;
}) {
  const test = mode === "Teste";
  const ritual = mode === "Assimilação";
  const damage = mode === "Dano";
  const npcDamage = damage && request?.npcRoll && request.assimNpcDamage;
  const preset = request?.isAssimilationTest ? undefined : request;
  const [first, setFirst] = useState(preset?.assimInstinct ?? "percepcao");
  const [second, setSecond] = useState(preset?.assimSecondInstinct ?? "percepcao");
  const [skill, setSkill] = useState(preset?.assimAptitude ?? "sobrevivencia");
  const [manual, setManual] = useState(!data || (!preset?.assimInstinct && preset?.assimD6 !== undefined));
  const [name, setName] = useState(preset?.label ?? "");
  const [six, setSix] = useState(preset?.assimD6 ?? 2);
  const [ten, setTen] = useState(preset?.assimD10 ?? 1);
  const [twelve, setTwelve] = useState(preset?.assimD12 ?? 0);
  const [hits, setHits] = useState(preset?.assimDamage?.count ?? 2);
  const [heavy, setHeavy] = useState(preset?.assimDamage?.die === "d12");
  const [level, setLevel] = useState(1);
  const [keep, setKeep] = useState(1);
  const [effort, setEffort] = useState(preset?.assimKeep === 2);
  const [ignore, setIgnore] = useState(false);
  const [instinct, setInstinct] = useState(!!preset?.assimSecondInstinct);
  const [source, setSource] = useState<AssimilationTray["origin"]>();
  const wild = test && !manual && instinct && !!data;
  const substitute = wild && !data?.assimilationPoints;
  const origin = test ? source : undefined;
  const linked = test && !manual && data;
  const aptitude = linked && readAptitude(linked, skill);
  const instinctName = (key: string) => ASSIMILACAO_INSTINCTS.find((i) => i.key === key)?.label;
  const d6 = npcDamage ? six : test ? (linked ? linked.instincts[first] : six) : 0;
  const d10 = npcDamage ? ten : ritual ? 1 : damage ? (heavy ? 0 : hits) : aptitude ? aptitude.value : ten;
  const d12 = npcDamage ? twelve : ritual ? (data?.assimilationLevel ?? level) : damage ? (heavy ? hits : 0) : twelve;
  const pool = wild ? [0, 0, d6 + data.instincts[second] + d12] : [d6, d10, d12];
  const count = pool.reduce((a, b) => a + b, 0);
  const base = data ? 1 + Number(effort) + Number(!!origin) : keep;
  const wanted = test ? base + Number(wild) : count;
  const penalty = test ? healthPenalty(data) : 0;
  const critical = test && healthLevel(data) === 1;
  const cost = test ? Number(effort) + Number(ignore || penalty === 2) + (substitute ? 2 : 0) : 0;
  const used =
    origin &&
    data &&
    (!data[origin].trim() || (origin === "ocupacao" ? data.ocupacaoUsada : data.eventoMarcanteUsado));
  const error = !count
    ? "Adicione dados à parada."
    : ritual && !d12
      ? "Assimilação no nível zero."
      : used
        ? "Escolha uma Origem disponível."
        : data && data.determinationPoints < cost
          ? "Determinação insuficiente."
          : wanted > count
            ? "Reduza os dados a manter ou aumente a parada."
            : "";
  const gear = preset?.assimGear;
  const label = ritual
    ? "Teste de Assimilação · A " + d12
    : damage
      ? npcDamage ? name : "Dano · " + hits + (heavy ? "d12" : "d10")
      : wild
        ? "Agir por Instinto · " + instinctName(first) + " + " + instinctName(second)
        : aptitude
          ? (gear ? gear.name + " · " : "") + instinctName(first) + " + " + aptitude.label
          : name.trim() || "Teste livre";
  function roll() {
    if (error) return;
    submit({
      label,
      byInstinct: wild,
      substitute,
      origin,
      perseverance: test && ignore && penalty < 2,
      critical,
      damage,
      penalty,
      isAssimilationTest: ritual,
      keepAll: !test,
      res: rollAssimilacaoPool({
        d6Count: d6,
        d10Count: d10,
        d12Count: d12,
        keepAll: !test,
        keepCount: base,
        secondInstinct: wild ? data.instincts[second] : undefined,
      }),
    });
  }
  const instincts = ASSIMILACAO_INSTINCTS.map((i) => (
    <option key={i.key} value={i.key}>
      {i.label} · {data?.instincts[i.key]}
    </option>
  ));
  if (damage && preset?.assimDamage?.die === "fixo") {
    return <div className="ar-setup"><strong>{gear?.name}</strong><p role="status">Dano fixo · {hits} ponto(s)</p></div>;
  }
  return (
    <div className="ar-setup">
      {test && gear && !wild && !manual && <div className="flex flex-wrap items-center gap-2 text-sm">
        <strong>{gear.name} · {gear.range}</strong>
        {gear.tags.map(t => <span key={t} className="border border-[var(--assim-moss,#77b279)]/60 bg-[var(--bg-surface-elevated)] px-2 py-1 text-[var(--text-primary)]">{t}</span>)}
      </div>}
      <div className="ar-reserve">
        <strong>{test ? "Montar teste" : damage ? "Somar símbolos" : "Ritual de assimilação"}</strong>
        {data && test && (
          <button
            type="button"
            aria-pressed={manual}
            onClick={() => {
              if (!manual) {
                setSix(d6);
                setTen(d10);
                setName(label);
              }
              setManual(!manual);
            }}
          >
            {manual ? "Usar ficha" : "Modo livre"}
          </button>
        )}
      </div>
      {linked ? (
        <div className="ar-pair">
          <label>
            Instinto
            <select value={first} onChange={(e) => setFirst(e.target.value as typeof first)}>
              {instincts}
            </select>
          </label>
          {wild ? (
            <label>
              Segundo Instinto
              <select value={second} onChange={(e) => setSecond(e.target.value as typeof second)}>
                {instincts}
              </select>
            </label>
          ) : (
            <label>
              Aptidão
              <select value={skill} onChange={(e) => setSkill(e.target.value as typeof skill)}>
                <optgroup label="Conhecimentos">
                  {ASSIMILACAO_KNOWLEDGES.map((i) => (
                    <option key={i.key} value={i.key}>
                      {i.label} · {linked.knowledges[i.key]}
                    </option>
                  ))}
                </optgroup>
                <optgroup label="Práticas">
                  {ASSIMILACAO_PRACTICES.map((i) => (
                    <option key={i.key} value={i.key}>
                      {i.label} · {linked.practices[i.key]}
                    </option>
                  ))}
                </optgroup>
              </select>
            </label>
          )}
        </div>
      ) : test ? (
        <>
          <input
            aria-label="Nome do teste"
            placeholder="Teste livre"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <div className="ar-numbers">
            <AssimTrayStepper label="d6" die="d6" min={0} max={15} value={six} onChange={setSix} />
            <AssimTrayStepper label="d10" die="d10" min={0} max={15} value={ten} onChange={setTen} />
            <AssimTrayStepper label="d12" die="d12" min={0} max={15} value={twelve} onChange={setTwelve} />
            {!data && (
              <AssimTrayStepper label="Manter" die="keep" min={1} max={4} value={keep} onChange={setKeep} />
            )}
          </div>
        </>
      ) : npcDamage ? (
        <>
          <strong>{name}</strong>
          <div className="ar-pair">
            <AssimTrayStepper label="d6" die="d6" min={0} max={15} value={six} onChange={setSix} />
            <AssimTrayStepper label="d10" die="d10" min={0} max={15} value={ten} onChange={setTen} />
            <AssimTrayStepper label="d12" die="d12" min={0} max={15} value={twelve} onChange={setTwelve} />
          </div>
          <p>Cada símbolo vale 1 ponto de dano. Todos os dados contam.</p>
        </>
      ) : damage ? (
        <>
          <div className="ar-pair">
            <label>
              Tipo de dado
              <select value={heavy ? "d12" : "d10"} onChange={(e) => setHeavy(e.target.value === "d12")}>
                <option>d10</option>
                <option>d12</option>
              </select>
            </label>
            <AssimTrayStepper
              label="Quantidade"
              die={heavy ? "d12" : "d10"}
              min={1}
              max={15}
              value={hits}
              onChange={setHits}
            />
          </div>
          <p>Cada símbolo vale 1 ponto de dano. Todos os dados contam.</p>
        </>
      ) : (
        <>
          {data ? (
            <p>
              Assimilação {d12} · Pressões acumuladas{" "}
              {
                resolveAssimilationTestOutcome(data, { sucesso: 0, adaptacao: 0, pressao: 0 })
                  .projectedPressures
              }
              /10
            </p>
          ) : (
            <AssimTrayStepper label="Nível" die="d12" min={1} max={10} value={level} onChange={setLevel} />
          )}
          <p>
            Um d10 e um d12 por nível.{" "}
            {data
              ? "Confirme para liberar cartas no Arquivo biológico."
              : "Sem ficha vinculada. Somente registro no histórico."}
          </p>
        </>
      )}
      <div className="ar-pool">
        <div>
          {pool.map(
            (n, i) =>
              n > 0 && (
                <b key={i + ":" + n}>
                  <AssimDie type={(["d6", "d10", "d12"] as const)[i]}>
                    {n}d{[6, 10, 12][i]}
                  </AssimDie>
                  <span className="sr-only">
                    {n}d{[6, 10, 12][i]}
                  </span>
                </b>
              ),
          )}
        </div>
        <strong>
          Manter {wanted} de {count}
        </strong>
      </div>
      {test && data && (
        <>
          <div className="ar-reserve">
            <span>Determinação {data.determinationPoints} ▶</span>
            <span>Assimilação {data.assimilationPoints} ◀</span>
          </div>
          <div className="ar-pair ar-options">
            <select
              aria-label="Ativar Origem"
              value={origin ?? ""}
              onChange={(e) => setSource((e.target.value || undefined) as typeof source)}
            >
              <option value="">Sem Origem</option>
              <option value="eventoMarcante" disabled={!data.eventoMarcante || data.eventoMarcanteUsado}>
                Evento +1 · {data.eventoMarcante || "—"}
              </option>
              <option value="ocupacao" disabled={!data.ocupacao || data.ocupacaoUsada}>
                Ocupação +1 · {data.ocupacao || "—"}
              </option>
            </select>
            <label>
              <input type="checkbox" checked={effort} onChange={(e) => setEffort(e.target.checked)} />
              Empenho +1 · 1 ▶
            </label>
            <label>
              <input
                type="checkbox"
                disabled={penalty === 2}
                checked={ignore || penalty === 2}
                onChange={(e) => setIgnore(e.target.checked)}
              />
              {penalty === 2 ? "Agir · 1 ▶" : "Perseverança · 1 ▶"}
            </label>
            {!manual && (
              <label>
                <input type="checkbox" checked={instinct} onChange={(e) => setInstinct(e.target.checked)} />
                Agir por Instinto · {data.assimilationPoints ? "1 ◀" : "2 ▶"}
              </label>
            )}
          </div>
          {wild && <p>Sem apoio. Em ações simples, Adaptação não anula Pressão.</p>}
          {critical && <p>Incapacitação · requer 2 Adaptações para ter sucesso.</p>}
          {!!penalty && (
            <p>Saúde · {ignore && penalty === 1 ? "Penalidade ignorada" : "−" + penalty + " em Sucessos"}</p>
          )}
        </>
      )}
      {error && <p role="alert">{error}</p>}
      <button type="button" className="assim-cta-primary" disabled={!!error} onClick={roll}>
        <Dices size={17} /> Rolar {mode.toLowerCase()}
      </button>
    </div>
  );
}
