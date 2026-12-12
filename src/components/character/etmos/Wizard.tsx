"use client";
import { useState } from "react";
import { WizardShell, type WizardMode } from "../wizard/WizardShell";
import { initialEtmos, creationErrors, limits, attributes } from "@/lib/systems/etmos";
import { sampleEtmos, trainingErrors, skills } from "@/lib/systems/etmosLexicon";
import { createCharacter } from "@/lib/firebase/characters";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { ImageUpload } from "@/components/ui/ImageUpload";
import type { Campaign } from "@/lib/v5/types";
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
  const review = (
    <div className="et-studio">
      <small>BRASILIS · 01 / ORADOR</small>
      <h3>{name || "Novo orador"}</h3>
      <p>
        {d.world} · {d.origins.join(" · ")}
      </p>
      <p>{attributes.map((k) => k + " " + d[k]).join(" · ")}</p>
      <p>
        Ferimentos 0/{limits(d, proezas).wounds} · Estresse 0/{limits(d, proezas).stress}
      </p>
      <p>
        {[
          ...skills(d),
          ...d.rudiments,
          ...d.oral,
          d.specialty,
          d.extras[d.origins.indexOf("Afinidade natural")],
        ]
          .filter(Boolean)
          .join(" · ")}
      </p>
      <p>{[...d.actions, ...d.objects, ...d.traits].join(" · ")}</p>
    </div>
  );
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
      livePreview={review}
    >
      <div className="et-studio">
        {(quick || step === 0) && (
          <>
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
            <ImageUpload
              label="Retrato"
              value={avatar}
              onChange={setAvatar}
              onUploadingChange={setUpload}
            />
          </>
        )}
        {quick ? (
          <>
            <p>Modelo pronto · Orador de elementos. Volte ao guiado para personalizar.</p>
            {review}
          </>
        ) : (
          <Editor
            lineages={p.campaign.etmosLineages}
            data={data}
            set={set}
            step={step}
            proezas={proezas}
          />
        )}
        {!quick && step === 3 && review}
        {error && <p role="alert">{error}</p>}
      </div>
    </WizardShell>
  );
}
