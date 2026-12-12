"use client";
import { useRef, useState } from "react";
import { WizardShell, type WizardMode } from "../wizard/WizardShell";
import { initialEtmos, creationErrors } from "@/lib/systems/etmos";
import { sampleEtmos, trainingErrors } from "@/lib/systems/etmosLexicon";
import { createCharacter } from "@/lib/firebase/characters";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { ImageUpload } from "@/components/ui/ImageUpload";
import type { Campaign } from "@/lib/v5/types";
import { Poster, Proof } from "./Mural";
import "./mural.css";
import { FireSerpent } from "./Cordel";
import { Editor } from "./Editor";
import { Alley, Crossroads, Placard, WallMode } from "./BrasilVerso";

const opening = ["O Becão", "Encruzilhada", "Cartaz do Orador"];
const steps = [...opening, "Raízes e Totem", "Formação", "Grimório", "Revisão"].map((label, i) => ({
  id: String(i),
  label,
  caption: ["Cena 0", "Cena 1A", "Cena 1B", "Cena 2", "Ato II", "Ato III", "Ato IV"][i],
}));
export default function Wizard(p: {
  campaign: Campaign;
  userId: string;
  defaultPlayerName: string;
  initialMode?: WizardMode;
  onCreated: (id: string) => void;
  open: boolean;
  onClose: () => void;
  isStoryteller: boolean;
}) {
  const proezas = !!p.campaign.etmosProezas;
  const [mode, setMode] = useState(p.initialMode ?? "guided"),
    [step, setStep] = useState(0),
    [house, setHouse] = useState(false);
  const [data, set] = useState(initialEtmos),
    [name, setName] = useState(""),
    [concept, setConcept] = useState(""),
    [player, setPlayer] = useState(p.defaultPlayerName);
  const [avatar, setAvatar] = useState<string | null>(null),
    [busy, setBusy] = useState(false),
    [upload, setUpload] = useState(false),
    [error, setError] = useState("");
  const [light, setLight] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const editorStep = step - opening.length;
  function goToScene(index: number) {
    setStep(index);
    requestAnimationFrame(() => stage.current?.focus({ preventScroll: true }));
  }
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
        initialSystemData: { ...d },
      });
      p.onClose();
      p.onCreated(id);
    } catch (e) {
      setError(formatFirebaseError(e));
      setBusy(false);
    }
  }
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
  const portrait = (
    <>
      <label>
        Conceito
        <input
          className="input-dark"
          maxLength={100}
          placeholder="Aprendiz de lambe-lambe"
          value={concept}
          onChange={(e) => setConcept(e.target.value)}
        />
      </label>
      <details>
        <summary>Retrato {avatar ? "· trocar" : "· adicionar"}</summary>
        <ImageUpload label="Retrato" value={avatar} onChange={setAvatar} onUploadingChange={setUpload} />
      </details>
    </>
  );
  const poster = { d, name, concept, avatar, proezas };
  return (
    <WizardShell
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
        {!quick && <WallMode light={light} toggle={() => setLight(!light)} />}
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
        ) : (
          <div className="et-studio print-studio" key={quick ? "quick" : step}>
            {!quick && editorStep === 0 ? (
              <div className="bv-roots">
                <p>
                  O que a rua deixou em você?<small>Escolha dois traços de origem.</small>
                </p>
                <FireSerpent />
              </div>
            ) : (
              !quick && (
                <p className="print-guide">
                  {
                    [
                      "Distribua seis pontos. Cole duas habilidades de cada tipo. Use + para repetir e × para retirar.",
                      "Escolha as cartas do seu grimório. Toque de novo para retirar.",
                      "Confira o cartaz e registre o que leva para a rua.",
                    ][editorStep - 1]
                  }
                </p>
              )
            )}
            {quick && (
              <div className="print-id">
                {identity}
                {portrait}
              </div>
            )}
            {quick ? (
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
                proezas={proezas}
              />
            )}
            {!quick && editorStep === 3 && <Poster {...poster} full />}
          </div>
        )}
        {error && <p role="alert">{error}</p>}
      </div>
    </WizardShell>
  );
}
