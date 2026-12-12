"use client";
import { useState } from "react";
import { cast, casting, grades, limits, type Etmos, type Phrase } from "@/lib/systems/etmos";
import { complements, codeOf, skills, composeWords } from "@/lib/systems/etmosLexicon";
import { rollEtmos } from "@/lib/dice/etmos";
import { commitEtmos } from "@/lib/firebase/etmos";
import { Modal } from "@/components/ui/Modal";
import { Card } from "./Editor";

export function Grimoire({
  d,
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
  proezas: boolean;
  uid: string;
  id: string;
  campaign: string;
  editable: boolean;
  busy: boolean;
  run: (task: () => Promise<void>) => void;
  roll: (kind: string, label: string) => void;
}) {
  const [action, setAction] = useState(""),
    [object, setObject] = useState(""),
    [parts, setParts] = useState<string[]>([]);
  const [intent, setIntent] = useState(""),
    [grade, setGrade] = useState(1),
    [silent, setSilent] = useState(false);
  const [selected, setSelected] = useState(""),
    [status, setStatus] = useState(""),
    [confirm, setConfirm] = useState(false);
  const [type, setType] = useState("Magia"),
    [compound, setCompound] = useState(false),
    [trained, setTrained] = useState<string[]>([]);
  const magic = type === "Magia" || !proezas;
  const attribute = magic
    ? "Conjuração"
    : type === "Física"
      ? "Corpo"
      : type === "Mental"
        ? "Mente"
        : "Alma";
  const a = d.actions.includes(action) ? action : d.actions[0] || "",
    b = d.objects.includes(object) ? object : d.objects[0] || "";
  const extra = complements.slice(0, d.level).flat();
  const suffix = parts.filter((item) => extra.includes(item) || d.traits.includes(item));
  const [derived, setDerived] = useState("");
  const target = d.objects.includes(derived) ? derived : "";
  const composed = composeWords(a, b, suffix, target);
  const words = magic
    ? composed.words
    : [type, ...trained.filter((k) => d.rudiments.includes(k))].join(" · ");
  const whisper = magic && silent && skills(d).includes("Conjuração silenciosa");
  const rule = casting(d, grade, proezas, compound, whisper, !magic && type === "Física");
  const ready = (!magic || !!(a && b && !composed.error)) && !!intent.trim();
  const phrase = { words, intent: intent.trim(), grade, parts: suffix, derived: target };
  const key = (p: Phrase) => JSON.stringify([p.words, p.intent, p.grade]);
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
    run(async () => {
      await commitEtmos(campaign, id, (current) => ({
        ...current,
        spells: [...current.spells.filter((p) => key(p) !== key(phrase)), phrase],
      }));
      setStatus("Frase guardada.");
    });
  }
  function apply() {
    run(async () => {
      const dice = rule.check === null ? null : rollEtmos(0, 0);
      const result = cast(d, rule, dice?.total ?? null);
      const message = [
        words,
        grades[grade],
        "+" + rule.cost + " Estresse",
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
            current.stress !== d.stress ||
            current.exceeded !== d.exceeded ||
            current.Corpo !== d.Corpo ||
            JSON.stringify(
              casting(current, grade, proezas, compound, whisper, !magic && type === "Física"),
            ) !== JSON.stringify(rule)
          )
            throw Error("A ficha mudou. Confira o custo.");
          return cast(current, rule, dice?.total ?? null).data;
        },
        {
          rollerUid: uid,
          rollerName: name,
          system: "etmos",
          rollType: "etmos_cast",
          label: words,
          summary: message,
          details: { characterId: id, grade, cost: rule.cost, dice: dice?.dice ?? [] },
          outcome: result.effect ? "success" : "failure",
        },
      );
      setStatus(message);
      setConfirm(false);
    });
  }
  return (
    <div className="et-studio et-wall">
      <small>{magic ? "OFICINA / PALAVRAS" : "OFICINA / RUDIMENTOS"}</small>
      <h2>{magic ? "Frases mágicas" : "Proeza " + type.toLowerCase()}</h2>
      {proezas && (
        <label>
          Ação
          <select value={type} onChange={(e) => setType(e.target.value)}>
            {["Magia", "Física", "Mental", "Mágica"].map((k) => (
              <option key={k}>{k}</option>
            ))}
          </select>
        </label>
      )}
      {magic ? (
        <>
          <div className="et-cards">
            {[a, b, ...suffix].map((term, i) =>
              term ? (
                <button
                  type="button"
                  key={term + i}
                  onClick={() => setSelected(term)}
                  aria-label={"Ampliar " + term}
                >
                  <Card term={term} />
                </button>
              ) : null,
            )}
          </div>
          <div className="et-cols">
            {[d.actions, d.objects].map((terms, i) => (
              <label key={i}>
                {i ? "Objeto" : "Função"}
                <select value={i ? b : a} onChange={(e) => (i ? setObject : setAction)(e.target.value)}>
                  {terms.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          {(!a || !b) && <p>Escolha uma função e um objeto na edição da ficha.</p>}
          <div className="et-row">
            {d.traits.map((t) => (
              <button
                key={t}
                aria-pressed={suffix.includes(t)}
                onClick={() =>
                  setParts(suffix.includes(t) ? suffix.filter((x) => x !== t) : [...suffix, t])
                }
              >
                {t}
              </button>
            ))}
          </div>
          <details>
            <summary>Complementos · nível {d.level}</summary>
            <div className="et-row">
              {extra.map((t) => (
                <button
                  key={t}
                  aria-pressed={suffix.includes(t)}
                  onClick={() =>
                    setParts(suffix.includes(t) ? suffix.filter((x) => x !== t) : [...suffix, t])
                  }
                >
                  {t}
                </button>
              ))}
            </div>
          </details>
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
      <h3 key={words} className="et-phrase">
        {words}
      </h3>
      <label>
        Intenção
        <input
          value={intent}
          maxLength={160}
          onChange={(e) => setIntent(e.target.value)}
          placeholder="Acender a lamparina da viela"
        />
      </label>
      <label>
        Complexidade definida com o Mestre
        <select value={grade} onChange={(e) => setGrade(+e.target.value)}>
          {grades.map((g, i) => (
            <option key={g} value={i}>
              {g}
            </option>
          ))}
        </select>
      </label>
      {proezas && (
        <label>
          <input type="checkbox" checked={compound} onChange={(e) => setCompound(e.target.checked)} />{" "}
          Composta · use o maior grau e some 1 Estresse
        </label>
      )}
      <output aria-live="polite">
        {rule.allowed
          ? "+" +
            rule.cost +
            " Estresse · saldo " +
            (d.stress + rule.cost) +
            "/" +
            limits(d).stress +
            (rule.exceed ? " · Exceder os limites" : "")
          : "Complexidade acima do limite"}
      </output>
      {editable && (
        <>
          <div className="et-row">
            <button
              className="et-mark"
              disabled={!ready || busy || !rule.allowed || d.dead || d.wounds > limits(d).wounds}
              onClick={() => setConfirm(true)}
            >
              {magic ? "Conjurar" : "Executar"}
            </button>
            {magic && (
              <button disabled={!ready || busy} onClick={save}>
                Guardar frase
              </button>
            )}
            <button disabled={!ready || busy} onClick={() => roll(attribute, words)}>
              Teste sem gastar
            </button>
          </div>
          <p role="status">{status}</p>
        </>
      )}
      <h3>Grimório · {d.spells.length}</h3>
      {!d.spells.length && <p>Seu grimório ainda está vazio.</p>}
      {d.spells.map((p) => (
        <div key={key(p)} className="et-row">
          <button onClick={() => choose(p)}>
            {p.words} · {grades[p.grade]}
            <br />
            {p.intent}
          </button>
          {editable && (
            <button
              disabled={busy}
              onClick={() =>
                run(() =>
                  commitEtmos(campaign, id, (current) => ({
                    ...current,
                    spells: current.spells.filter((x) => key(x) !== key(p)),
                  })),
                )
              }
            >
              Remover
            </button>
          )}
        </div>
      ))}
      <Modal open={!!selected} onClose={() => setSelected("")} title={selected} bodyClassName="et-poster">
        <Card term={selected} />
      </Modal>
      <Modal open={confirm} onClose={() => setConfirm(false)} title={words} bodyClassName="et-poster">
        <div className="et-studio">
          <p>
            {intent} · {grades[grade]}
          </p>
          <p>Registrar a ação na mesa e somar {rule.cost} de Estresse?</p>
          {rule.check !== null && (
            <p>
              Fadiga · 2d6 acima de {rule.check} causa{" "}
              {rule.check === d.Corpo + 3 ? "morte após o efeito" : "falha da ação"}.
            </p>
          )}
          <button className="et-mark" disabled={busy || !editable || !rule.allowed} onClick={apply}>
            Confirmar ação
          </button>
        </div>
      </Modal>
    </div>
  );
}
