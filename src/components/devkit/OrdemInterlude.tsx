"use client";

import { useState } from "react";
import { MoonStar } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { ORDEM_INTERLUDE_ACTIONS as actions, ORDEM_REST_CONDITIONS as shelters } from "@/lib/systems/ordemRules";
import { cast, grimoire, restriction } from "./ordemCasting";
import type { Edition } from "./ordemIdentity";
import type { sampleMeters } from "./OrdemMeters";
import { pdMax, recovery, restLimit, vigilRecovery, type Plan, type RestPatch } from "./ordemRest";
import "./ordem-interlude.css";

type Values = ReturnType<typeof sampleMeters>;
type Props = {
  edition: Edition;
  stats: Values;
  presence: number;
  update: (patch: Partial<Values>) => void;
  startScene: () => void;
  close: () => void;
  finishScene?: (patch: Partial<Values>) => void;
  learned?: string[];
  peLimit?: number;
  pdLimit?: number;
};
const meals = { nutritivo: "Nutritivo", energetico: "Energético", favorito: "Favorito", rapido: "Rápido" };
const names = { pv: "PV", pd: "PD", pe: "PE", san: "SAN" };
const rune = grimoire.vigilia.find(a => a.kind === "Ritual")!;
const vigilActions = ["Runa de Brenna", "Motivação recebida", "Ajuste do Mestre"];

function NumberField({ label, value, min = 0, max, change }: {
  label: string; value: number; min?: number; max: number; change: (n: number) => void;
}) {
  const [input, setInput] = useState<string | null>(null);
  return <label>{label}<input type="number" min={min} max={max} inputMode="numeric"
    value={input ?? value} onFocus={e => e.target.select()} onBlur={() => setInput(null)}
    onChange={e => {
      setInput(e.target.value);
      change(Math.max(min, Math.min(max, Math.trunc(Number(e.target.value)))));
    }} /></label>;
}

export function OrdemInterlude({ edition, stats, presence, update, close, startScene, finishScene, learned, peLimit, pdLimit = pdMax }: Props) {
  const beta = edition === "vigilia";
  const legacy = edition === "legado";
  const { determination, identity } = stats;
  const [plan, setPlan] = useState<Plan>(() => ({
    first: "dormir", second: "relaxar", condition: "normal", companions: 0, meal: "nutritivo",
    limit: beta || identity.role === "Sobrevivente" ? 1 : restLimit(edition, stats.nex, presence, identity.origin),
  }));
  const canUseRune = !learned || learned.includes(rune.name);
  const [method, setMethod] = useState(!canUseRune || stats.used.includes(rune.name) ? 1 : 0);
  const [form, setForm] = useState(0);
  const [pv, setPv] = useState(0);
  const [pd, setPd] = useState(0);
  const [support, setSupport] = useState(2);
  const [receipt, setReceipt] = useState("");
  const selected = [plan.first, plan.second];
  const eating = selected.includes("alimentar");
  const sleeping = selected.includes("dormir");
  const relaxing = selected.includes("relaxar");
  const invoking = beta && method === 0;
  const target = form === 0 ? "pv" : "pd";
  const patch = beta ? vigilRecovery(stats, method === 2 ? pv : 0, method === 1 ? support : pd, pdLimit) : recovery(stats, plan, peLimit, pdLimit);
  const changes = (Object.keys(patch) as (keyof RestPatch)[]).map(k => ({
    key: k, from: stats[k], to: patch[k]!,
  }));
  const mealHint = {
    nutritivo: "Some uma recuperação de PV ao dormir.",
    energetico: "Some uma recuperação de PE ao dormir.",
    favorito: determination ? "Anote 2 PD temporários à parte." : "Recupere mais 2 SAN ao relaxar.",
    rapido: "Some +5 ao teste de revisão do caso.",
  };
  const hints = selected.map(id => {
    if (id === "alimentar") return mealHint[plan.meal];
    if (id === "revisar") return legacy && identity.origin === "Investigador" && stats.nex >= 75
      ? "Revisar caso · Olhar de Águia sem custo (+10)." : "Revise uma pista com a perícia adequada e a DT do Mestre.";
    return actions.find(a => a.id === id && a.category === "preparo")?.summary;
  }).filter(Boolean);
  const summary = selected.map(id => id === "alimentar" ? meals[plan.meal] : actions.find(a => a.id === id)?.label).filter(Boolean).join(" + ");
  const full = stats[target] >= (form === 0 ? stats.pvMax : pdLimit);
  const blocked = invoking ? restriction(rune, form, stats) || (full ? "Recurso já no máximo." : "") : "";
  function apply() {
    if (receipt || blocked) return;
    if (invoking) {
      const result = cast(rune, form, stats, null, sides => 1 + Math.floor(Math.random() * sides));
      const record = rune.name + " · " + result.lines.join(" · ");
      update({ ...result.patch, lastRest: record });
      setReceipt(record);
      return;
    }
    const record = [beta ? vigilActions[method] : summary,
      ...changes.map(c => "+" + (c.to - c.from) + " " + names[c.key]), ...(beta ? [] : hints)].join(" · ");
    const completed = { ...patch, lastRest: record };
    if (!beta && finishScene) finishScene(completed);
    else {
      if (!beta) startScene();
      update(completed);
    }
    setReceipt(record);
  }
  function actionSlot(slot: "first" | "second") {
    return <label>{slot === "first" ? "1ª ação" : "2ª ação"}
      <select value={plan[slot]} onChange={e => {
        const id = e.target.value as Plan["second"];
        if (slot === "second") setPlan({ ...plan, second: id });
        else if (id) setPlan({ ...plan, first: id, second: plan.second === id ? plan.first : plan.second });
      }}>
        {slot === "second" && <option value="">Sem ação</option>}
        {actions.map(a => <option key={a.id} value={a.id} disabled={slot === "second" && plan.first === a.id &&
          ["dormir", "relaxar", "alimentar"].includes(a.id)}>{a.label}</option>)}
      </select>
    </label>;
  }
  return <Modal open onClose={close} title={beta ? "Recuperação" : "Interlúdio"}
    eyebrow={beta ? "Contos da Vigília" : legacy ? "Renascimento Legado" : "Ordo Realitas"}
    frameClassName="ol-sheet or-rest" maxWidthClass="max-w-md"
    footer={<div className="ol-actions">{receipt ? <button onClick={close}>Fechar</button> : <>
      <button onClick={close}>Cancelar</button>
      <button className="ol-primary" onClick={apply} disabled={!!blocked || (beta && !invoking && !changes.some(c => c.from < c.to))}>
        {invoking ? "Invocar · 1d10" : beta ? "Registrar" : "Concluir"}
      </button></>}</div>}>
    <div className="or-night"><MoonStar size={26} strokeWidth={1.4} aria-hidden />
      <span>{receipt ? "Registrado" : beta ? "Vigília na mata" : legacy ? "Refúgio" : "Abrigo de campo"}</span>
    </div>
    {receipt ? <div className="or-record" role="status">{receipt}</div> : <>
      {beta ? <>
        <small>Para renovar relações, use Caso → Avançar a sessão → Descanso.</small>
        <label>Fonte da recuperação<select value={method} onChange={e => setMethod(Number(e.target.value))}>
          {vigilActions.map((name, i) => <option key={name} value={i} disabled={i === 0 && !canUseRune}>{name}</option>)}
        </select></label>
        {invoking ? <>
          <label>Recuperar<select value={form} onChange={e => setForm(Number(e.target.value))}>
            <option value={0}>Vida</option><option value={1}>Determinação</option>
          </select></label>
          <small>{blocked || "Invocar apaga a runa no grimório até o fim da missão."}</small>
        </> : method === 1 ? <>
          <NumberField label="PD recebidos do aliado" value={support} min={2} max={16} change={setSupport} />
          <small>Informe o resultado do aliado. Grau 2 usa 2d4 e grau 3 usa 2d8. A relação é gasta por quem motiva.</small>
        </> : <>
          <div className="or-pair">
            <NumberField label="Somar PV" value={pv} max={stats.pvMax} change={setPv} />
            <NumberField label="Somar PD" value={pd} max={pdLimit} change={setPd} />
          </div>
          <small>Use os valores definidos pela mesa. A pausa não renova usos de missão.</small>
        </>}
      </> : <>
        <div className="or-pair">{actionSlot("first")}{actionSlot("second")}</div>
        {(sleeping || relaxing) && <div className="or-pair">
          <label>Descanso<select value={plan.condition} onChange={e => setPlan({ ...plan, condition: e.target.value as Plan["condition"] })}>
            {shelters.map(s => <option key={s.id} value={s.id}>{s.label} {s.multiplierLabel}</option>)}
          </select></label>
          <NumberField label="Recuperação base" min={1} max={99} value={plan.limit} change={limit => setPlan({ ...plan, limit })} />
        </div>}
        {(eating || relaxing) && <div className="or-pair">
          {eating && <label>Prato<select value={plan.meal} onChange={e => setPlan({ ...plan, meal: e.target.value as Plan["meal"] })}>
            {Object.entries(meals).map(([key, name]) => <option key={key} value={key} disabled={key === "energetico" && determination}>{name}</option>)}
          </select></label>}
          {relaxing && <NumberField label="Companheiros relaxando" value={plan.companions} max={99}
            change={companions => setPlan({ ...plan, companions })} />}
        </div>}
        {hints.map((hint, i) => <small key={i}>{hint}</small>)}
      </>}
      <div className="or-gains" role="status">
        {invoking ? <b>{names[target]} {stats[target]} + 1d10</b> : changes.length ?
          changes.map(c => <span key={c.key}>{names[c.key]} {c.from} → <b>{c.to}</b></span>) : "Sem alteração nos medidores"}
      </div>
      {!beta && <small>Concluir inicia uma nova cena.{hints.length > 0 && " Aplique os bônus de preparo na mesa."}</small>}
      {stats.lastRest && <details><summary>Último registro</summary>{stats.lastRest}</details>}
    </>}
  </Modal>;
}
