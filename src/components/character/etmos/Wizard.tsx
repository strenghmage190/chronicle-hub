"use client";
import { useEffect, useRef, useState } from "react";
import { creationDraftKey, draftField, draftStep, useRitualDraft } from "../wizard/useRitualDraft";
import { WizardShell, type WizardMode } from "../wizard/WizardShell";
import { manuscripts, suggestions } from "@/lib/systems/etmosManuscripts";
import { SectionNav } from "./SectionNav";
import { quickSections } from "./sections";
import { Concept, type ConceptPage } from "./Concept";
import { conceptFields, guidedEtmos, initialEtmos, normalizeEtmos, creationErrors } from "@/lib/systems/etmos";
import { sampleEtmos, trainingErrors } from "@/lib/systems/etmosLexicon";
import { createCharacter } from "@/lib/firebase/characters";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { ImageUpload } from "@/components/ui/ImageUpload";
import type { Campaign } from "@/lib/v5/types";
import { Poster, Proof } from "./Mural";
import "./mural.css";
import { FireSerpent } from "./Cordel";
import { Notebook } from "./Calouro";
import { Editor } from "./Editor";
import { Alley, Crossroads, Departure, Placard, WallMode } from "./BrasilVerso";

const opening = ["O Becão", "Encruzilhada", "Cartaz do Orador", "Conceito"];
const steps = [...opening, "Raízes e Totem", "Formação", "Grimório", "Revisão"].map((label, i) => ({
  id: String(i),
  label,
  caption: ["Cena 0", "Cena 1A", "Cena 1B", "Cena 1C", "Cena 2", "Ato II", "Ato III", "Cena final"][i],
}));
export default function Wizard(p: {
  campaign: Campaign;
  userId: string;
  defaultPlayerName: string;
  initialMode?: WizardMode;
  etmosManuscript?: number;
  onCreated: (id: string) => void;
  open: boolean;
  onClose: () => void;
  isStoryteller: boolean;
  presentation?: "page" | "dialog";
}) {
  const proezas = !!p.campaign.etmosProezas;
  const [mode, setMode] = useState(p.initialMode ?? "guided"),
    [step, setStep] = useState(0),
    [house, setHouse] = useState(false);
  const [data, set] = useState(() => ({ ...guidedEtmos(), ...suggestions(p.etmosManuscript) })),
    [name, setName] = useState(""),
    [concept, setConcept] = useState(""),
    [player, setPlayer] = useState(p.defaultPlayerName);
  const [profile, setProfile] = useState(conceptFields);
  const [avatar, setAvatar] = useState<string | null>(null),
    [busy, setBusy] = useState(false),
    [upload, setUpload] = useState(false),
    [error, setError] = useState("");
  const [departure, setDeparture] = useState<React.ComponentProps<typeof Departure> | null>(null);
  const [novice, setNovice] = useState(true);
  const [light, setLight] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const errorMessage = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (error) errorMessage.current?.scrollIntoView({ block: "nearest" });
  }, [error]);
  const editorStep = step - opening.length;
  function goToScene(index: number) {
    setStep(index);
    requestAnimationFrame(() => stage.current?.focus({ preventScroll: true }));
  }
  const [conceptPageKey, setConceptPageKey] = useState<ConceptPage>("appearance");
  const [quickSection, setQuickSection] = useState<typeof quickSections[number]>("speaker");
  const manuscript = p.etmosManuscript === undefined ? undefined : manuscripts[p.etmosManuscript];
  const key = creationDraftKey("etmos", p.campaign.id, p.userId);
  const draft = useRitualDraft(p.presentation === "page"
    ? manuscript ? key + ":" + p.etmosManuscript : key
    : null, {
    name: draftField(name, setName),
    player: draftField(player, setPlayer),
    concept: draftField(concept, setConcept),
    profile: draftField(profile, value => setProfile({ ...conceptFields(), ...value })),
    avatar: draftField<string | null>(avatar, setAvatar),
    data: draftField(data, value => set(normalizeEtmos(value))),
    step: draftStep(step, setStep, steps.length),
    mode: draftField(mode, value => setMode(value === "quick" ? "quick" : "guided")),
    house: draftField(house, value => setHouse(p.isStoryteller && value)),
    quickSection: draftField(quickSection, value => {
      if (quickSections.includes(value)) setQuickSection(value);
    }),
  });
  const quick = mode === "quick";
  const d = quick
    ? {
        ...initialEtmos(),
        ...sampleEtmos,
        extras: ["", "Linguista"],
        rudiments: proezas ? ["Expressão", "Instinto"] : [],
      }
    : data;
  const issues = creationErrors(d, proezas);
  issues.push(...trainingErrors(d));
  if (!name.trim()) issues.unshift("Escolha um nome.");
  const allowed = !!name.trim() && (!issues.length || (p.isStoryteller && house)) && !upload && !busy;
  async function submit() {
    if (!allowed) return;
    setBusy(true);
    setError("");
    try {
      const id = await createCharacter({
        campaignId: p.campaign.id,
        userId: p.userId,
        name: name.trim(),
        playerName: player.trim() || p.defaultPlayerName,
        system: "etmos",
        clan: d.world,
        concept: concept.trim() || "Orador",
        initialCharacter: { avatarUrl: avatar },
        initialSystemData: { ...d, ...profile },
      });
      draft.clear();
      if (!stage.current) return;
      const finish = () => {
        if (p.presentation !== "page") p.onClose();
        p.onCreated(id);
      };
      if (
        quick ||
        light ||
        stage.current.closest('[data-fx="off"]') ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        finish();
      } else {
        setDeparture({ name: name.trim(), avatar, world: d.world, finish });
      }
    } catch (e) {
      setError(formatFirebaseError(e));
      setBusy(false);
    }
  }
  if (departure) return <Departure {...departure} />;
  const identity = (
    <>
      <label>
        Nome
        <input
          className="input-dark"
          onKeyDown={(e) => {
            if (!quick && e.key === "Enter" && !e.nativeEvent.isComposing) {
              e.preventDefault();
              goToScene(1);
            }
          }}
          maxLength={60}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <label>
        Jogador
        <input
          className="input-dark"
          maxLength={60}
          value={player}
          onChange={(e) => setPlayer(e.target.value)}
        />
      </label>
    </>
  );
  const conceptPage = (
    <Concept page={conceptPageKey} select={setConceptPageKey} data={profile} basic={concept} setBasic={setConcept} level={d.level} world={d.world}
      effort={d.effort} change={patch => setProfile({ ...profile, ...patch })} />
  );
  const portrait = (
    <ImageUpload label="Retrato" value={avatar} onChange={setAvatar} onUploadingChange={setUpload} />
  );
  const poster = { d, name, concept, avatar, proezas };
  return (
    <WizardShell
      draft={draft}
      presentation={p.presentation}
      open={p.open}
      onClose={p.onClose}
      system="etmos"
      title="Oradores de Brasilis"
      subtitle="Entre o Mundano e o Fantástico"
      mode={mode}
      onModeChange={setMode}
      steps={steps}
      nextLabel={!quick && step === 0 ? "Entrar na rua" : undefined}
      stepIndex={step}
      onStepChange={setStep}
      ruleErrors={issues}
      isStoryteller={p.isStoryteller}
      allowHouseRules={house}
      onToggleHouseRules={setHouse}
      canSubmit={allowed}
      submitting={busy}
      submitLabel="Criar orador"
      onSubmit={submit}
      backdropUrl="/images/themes/etmos.svg"
      livePreview={
        quick || editorStep === 3 ? <Proof d={d} player={player} ready={allowed} /> : <Poster {...poster} />
      }
    >
      <div
        ref={stage}
        tabIndex={-1}
        className={quick ? undefined : "bv-stage"}
        data-live={!light}
        data-world={d.world}
        data-fx={!quick && light ? "off" : undefined}
      >
        {!quick && <div className="bv-study">
          <Notebook key={step} data={d} step={step} proezas={proezas} novice={novice} toggle={()=>setNovice(!novice)}/>
          <WallMode light={light} toggle={() => setLight(!light)} />
        </div>}
        {!quick && step === 0 ? (
          <Alley name={name}>
            <div className="bv-id">{identity}</div>
          </Alley>
        ) : !quick && step === 1 ? (
          <Crossroads
            choose={(world) => {
              if (world !== data.world) set({ ...data, world, origins: [], extras: [] });
              goToScene(2);
            }}
          />
        ) : !quick && step === 2 ? (
          <Placard back={() => goToScene(1)}>
            <img className="bv-photo" src={avatar || "/images/etmos/tucano.svg"} alt="" />
            <h3 className="font-display">{name.trim() || "Novo orador"}</h3>
            <p className="bv-stamp">{d.world}</p>
            {portrait}
          </Placard>
        ) : !quick && step === 3 ? (
          <div className="et-studio print-studio" inert={busy}>{conceptPage}</div>
        ) : (
          <div className="et-studio print-studio" inert={busy} key={quick ? "quick" : step}>
            {!quick && editorStep === 0 ? (
              <div className="bv-roots">
                <p>
                  O que a rua deixou em você?<small>Escolha dois traços de origem.</small>
                </p>
                <FireSerpent />
              </div>
            ) : (
              !quick &&
              editorStep === 1 && (
                <p className="print-guide">
                  Distribua seis pontos, até quatro por atributo. Cole duas habilidades de cada tipo. Use + para repetir e × para
                  retirar.
                </p>
              )
            )}
            {!quick && editorStep === 3 && (
              <section className="bv-proof" aria-label="Cartaz do orador">
                <Poster {...poster} full />
                <details>
                  <summary>Editar escolhas</summary>
                  <nav aria-label="Voltar para editar">
                    {steps.slice(0, -1).map(({ id, label }, i) => (
                      <button key={id} type="button" disabled={busy} onClick={() => goToScene(i)}>
                        {i === 0 ? "Nome e jogador" : label}
                      </button>
                    ))}
                  </nav>
                </details>
              </section>
            )}
            {quick && (
              <>
                <SectionNav label="Criação rápida" sections={quickSections} current={quickSection}
                  select={setQuickSection} />
                <div hidden={quickSection !== "speaker"}>
                  <div className="print-id">
                    {identity}
                    {portrait}
                  </div>
                </div>
                {quickSection === "concept" && conceptPage}
              </>
            )}
            {!quick && editorStep === 2 && manuscript && (
              <p>Manuscrito de {manuscript[0]} · Você pode trocar as partículas sugeridas.</p>
            )}
            {quick ? quickSection === "review" && (
              <>
                <p>Modelo pronto · Orador de elementos. Volte ao guiado para personalizar.</p>
                <Poster {...poster} full />
              </>
            ) : (
              <Editor
                house={house && p.isStoryteller}
                lineages={p.campaign.etmosLineages}
                data={data}
                set={set}
                step={editorStep}
                novice={novice}
                proezas={proezas}
              />
            )}
            {!quick && editorStep === 3 && issues.length > 0 && (
              <details className="bv-check">
                <summary>
                  {house && p.isStoryteller ? "Regras da Casa" : "Revisar antes de criar"} · {issues.length}
                </summary>
                <ul>
                  {issues.map((issue, i) => (
                    <li key={i}>{issue}</li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        )}
        {error && (
          <p role="alert" ref={errorMessage}>
            {error}
          </p>
        )}
      </div>
    </WizardShell>
  );
}
