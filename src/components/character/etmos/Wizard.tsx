"use client";
import { useState } from "react";
import { WizardShell, type WizardMode } from "../wizard/WizardShell";
import { initialEtmos, creationErrors } from "@/lib/systems/etmos";
import { sampleEtmos, trainingErrors } from "@/lib/systems/etmosLexicon";
import { createCharacter } from "@/lib/firebase/characters";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { ImageUpload } from "@/components/ui/ImageUpload";
import type { Campaign } from "@/lib/v5/types";
import { Poster, Proof } from "./Mural";
import "./mural.css";
import { Editor } from "./Editor";

const steps = ["Origem", "Formação", "Grimório", "Revisão"].map((label, i) => ({ id: String(i), label }));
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
        quick || step === 3 ? <Proof d={d} player={player} ready={allowed} /> : <Poster {...poster} />
      }
    >
      <div className="et-studio print-studio" key={quick ? "quick" : step}>
        {!quick && (
          <p className="print-guide">
            {
              [
                "Dê um nome ao orador e escolha dois traços de origem.",
                "Distribua seis pontos. Cole duas habilidades de cada tipo. Use + para repetir e × para retirar.",
                "Escolha as cartas do seu grimório. Toque de novo para retirar.",
                "Confira o cartaz e registre o que leva para a rua.",
              ][step]
            }
          </p>
        )}
        {(quick || step === 0) && (
          <div className="print-id">
            <label>
              Nome
              <input maxLength={60} value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label>
              Jogador
              <input maxLength={60} value={player} onChange={(e) => setPlayer(e.target.value)} />
            </label>
            <label>
              Conceito
              <input
                maxLength={100}
                placeholder="Aprendiz de lambe-lambe"
                value={concept}
                onChange={(e) => setConcept(e.target.value)}
              />
            </label>
            <details>
              <summary>Retrato {avatar ? "· trocar" : "· adicionar"}</summary>
              <ImageUpload
                label="Retrato"
                value={avatar}
                onChange={setAvatar}
                onUploadingChange={setUpload}
              />
            </details>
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
            step={step}
            proezas={proezas}
          />
        )}
        {!quick && step === 3 && <Poster {...poster} full />}
        {error && <p role="alert">{error}</p>}
      </div>
    </WizardShell>
  );
}
