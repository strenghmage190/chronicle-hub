import { useRef, useState } from "react";
import { createCharacter } from "@/lib/firebase/characters";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { ordemEditions } from "@/lib/systems/ordemEdition";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useToast } from "@/components/ui/ToastProvider";
import { legacyOrigins, ranks, trailOptions } from "../../devkit/ordemIdentity";
import { catalog } from "../../devkit/ordemInventory";
import { skillCatalog } from "../../devkit/ordemSkillCatalog";
import { normalizeSkill } from "../../devkit/ordemRoll";
import { Ritual } from "../../devkit/OrdemRollModal";
import { creationDraftKey, draftField, draftStep, useRitualDraft } from "./useRitualDraft";
import { WizardShell } from "./WizardShell";
import type { OrdemWizardStepsProps } from "./OrdemWizardSteps";
import { dieSizes, newAgent, prepareAgent, type AgentDraft, type Variant } from "./ordemCreation";
import "../../wiki/studio/ordem-npc.css";
import "./ordem-creation.css";

const steps = [
  { id: "identity", label: "Identidade" }, { id: "attributes", label: "Atributos" },
  { id: "skills", label: "Perícias" }, { id: "resources", label: "Recursos e habilidades" },
];
const profiles = ["Executor", "Analista", "Vigilante"];
const exposures = [...Array.from({ length: 19 }, (_, i) => (i + 1) * 5), 99];

export function VariantWizard({ campaign, edition, userId, defaultPlayerName, initialMode = "guided",
  open, onClose, onCreated, isStoryteller }: OrdemWizardStepsProps & { edition: Variant }) {
  const beta = edition === "vigilia";
  const [agent, setAgent] = useState(() => newAgent(edition));
  const [mode, setMode] = useState(initialMode);
  const [step, setStep] = useState(0);
  const [query, search] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const { pushToast } = useToast();
  const patch = (changes: Partial<AgentDraft>) => setAgent(prev => ({ ...prev, ...changes }));
  const draft = useRitualDraft(creationDraftKey("ordem_paranormal", campaign.id, userId) + ":" + edition, {
    agent: draftField(agent, saved => setAgent({ ...newAgent(edition), ...saved })),
    mode: draftField(mode, saved => setMode(saved === "quick" ? "quick" : "guided")),
    step: draftStep(step, setStep, steps.length),
  });
  const { attrs, list } = skillCatalog(edition);
  const { data, limits, errors, points, training } = prepareAgent(edition, agent);
  const issues = Object.values(errors).flat();
  const visible = (index: number) => mode === "quick" || step === index;
  const resourceText = Object.entries(limits).map(([id, n]) => id.toUpperCase() + " " + (n || "—")).join(" · ");
  function choose(label: string, field: "origin" | "role" | "trail", options: string[]) {
    return <label>{label}<select value={agent[field]} onChange={e => patch({ [field]: e.target.value })}>
      <option value="">Escolha…</option>
      {options.map(name => <option key={name}>{name}</option>)}
    </select></label>;
  }
  function score(key: string, label: string, attribute = false) {
    const choices = beta ? dieSizes : !attribute ? [0, 5, 10, 15] : agent.nex === 5 ? [0, 1, 2, 3, 4] : [0, 1, 2, 3, 4, 5];
    return <label key={key}>{label}<select value={agent.values[key] ?? choices[0]}
      onChange={e => patch({ values: { ...agent.values, [key]: Number(e.target.value) } })}>
      {choices.map(n => <option key={n} value={n}>{beta ? "d" : attribute ? "" : "+"}{n}</option>)}
    </select></label>;
  }
  async function submit() {
    if (lock.current || issues.length) return;
    lock.current = true;
    setBusy(true);
    try {
      const id = await createCharacter({
        campaignId: campaign.id, userId, system: "ordem_paranormal", isPrivate: agent.private,
        name: agent.name.trim(), playerName: agent.player.trim() || defaultPlayerName,
        clan: beta ? agent.role : agent.trail, concept: agent.origin.trim(),
        initialCharacter: { avatarUrl: agent.photo || null }, initialSystemData: data,
      });
      draft.clear();
      onCreated(id);
    } catch (error) {
      pushToast({ title: formatFirebaseError(error), variant: "error" });
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  return <div data-ordem-edition={edition}>
    <div className="ordem-studio agent-studio">
      <WizardShell system="ordem_paranormal" title={ordemEditions[edition]} subtitle={campaign.name}
        backdropUrl="/images/ordem/scenes/ordo-desk.webp" open={open} onClose={onClose}
        privacy={visible(0) ? { checked: agent.private, onChange: value => patch({ private: value }) } : undefined}
        mode={mode} onModeChange={setMode} stepIndex={step} steps={steps} onStepChange={setStep}
        isStoryteller={isStoryteller} draft={draft} submitting={busy} onSubmit={submit}
        submitLabel="Arquivar" previewTitle="Credencial" canSubmit={!issues.length} stepErrors={errors} ruleErrors={issues}
        livePreview={<div className="agent-proof">
          <Ritual edition={edition} showEmblem />
          <strong>{agent.name || "Novo agente"}</strong>
          <p>{[agent.origin, agent.role || agent.trail].filter(Boolean).join(" · ")}</p>
          <p>{beta ? "Nível " + agent.level : "NEX " + agent.nex + "%"}</p>
          <b>{resourceText}</b>
        </div>}>
        <fieldset className="agent-form" disabled={busy}>
          {visible(0) && <section>
            <label>Nome do agente<input maxLength={60} value={agent.name} onChange={e => patch({ name: e.target.value })} /></label>
            <label>Jogador<input maxLength={80} placeholder={defaultPlayerName} value={agent.player} onChange={e => patch({ player: e.target.value })} /></label>
            {beta ? <>
              {choose("Perfil", "role", profiles)}
              <label>Vocação<input maxLength={48} value={agent.origin} onChange={e => patch({ origin: e.target.value })} /></label>
              <label>Nível<select value={agent.level} onChange={e => patch({ level: Number(e.target.value) })}>
                {Array.from({ length: 10 }, (_, i) => <option key={i}>{i + 1}</option>)}
              </select></label>
              <label>Patamar<select value={agent.rank} onChange={e => patch({ rank: Number(e.target.value) })}>
                {ranks.map((rank, i) => <option key={rank} value={i}>{rank}</option>)}
              </select></label>
            </> : <>
              {choose("Origem", "origin", legacyOrigins)}
              {choose("Trilha", "trail", trailOptions(edition, ""))}
              <label>NEX<select value={agent.nex} onChange={e => patch({ nex: Number(e.target.value) })}>
                {exposures.map(n => <option key={n} value={n}>{n}%</option>)}
              </select></label>
              <p>Confira os pré-requisitos da trilha com o mestre.</p>
            </>}
            <div className="agent-wide"><ImageUpload label="Retrato" value={agent.photo} onChange={url => patch({ photo: url ?? "" })}/></div>
          </section>}
          {visible(1) && <section className="agent-scores">
            {mode === "quick" && <h3>Atributos</h3>}
            <p>{beta ? "Copie os dados de atributo do personagem do playtest." : agent.nex === 5
              ? `Saldo de pontos: ${points}. Até um atributo pode ficar em zero.` : "Registre os valores atuais, incluindo os avanços."}</p>
            {attrs.map(a => score(a.key, a.label, true))}
          </section>}
          {visible(2) && <section className="agent-scores">
            {mode === "quick" && <h3>Perícias</h3>}
            <p>{beta ? "Perícias sem treino usam d4." : agent.nex === 5
              ? `Saldo de graus: ${training}. Cada +5 consome um grau.` : "Inclua os treinamentos concedidos pela trilha."}</p>
            <label className="agent-wide">Buscar perícia<input type="search" value={query} onChange={e => search(e.target.value)} /></label>
            {list.filter(s => normalizeSkill(s.name).includes(normalizeSkill(query))).map(s => score(s.name, s.name))}
          </section>}
          {visible(3) && <section>
            {mode === "quick" && <h3>Recursos e habilidades</h3>}
            {beta ? <>
              <p>Use os máximos da ficha do playtest. O agente começa com as barras cheias.</p>
              {(["pv", "pd"] as const).map(id => <label key={id}>{id.toUpperCase()} máximos
                <input type="number" min={1} max={999} value={agent[id] || ""} onChange={e => patch({ [id]: Number(e.target.value) })} />
              </label>)}
            </> : <p>Valores calculados para NEX {agent.nex}% · {resourceText}</p>}
            <label className="agent-wide">Habilidades iniciais, uma por linha
              <textarea rows={3} maxLength={1200} value={agent.powers} onChange={e => patch({ powers: e.target.value })} />
            </label>
            <h3>Equipamento inicial</h3>
            <p>As armas selecionadas entram equipadas no arsenal.</p>
            {catalog[edition].map(({ name }) => <label key={name} className="agent-gear">
              <input type="checkbox" checked={agent.gear.includes(name)} onChange={e => patch({
                gear: e.target.checked ? [...agent.gear, name] : agent.gear.filter(item => item !== name),
              })} />{name}
            </label>)}
          </section>}
          {mode === "quick" && issues.length > 0 && <p role="status">{issues.join(" ")}</p>}
        </fieldset>
      </WizardShell>
    </div>
  </div>;
}
