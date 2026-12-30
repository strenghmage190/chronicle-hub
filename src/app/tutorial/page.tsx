"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  RotateCcw,
  UserRound,
  Shield,
  Eye,
  MonitorPlay,
  Dices,
} from "lucide-react";
import { ExampleSheet } from "@/components/landing/ExampleSheet";
import { TurnSeal } from "@/components/live/TurnSeal";
import { worldStyle } from "@/components/worlds/Worlds";
import { ResourceAdjust } from "@/components/ui/ResourceAdjust";
import { CAMPAIGN_SYSTEMS, getSystemMeta } from "@/lib/systems/catalog";
import type { CampaignSystem } from "@/lib/systems/types";
import { resolveHubSystemSkin } from "@/lib/systems/hubSkin";
import { wikiSearchKey } from "@/lib/wiki/mentions";
import {
  rollV5Pool,
  rollV20Pool,
  rollOrdemCheck,
  rollGenericDice,
  rollAssimilacaoPool,
  rollBeyondersPool,
} from "@/lib/dice/engine";
import { rollEtmos } from "@/lib/dice/etmos";
import styles from "./lesson.module.css";

function exampleRoll(id: CampaignSystem) {
  switch (id) {
    case "vtm_v5":
      return rollV5Pool(5, 2).summary;
    case "vtm_v20":
      return rollV20Pool(5).summary;
    case "ordem_paranormal":
      return rollOrdemCheck(2, 5).summary;
    case "beyonders":
      return (
        "Faces · " +
        rollBeyondersPool(2, 2)
          .map((d) => d.valorNumerico)
          .join(" / ")
      );
    case "assimilacao":
      return rollAssimilacaoPool({ d6Count: 2, d10Count: 1, keepAll: true })
        .summary;
    case "etmos":
      return "2d6 + 1 · Total " + rollEtmos(1, 7).total;
    case "generic":
      return rollGenericDice(1, 20, 2).summary;
  }
}
const tracks = {
  jogador: [
    "Abra sua ficha",
    "Faça uma rolagem",
    "Encontre a pista",
    "Teste a ficha de bolso",
  ],
  mestre: [
    "Prepare o cenário",
    "Revele um NPC",
    "Confira a perspectiva",
    "Projete a cena",
    "Recupere uma versão",
  ],
};
type Role = keyof typeof tracks;
const progressKey = "chronicle:tutorial:local:1";
export default function Tutorial() {
  const [id, setId] = useState<CampaignSystem>("vtm_v5");
  const [role, setRole] = useState<Role>("jogador");
  const [step, setStep] = useState(0);
  const [completed, setCompleted] = useState<number[]>([]);
  const lesson = useRef<HTMLElement>(null);
  const [ready, setReady] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("system");
    const preset = CAMPAIGN_SYSTEMS.find(s => s.id === requested);
    if (preset) setId(preset.id);
    try {
      const state = JSON.parse(localStorage.getItem(progressKey) ?? "null");
      if (
        state && (!preset || preset.id === state.id) &&
        CAMPAIGN_SYSTEMS.some((s) => s.id === state.id) &&
        (state.role === "jogador" || state.role === "mestre") &&
        Number.isInteger(state.step) &&
        state.step >= 0 &&
        state.step <= tracks[state.role as Role].length
      ) {
        setId(state.id);
        setRole(state.role);
        setStep(state.step);
        if (Array.isArray(state.completed)) {
          setCompleted(tracks[state.role as Role].map((_, i) => i).filter(i => state.completed.includes(i)));
        }
      }
    } catch {
      /* A demonstração continua em memória. */
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem(progressKey, JSON.stringify({ id, role, step, completed }));
      } catch {}
  }, [ready, id, role, step, completed]);

  function goToStep(index: number) {
    setStep(index);
    requestAnimationFrame(() => lesson.current?.querySelector("h2")?.focus());
  }

  function restart() {
    setCompleted([]);
    setAttempt(previous => previous + 1);
    goToStep(0);
  }
  const meta = getSystemMeta(id),
    track = tracks[role];
  return (
    <main
      className={styles.stage}
      data-theme={meta.defaultTheme}
      data-edition={id}
      data-system={resolveHubSystemSkin(id)}
      style={worldStyle(id)}
    >
      <div className={styles.body}>
        <header>
          <Link href="/">
            <ArrowLeft size={16} /> Chronicle Hub
          </Link>
          <Link href="/campaigns">Sair da demonstração</Link>
        </header>
        <div className={styles.setup}>
          <div>
            <p className={styles.overline}>Campanha de demonstração</p>
            <h1 className="font-display">A última passagem</h1>
            <p>Uma mala ficou na plataforma. O último trem já partiu.</p>
          </div>
          <label>
            Sistema
            <select
              className="input-dark"
              value={id}
              onChange={(e) => {
                setId(e.target.value as CampaignSystem);
                const url = new URL(window.location.href);
                url.searchParams.set("system", e.target.value);
                window.history.replaceState(null, "", url);
                restart();
              }}
            >
              {CAMPAIGN_SYSTEMS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.shortName}
                </option>
              ))}
            </select>
          </label>
        </div>
        <div className={styles.tabs} role="group" aria-label="Papel no tutorial">
          {(["jogador", "mestre"] as const).map((key) => (
            <button
              key={key}
              aria-pressed={role === key}
              onClick={() => {
                if (role !== key) {
                  setRole(key);
                  restart();
                }
              }}
            >
              {key === "jogador" ? <UserRound size={17} aria-hidden /> : <Shield size={17} aria-hidden />}
              {key === "jogador" ? "Jogador" : "Mestre"}
            </button>
          ))}
        </div>
        <section className={styles.lesson} ref={lesson}>
          <nav aria-label="Etapas do tutorial">
            <div className={styles.route}>
              <span className={styles.overline}>{meta.shortName}</span>
              <span className="font-mono-num">
                {step === track.length ? "Fim" : `Etapa ${step + 1} de ${track.length}`}
              </span>
            </div>
            <ol>
              {track.map((label, i) => (
                <li key={label}>
                  <button
                    aria-label={`Etapa ${i + 1}: ${label}`}
                    aria-current={step === i ? "step" : undefined}
                    onClick={() => goToStep(i)}
                  >
                    <span className="font-mono-num">{completed.includes(i) ? "✓" : String(i + 1).padStart(2, "0")}</span>
                    {label}
                  </button>
                </li>
              ))}
            </ol>
            <button
              className={styles.reset}
              onClick={restart}
            >
              <RotateCcw size={16} />
              Reiniciar
            </button>
          </nav>
          {ready && (
            <Exercise
              key={[attempt, role, id, step].join("-")}
              {...{ role, id, step, completed, restart }}
              next={(done) => {
                if (done && !completed.includes(step)) setCompleted([...completed, step]);
                goToStep(step + 1);
              }}
              resume={() => goToStep(track.findIndex((_, i) => !completed.includes(i)))}
            />
          )}
        </section>
        <p className={styles.note}>
          Exercício local. Os dados, as mensagens e a projeção desta mesa não
          saem do navegador.
        </p>
      </div>
    </main>
  );
}
function Exercise({
  role,
  id,
  step,
  next,
  completed,
  resume,
  restart,
}: {
  role: Role;
  id: CampaignSystem;
  step: number;
  next: (done: boolean) => void;
  completed: number[];
  resume: () => void;
  restart: () => void;
}) {
  const [result, setResult] = useState("");
  const [text, setText] = useState("");
  const [amount, setAmount] = useState(2);
  const track = tracks[role],
    title = track[step];
  const done = Boolean(result);
  const finished = completed.length === track.length;
  const action = (label: string, outcome: string) => (
    <button className={done ? "btn-ghost-glass" : "btn-accent"} onClick={() => setResult(outcome)}>
      {label}
    </button>
  );
  return (
    <article className={styles.exercise}>
      <div className={styles.heading}>
        <TurnSeal system={id} />
        <h2 className="font-display" tabIndex={-1}>{title || (finished ? "Exercício concluído" : "Etapas pendentes")}</h2>
      </div>
      {!title ? (
        <>
          <p>
            {finished
              ? "Você concluiu o percurso de " + role + ". Experimente o outro papel ou entre em uma campanha."
              : "Você completou " + completed.length + " de " + track.length + " etapas."}
          </p>
          {!finished && <button className="btn-accent" onClick={resume}>Retomar etapa pendente</button>}
          <Link className="btn-accent" href="/campaigns">
            Minhas campanhas
          </Link>
          <button onClick={restart}>Praticar de novo</button>
        </>
      ) : (
        <>
          {role === "jogador" ? (
            <>
              {step === 0 && (
                <>
                  <p>
                    Em Fichas, escolha seu personagem para consultar os recursos
                    da sessão.
                  </p>
                  {done ? (
                    <ExampleSheet id={id} />
                  ) : (
                    action("Abrir ficha", "Você já pode rolar com esta ficha.")
                  )}
                </>
              )}
              {step === 1 && (
                <>
                  <p>
                    Na bandeja de Dados, experimente um teste de exemplo para
                    investigar a plataforma.
                  </p>
                  <button
                    className={done ? "btn-ghost-glass" : "btn-accent"}
                    onClick={() => setResult(exampleRoll(id))}
                  >
                    <Dices size={18} />
                    Rolar dados
                  </button>
                </>
              )}
              {step === 2 && (
                <>
                  <p>
                    Procure por “estação” na busca rápida. Você também pode
                    digitar sem acentos.
                  </p>
                  <input
                    aria-label="Buscar pista"
                    value={text}
                    className="input-dark"
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Buscar na campanha"
                  />
                  {text.trim() &&
                    wikiSearchKey("Bilhete da estação").includes(
                      wikiSearchKey(text.trim()),
                    ) &&
                    action(
                      "Bilhete da estação",
                      "A mala pertence a Luz, a chefe da estação.",
                    )}
                </>
              )}
              {step === 3 && (
                <>
                  <p>
                    No celular, toque no caderno da ficha. Abra o ajuste abaixo
                    e gaste uma das duas cargas da lanterna.
                  </p>
                  <ResourceAdjust
                    label="Lanterna"
                    current={amount}
                    max={2}
                    onDelta={(d) => {
                      const n = Math.max(0, Math.min(2, amount + d));
                      setAmount(n);
                      setResult(
                        n === 1 ? "A luz revela uma chave sob o banco." : "",
                      );
                    }}
                  />
                </>
              )}
            </>
          ) : (
            <>
              {step === 0 && (
                <>
                  <p>
                    No Escudo, escolha um cenário para a mesa. Sua pista privada
                    fica no roteiro.
                  </p>
                  <label>
                    Cenário
                    <select
                      className="input-dark"
                      value={text}
                      onChange={(e) => setText(e.target.value)}
                    >
                      <option value="">Escolher…</option>
                      <option>Plataforma 7</option>
                      <option>Saguão vazio</option>
                    </select>
                  </label>
                  {text &&
                    action(
                      "Iniciar cena",
                      text + " · A cena foi apresentada. Luz continua oculta.",
                    )}
                </>
              )}
              {step === 1 && (
                <>
                  <p>
                    O grupo achou a chave. Na Wiki, revele a identidade de Luz,
                    mantendo o segredo sob sua guarda.
                  </p>
                  {action(
                    "Revelar Luz",
                    "Luz · Chefe da estação. A anotação privada continua oculta.",
                  )}
                </>
              )}
              {step === 2 && (
                <>
                  <p>Confira quais informações a participante Ana recebeu.</p>
                  <button
                    className={done ? "btn-ghost-glass" : "btn-accent"}
                    onClick={() =>
                      setResult("Ana vê Luz e o bilhete da estação.")
                    }
                  >
                    <Eye size={18} />
                    Ver como Ana
                  </button>
                </>
              )}
              {step === 3 && (
                <>
                  <p>
                    Confira o conteúdo da segunda janela antes de exibi-lo na
                    mesa.
                  </p>
                  <button
                    className={done ? "btn-ghost-glass" : "btn-accent"}
                    onClick={() =>
                      setResult("Apenas a cena pública aparece na projeção.")
                    }
                  >
                    <MonitorPlay size={18} />
                    Simular TV
                  </button>
                  {done && (
                    <div className={styles.screen}>
                      A última passagem
                      <br />
                      Luz · Chefe da estação
                    </div>
                  )}
                </>
              )}
              {step === 4 && (
                <>
                  <p>
                    No histórico, recupere somente o título anterior. O texto da
                    pista deve permanecer intacto.
                  </p>
                  <p>
                    Título atual · {done ? "Bilhete da estação" : "Sem título"}
                  </p>
                  <p>Texto · Procure a chave sob o banco.</p>
                  {!done &&
                    action(
                      "Restaurar título",
                      "Título recuperado. Texto preservado.",
                    )}
                </>
              )}
            </>
          )}
          <p className={styles.result} aria-live="polite">{result}</p>
          <button
            className={done ? "btn-accent" : "btn-ghost-glass"}
            onClick={() => next(done)}
          >
            {done ? "Continuar" : "Pular etapa"}
            <ArrowRight size={16} />
          </button>
        </>
      )}
    </article>
  );
}
