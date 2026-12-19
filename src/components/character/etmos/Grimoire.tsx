"use client";
import { useEffect, useRef, useState } from "react";
import { carried, consumeParticles } from "@/lib/systems/etmosItems";
import { prepare, scenario, settle, type Variants } from "@/lib/systems/etmosScene";
import {
  costs,
  cast,
  composedRule,
  casting,
  grades,
  limits,
  type Etmos,
  type Phrase,
} from "@/lib/systems/etmos";
import { contextual, defaults, alive, totemic } from "@/lib/systems/etmosModules";
import { SpellCards, type Category } from "./SpellCards";
import "./grimoire.css";
import { vocabulary, complements, codeOf, skills, composeWords } from "@/lib/systems/etmosLexicon";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { rollEtmos } from "@/lib/dice/etmos";
import { commitEtmos } from "@/lib/firebase/etmos";
import { EtmosModal } from "./EtmosModal";
import { Card } from "./Editor";

export function Grimoire({
  d: record,
  variants,
  change,
  familiars,
  studyEnabled,
  proezas,
  uid,
  id,
  campaign,
  editable,
  run,
  busy,
  roll,
  name,
}: {
  name: string;
  d: Etmos;
  variants: Variants;
  change: (fn: (d: Etmos) => Etmos) => void;
  familiars: boolean;
  studyEnabled: boolean;
  proezas: boolean;
  uid: string;
  id: string;
  campaign: string;
  editable: boolean;
  busy: boolean;
  run: (task: () => Promise<void>) => void;
  roll: (kind: string, label: string, difficulty?: number, magic?: boolean) => void;
}) {
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const [context, setContext] = useState(defaults);
  const borrowed = carried(record).map((x) => x.particle!);
  const term = studyEnabled && !borrowed.includes(record.studying) ? record.studying : "";
  function withStudy(key: "actions" | "objects" | "traits") {
    return [...new Set([...record[key], ...[...borrowed, term].filter((x) => vocabulary[key].includes(x))])];
  }
  const d = {
    ...record,
    actions: withStudy("actions"),
    objects: withStudy("objects"),
    traits: withStudy("traits"),
  };
  const [page, setPage] = useState<"cast" | "saved" | "particles">("cast");
  const [category, setCategory] = useState<Category>("Função");
  const nav = useRef<HTMLElement>(null);
  function showPage(next: typeof page) {
    setPage(next);
    if (next !== page) {
      requestAnimationFrame(() => nav.current?.querySelector<HTMLButtonElement>("[aria-current]")?.focus());
    }
  }
  const [help, setHelp] = useState(false);
  const [action, setAction] = useState(""),
    [object, setObject] = useState(""),
    [parts, setParts] = useState<string[]>([]);
  const [intent, setIntent] = useState(""),
    [primary, setGrade] = useState(1),
    [silent, setSilent] = useState(false);
  const [selected, setSelected] = useState(""),
    [status, setStatus] = useState(""),
    [confirm, setConfirm] = useState(false);
  const [type, setType] = useState("Magia"),
    [compound, setCompound] = useState(false),
    [trained, setTrained] = useState<string[]>([]);
  const [secondary, setSecondary] = useState(0),
    [other, setOther] = useState("Corpo"),
    [rollOther, setRollOther] = useState(false);
  const combined = proezas && compound;
  const [source, setSource] = useState(""),
    [affinity, setAffinity] = useState(false),
    [capacity, setCapacity] = useState(record.capacity),
    [replace, setReplace] = useState(false);
  const magic = type === "Magia" || !proezas;
  const attribute = magic ? "Conjuração" : type === "Física" ? "Corpo" : type === "Mental" ? "Mente" : "Alma";
  const secondAttribute = ["Corpo", "Mente", "Alma"].filter((x) => x !== (magic ? "Alma" : attribute));
  const alternate = secondAttribute.includes(other) ? other : secondAttribute[0];
  const a = d.actions.includes(action) ? action : d.actions[0] || "",
    b = d.objects.includes(object) ? object : d.objects[0] || "";
  const extra = complements.slice(0, d.level).flat();
  const suffix = parts.filter((item) => extra.includes(item) || d.traits.includes(item));
  const [impact, setImpact] = useState("");
  const [derived, setDerived] = useState("");
  const target = d.objects.includes(derived) ? derived : "";
  const composed = composeWords(a, b, suffix, target);
  const words = magic
    ? composed.words
    : [type, ...trained.filter((k) => d.rudiments.includes(k))].join(" · ");
  const key = (p: Phrase) => JSON.stringify([p.words, p.intent, p.grade]);
  const scene = { key: key({ words, intent: intent.trim(), grade: primary }), source, affinity };
  const active = magic ? variants : {};
  const variant = scenario(record, active, scene, primary);
  const grade = combined ? Math.max(variant.grade, secondary) : variant.grade;
  const focus = !!active.etmosFocus;
  const whisper = magic && silent && skills(d).includes("Conjuração silenciosa");
  const learning = !!(term && magic && [a, b, ...suffix, target].includes(term));
  const temporary = magic
    ? [a, b, ...suffix, target].filter(
        (x) => borrowed.includes(x) && ![...record.actions, ...record.objects, ...record.traits].includes(x),
      )
    : [];
  const options =
    familiars && alive(record)
      ? context
      : {
          ...context,
          channel: false,
          indirect: false,
          place: context.place === "Familiar" ? "Sem proteção" : context.place,
        };
  function resolve(v: Etmos) {
    return magic
      ? contextual(
          v,
          grade,
          active.etmosScarcity && options.place === "Fantástico" ? { ...options, place: "Zona" } : options,
          learning,
          combined,
          whisper,
          proezas,
          combined ? [variant.grade, secondary, alternate === "Corpo"] : undefined,
        )
      : combined
        ? {
            ...composedRule(v, variant.grade, type === "Física", secondary, alternate === "Corpo"),
            blocked: false,
            refund: 0,
          }
        : {
            ...casting(v, grade, proezas, compound, false, type === "Física"),
            blocked: false,
            refund: 0,
          };
  }
  const rule = resolve(record);
  const ready = (!magic || !!(a && b && !composed.error)) && !!intent.trim();
  const phrase = { words, intent: intent.trim(), grade: primary, parts: suffix, derived: target };
  const choose = (p: Phrase) => {
    const [verb, ...tail] = p.words.split(" ");
    const first = d.actions.find((t) => codeOf(t) === verb.slice(0, 2).toUpperCase());
    const second = d.objects.find((t) => codeOf(t) === verb.slice(2).toUpperCase());
    const other = p.parts
      ? p.parts.map((t) => [...d.traits, ...extra].find((item) => item === t))
      : tail.map((code) => [...d.traits, ...extra].find((t) => codeOf(t) === code.toUpperCase()));
    if (!first || !second || other.some((t) => !t)) {
      setStatus("Esta frase exige partículas ausentes do grimório.");
      return;
    }
    showPage("cast");
    setDerived(p.derived || "");
    setType("Magia");
    setAction(first);
    setObject(second);
    setParts(other as string[]);
    setGrade(p.grade);
    setIntent(p.intent);
    setStatus("");
    setCompound(false);
    setSilent(false);
  };
  function save() {
    change((current) => ({
      ...(active.etmosPrepared ? prepare(current, scene.key, primary) : current),
      spells: [...current.spells.filter((p) => key(p) !== key(phrase)), phrase],
    }));
    setStatus("");
  }
  function apply() {
    run(async () => {
      const dice = rule.check === null ? null : rollEtmos(0, 0);
      const result = cast(record, rule, dice?.total ?? null);
      const message = [
        words,
        grades[grade],
        "+" + (rule.cost + (result.effect ? 0 : rule.refund)) + (focus ? " desgaste do totem" : " Estresse"),
        dice ? "Fadiga " + dice.dice.join(" + ") + " contra " + rule.check : "",
        result.data.dead
          ? "Efeito realizado · morte após a ação"
          : result.effect
            ? "Ação liberada"
            : "Fadiga · ação falhou",
      ]
        .filter(Boolean)
        .join(" · ");
      await commitEtmos(
        campaign,
        id,
        (current) => {
          if (
            scenario(current, active, scene, primary).error ||
            (focus &&
              (current.wear !== record.wear ||
                current.capacity !== record.capacity ||
                current.totem !== record.totem)) ||
            current.studying !== record.studying ||
            JSON.stringify(carried(current).map((x) => [x.id, x.particle])) !==
              JSON.stringify(carried(record).map((x) => [x.id, x.particle])) ||
            current.stress !== d.stress ||
            current.exceeded !== d.exceeded ||
            current.Corpo !== d.Corpo ||
            JSON.stringify(resolve(current)) !== JSON.stringify(rule)
          )
            throw Error("A ficha mudou. Confira o custo.");
          const castResult = cast(current, rule, dice?.total ?? null);
          const cost = rule.cost + (castResult.effect ? 0 : rule.refund);
          const paid = { ...castResult.data, stress: current.stress + (focus ? 0 : cost) };
          const next = magic ? settle(paid, variants, scene, cost) : paid;
          if (!castResult.effect) return { ...next, shareLeft: 0 };
          return consumeParticles(next, temporary);
        },
        {
          rollerUid: uid,
          rollerName: name,
          system: "etmos",
          rollType: "etmos_cast",
          label: words,
          summary: message,
          details: {
            characterId: id,
            grade,
            cost: rule.cost + (result.effect ? 0 : rule.refund),
            focus,
            dice: dice?.dice ?? [],
          },
          outcome: result.effect ? "success" : "failure",
        },
      );
      if (!mounted.current) return;
      if (magic && result.effect) setImpact(words);
      requestDiceRoll({
        characterId: id,
        characterName: name,
        label: words,
        etmosMagic: magic,
        ...(magic && result.effect ? { attributeKey: "Conjuração", autoRoll: true } : {}),
        etmosCast: { dice: dice?.dice ?? [], summary: message, success: result.effect },
      });
      setStatus(message);
      setConfirm(false);
    });
  }
  return (
    <div className="et-studio et-wall">
      <nav ref={nav} className="eg-tabs" aria-label="Grimório">
        <button
          type="button"
          aria-current={page === "cast" ? "page" : undefined}
          onClick={() => showPage("cast")}
        >
          {magic ? "Conjurar" : "Proeza"}
        </button>
        <button
          type="button"
          aria-current={page === "saved" ? "page" : undefined}
          onClick={() => showPage("saved")}
        >
          Magias salvas · {d.spells.length}
        </button>
        <button
          type="button"
          aria-current={page === "particles" ? "page" : undefined}
          onClick={() => showPage("particles")}
        >
          Partículas
        </button>
      </nav>
      {proezas && page === "cast" && (
        <label>
          Ação
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {["Magia", "Física", "Mental", "Mágica"].map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
      )}
      {(page === "particles" || (magic && page === "cast")) && (
        <SpellCards
          words={composed.words}
          terms={[a, b, ...suffix]}
          derived={suffix.some((t) => codeOf(t) === "MUT") ? target : ""}
          category={page === "particles" ? category : null}
          choices={{ Função: d.actions, Objeto: d.objects, Características: d.traits, Complementos: extra }}
          enlarge={setSelected}
          help={() => setHelp(true)}
          pick={(group) => {
            if (group) setCategory(group);
            showPage(group ? "particles" : "cast");
          }}
          choose={(group, t) => {
            setType("Magia");
            if (group === "Função") setAction(t);
            else if (group === "Objeto") setObject(t);
            else setParts(suffix.includes(t) ? suffix.filter((x) => x !== t) : [...suffix, t]);
            if (group === "Função" || group === "Objeto") showPage("cast");
          }}
        />
      )}
      {page === "cast" && (
        <>
          {magic ? (
            <>
              {(!a || !b) && <p>Escolha uma função e um objeto na edição da ficha.</p>}
              {skills(d).includes("Conjuração silenciosa") && (
                <label>
                  <input type="checkbox" checked={silent} onChange={(e) => setSilent(e.target.checked)} />{" "}
                  Sussurrar · +1 Estresse
                </label>
              )}
            </>
          ) : (
            <div className="et-row">
              {d.rudiments.map((k) => (
                <button
                  key={k}
                  aria-pressed={trained.includes(k)}
                  onClick={() =>
                    setTrained(trained.includes(k) ? trained.filter((t) => t !== k) : [...trained, k])
                  }
                >
                  {k}
                </button>
              ))}
            </div>
          )}
          {magic && suffix.some((t) => codeOf(t) === "MUT") && (
            <label>
              Objeto de derivação
              <select value={target} onChange={(e) => setDerived(e.target.value)}>
                <option value="">Escolha um objeto</option>
                {d.objects.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
          )}
          {magic && composed.error && <p role="alert">{composed.error}</p>}
          {!magic && (
            <h3 key={words} className="et-phrase">
              {words}
            </h3>
          )}
          <label>
            Intenção
            <input
              value={intent}
              maxLength={160}
              onChange={(e) => setIntent(e.target.value)}
              placeholder="Acender a lamparina da viela"
            />
          </label>
          <div className="eg-options">
            <label>
              Complexidade com o Mestre
              <select value={primary} onChange={(e) => setGrade(+e.target.value)}>
                {grades.map((g, i) => (
                  <option key={g} value={i}>
                    {g}
                  </option>
                ))}
              </select>
            </label>
            {magic && (
              <details className="et-print">
                <summary>
                  Cena · {options.place}
                  {rule.refund ? " · Refluxo −1" : ""}
                </summary>
                <fieldset>
                  <label>
                    Onde está o orador?
                    <select
                      value={options.place}
                      onChange={(e) =>
                        setContext({
                          ...context,
                          place: e.target.value,
                          rank: e.target.value === "Totem" ? record.rank : defaults.rank,
                        })
                      }
                    >
                      <option>Fantástico</option>
                      <optgroup label="Mundano">
                        <option>Santuário</option>
                        <option>Totem</option>
                        {familiars && totemic(d) && <option>Familiar</option>}
                        <option>Sem proteção</option>
                      </optgroup>
                    </select>
                  </label>
                  {(["Santuário", "Totem"].includes(options.place) ||
                    (active.etmosScarcity && options.place === "Fantástico")) && (
                    <label>
                      Rank · adicional acima de Trivial
                      <input
                        type="number"
                        min={0}
                        value={context.rank}
                        onChange={(e) => setContext({ ...context, rank: +e.target.value })}
                      />
                    </label>
                  )}
                  {(["field", "channel", "indirect", "support"] as const).map((key, i) =>
                    (
                      key === "support"
                        ? !skills(d).includes("Técnicas de apoio")
                        : key !== "field" && (!familiars || !alive(d))
                    ) ? null : (
                      <label key={key}>
                        <input
                          type="checkbox"
                          checked={context[key]}
                          onChange={(e) => setContext({ ...context, [key]: e.target.checked })}
                        />{" "}
                        {
                          [
                            "Campo de distorção · +1 acima de Trivial",
                            "Conjurar pelo familiar · +1",
                            "Afetar pelo vínculo · +2",
                            "Alvo voluntário · Técnicas de apoio",
                          ][i]
                        }
                      </label>
                    ),
                  )}
                </fieldset>
              </details>
            )}
          </div>
          {proezas && (
            <label>
              <input type="checkbox" checked={compound} onChange={(e) => setCompound(e.target.checked)} />{" "}
              Proeza composta · +1 Estresse
            </label>
          )}
          {combined && (
            <fieldset>
              <label>
                Outra proeza
                <select value={alternate} onChange={(e) => setOther(e.target.value)}>
                  {secondAttribute.map((k) => (
                    <option key={k} value={k}>
                      {k === "Corpo" ? "Física" : k === "Mente" ? "Mental" : "Mágica"}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Complexidade da outra proeza
                <select value={secondary} onChange={(e) => setSecondary(+e.target.value)}>
                  {grades.map((g, i) => (
                    <option value={i} key={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Atributo do teste
                <select
                  value={rollOther ? "second" : "first"}
                  onChange={(e) => setRollOther(e.target.value === "second")}
                >
                  <option value="first">{magic ? "Alma" : attribute}</option>
                  <option value="second">{alternate}</option>
                </select>
              </label>
              <output>Maior grau · {grades[grade]}</output>
            </fieldset>
          )}
          {active.etmosSource && (
            <fieldset>
              <label>
                Fonte específica da magia
                <input
                  maxLength={80}
                  value={source}
                  placeholder="Ex. água da cisterna da escola"
                  onChange={(e) => setSource(e.target.value)}
                />
              </label>
              {d.drained.length > 0 && (
                <>
                  <p>Usadas nesta cena · {d.drained.join(", ")}</p>
                  <button
                    disabled={!editable || busy}
                    onClick={() => change((v) => ({ ...v, drained: [], shareLeft: 0, accept: 0 }))}
                  >
                    Nova cena · renovar fontes
                  </button>
                </>
              )}
            </fieldset>
          )}
          {focus && (
            <fieldset disabled={!editable || busy}>
              <strong>
                {d.totem || "Defina o Totem em Editar ficha"} · desgaste {d.wear}/{d.capacity + d.Alma}
              </strong>
              <label>
                <input type="checkbox" checked={affinity} onChange={(e) => setAffinity(e.target.checked)} />{" "}
                Afinidade do totem · reduzir um grau
              </label>
              <details>
                <summary>Configurar ou substituir totem</summary>
                <label>
                  Capacidade base + Alma ({d.Alma})
                  <input
                    type="number"
                    min={0}
                    value={capacity}
                    onChange={(e) => setCapacity(+e.target.value)}
                  />
                </label>
                <button
                  disabled={!Number.isSafeInteger(capacity) || capacity < 0}
                  onClick={() => change((v) => ({ ...v, capacity }))}
                >
                  Salvar capacidade
                </button>
                <button
                  onClick={() => {
                    if (!replace) return setReplace(true);
                    change((v) => ({ ...v, wear: 0 }));
                    setReplace(false);
                  }}
                >
                  {replace ? "Confirmar troca e zerar desgaste" : "Substituir totem"}
                </button>
              </details>
            </fieldset>
          )}
          {active.etmosPrepared && (
            <strong>
              Preparadas · {d.prepared.length}/{d.Mente}
            </strong>
          )}
          {temporary.length > 0 && <strong>Do inventário · {temporary.join(" · ")}</strong>}
          {learning && <strong>Em estudo · {term} · Estresse ×3</strong>}
          <div className="eg-result">
            <output
              data-limit={!focus && rule.allowed && d.stress + rule.cost >= limits(d, proezas).stress}
              aria-live="polite"
            >
              {variant.error ||
                (rule.allowed
                  ? focus
                    ? grades[grade] +
                      " · +" +
                      rule.cost +
                      " desgaste · " +
                      (d.wear + rule.cost) +
                      "/" +
                      (d.capacity + d.Alma) +
                      (d.wear + rule.cost >= d.capacity + d.Alma ? " · quebra" : "")
                    : "+" +
                      rule.cost +
                      " Estresse · saldo " +
                      (d.stress + rule.cost) +
                      "/" +
                      limits(d, proezas).stress +
                      (rule.exceed ? " · Exceder os limites" : "")
                  : rule.blocked
                    ? "Confira o vínculo e a proteção no Mundano"
                    : "Complexidade acima do limite")}
            </output>
            {editable && (
              <div className="et-row ez-cast">
                {impact && (
                  <strong aria-hidden className="ez-impact" onAnimationEnd={() => setImpact("")}>
                    {impact}
                  </strong>
                )}
                <button
                  className="et-mark"
                  disabled={
                    !ready ||
                    busy ||
                    !!variant.error ||
                    !rule.allowed ||
                    d.dead ||
                    d.wounds > limits(d, proezas).wounds
                  }
                  onClick={() => setConfirm(true)}
                >
                  {magic ? "Conjurar" : "Executar"}
                </button>
                {magic && (
                  <button
                    disabled={
                      !ready ||
                      busy ||
                      combined ||
                      learning ||
                      temporary.length > 0 ||
                      (!!active.etmosPrepared &&
                        (d.prepared.includes(scene.key) || d.prepared.length >= d.Mente))
                    }
                    onClick={save}
                  >
                    {active.etmosPrepared ? "Preparar · +" + costs[primary] + " Estresse" : "Guardar frase"}
                  </button>
                )}
                <button
                  disabled={!ready || busy}
                  onClick={() => roll(combined && rollOther ? alternate : attribute, words, undefined, magic)}
                >
                  Teste sem gastar
                </button>
              </div>
            )}
          </div>
        </>
      )}
      {page === "saved" && (
        <>
          {!d.spells.length && (
            <p className="ez-empty">Guarde suas frases favoritas para pregar aqui no grimório.</p>
          )}
          {d.spells.map((p) => (
            <div key={key(p)} className="et-row ez-slip">
              <button onClick={() => choose(p)}>
                <b>{p.words}</b> · {grades[p.grade]} · Carregar
                {variants.etmosPrepared && d.prepared.includes(key(p)) ? " · preparada" : ""}
                <br />
                {p.intent}
              </button>
              {editable && (
                <button
                  disabled={busy}
                  onClick={() =>
                    change((current) => ({
                      ...current,
                      prepared: current.prepared.filter((k) => k !== key(p)),
                      spells: current.spells.filter((x) => key(x) !== key(p)),
                    }))
                  }
                >
                  Remover
                </button>
              )}
            </div>
          ))}
        </>
      )}
      {status && <p role="status">{status}</p>}
      <EtmosModal size="sm" open={help} onClose={() => setHelp(false)} title="Como conjurar">
        <div className="et-studio">
          <p>
            Toque nas cartas para trocar a função e o objeto. Em Partículas, use a lupa para ampliar uma
            carta.
          </p>
          <p>Acrescente características ou complementos. Invocar + Elemento + Fogo pode acender uma vela.</p>
          <p>
            Descreva a intenção e combine a complexidade com o Mestre. Confira a cena e o custo antes de
            confirmar.
          </p>
        </div>
      </EtmosModal>
      <EtmosModal
        size="sm"
        open={!!selected}
        onClose={() => setSelected("")}
        title={selected}
        bodyClassName="et-poster"
      >
        <Card term={selected} />
      </EtmosModal>
      <EtmosModal
        variant={rule.check !== null ? "alerta" : "padrao"}
        open={confirm}
        onClose={() => setConfirm(false)}
        title={words}
      >
        <div className="et-studio">
          <p>
            {intent} · {grades[grade]}
          </p>
          <p>
            Registrar a ação na mesa e somar {rule.cost} de {focus ? "desgaste ao totem" : "Estresse"}?
          </p>
          {rule.check !== null && (
            <p>
              Fadiga · 2d6 acima de {rule.check} causa{" "}
              {rule.check === d.Corpo + 3 ? "morte após o efeito" : "falha da ação"}.
            </p>
          )}
          <button
            className="et-mark"
            disabled={busy || !editable || !!variant.error || !rule.allowed}
            onClick={apply}
          >
            Confirmar ação
          </button>
        </div>
      </EtmosModal>
    </div>
  );
}
