"use client";

import { Check, Search, Sparkles, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useToast } from "@/components/ui/ToastProvider";
import { sanitizeImageUrl } from "@/lib/bridge/ecdise";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { createCharacter } from "@/lib/firebase/characters";
import { legacyOrigins, trailOptions } from "../../../devkit/ordemIdentity";
import { catalog } from "../../../devkit/ordemInventory";
import { Ritual } from "../../../devkit/OrdemRollModal";
import { normalizeSkill } from "../../../devkit/ordemRoll";
import { skillCatalog } from "../../../devkit/ordemSkillCatalog";
import {
  resolveOrdemWizardPresentation,
  type OrdemWizardStepsProps,
} from "../OrdemWizardSteps";
import {
  hydrateAgentDraft,
  newAgent,
  prepareAgent,
  quickAgent,
  type AgentDraft,
} from "../ordemCreation";
import {
  creationDraftKey,
  draftField,
  draftStep,
  useRitualDraft,
} from "../useRitualDraft";
import { WizardShell, type WizardMode, type WizardStepDef } from "../WizardShell";
import "./legado-wizard.css";

const LEGADO_STEPS: readonly WizardStepDef[] = [
  { id: "identity", label: "Identidade & Origem", caption: "Ato I · Registro" },
  { id: "trail", label: "Trilha Renascida & NEX", caption: "Ato II · Exposição" },
  { id: "stats", label: "Atributos & Perícias", caption: "Ato III · Parâmetros" },
  { id: "arsenal", label: "Habilidades & Arsenal", caption: "Ato IV · Credencial" },
];

const NEX_OPTIONS = [0, ...Array.from({ length: 19 }, (_, i) => (i + 1) * 5), 99];
const TRAINING_LEVELS = [0, 5, 10, 15] as const;

function isEmptyAgentDraft(draft: AgentDraft): boolean {
  return (
    !draft.name.trim() &&
    !draft.origin.trim() &&
    !draft.trail.trim() &&
    draft.powers.trim() === "" &&
    draft.gear.length === 0
  );
}

export function LegadoWizard(props: OrdemWizardStepsProps) {
  const {
    campaign,
    userId,
    defaultPlayerName,
    initialMode = "guided",
    open,
    onClose,
    onCreated,
    isStoryteller,
  } = props;
  const presentation = resolveOrdemWizardPresentation(props.presentation);

  const [agent, setAgent] = useState<AgentDraft>(() => newAgent("legado"));
  const [mode, setMode] = useState<WizardMode>(initialMode);
  const [step, setStep] = useState(0);
  const [originQuery, setOriginQuery] = useState("");
  const [trailQuery, setTrailQuery] = useState("");
  const [skillQuery, setSkillQuery] = useState("");
  const [skillFilter, setSkillFilter] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const autoPrefilled = useRef(false);
  const { pushToast } = useToast();

  const patch = (changes: Partial<AgentDraft>) =>
    setAgent((prev) => ({ ...prev, ...changes }));

  const draft = useRitualDraft(
    creationDraftKey("ordem_paranormal", campaign.id, userId) + ":legado",
    {
      agent: draftField(agent, (saved) =>
        setAgent(hydrateAgentDraft("legado", saved))
      ),
      mode: draftField(mode, (saved) =>
        setMode(saved === "quick" ? "quick" : "guided")
      ),
      step: draftStep(step, setStep, LEGADO_STEPS.length),
    }
  );

  useEffect(() => {
    if (autoPrefilled.current) return;
    autoPrefilled.current = true;
    if (initialMode === "quick") {
      setAgent((prev) => (isEmptyAgentDraft(prev) ? quickAgent("legado") : prev));
    }
  }, [initialMode]);

  const trails = useMemo(() => trailOptions("legado", ""), []);
  const { attrs, list } = useMemo(() => skillCatalog("legado"), []);
  const { data, limits, errors, points, training } = useMemo(
    () => prepareAgent("legado", agent),
    [agent]
  );
  const issues = useMemo(() => Object.values(errors).flat(), [errors]);
  const visible = (index: number) => mode === "quick" || step === index;

  // Mapeia os erros por etapa conforme o fluxo de 4 atos sem bloquear o Ato I pela trilha do Ato II.
  const stepErrors = useMemo<Record<string, string[]>>(
    () => ({
      identity: [
        ...(agent.name.trim() ? [] : ["Informe o nome do agente."]),
        ...(agent.origin.trim() ? [] : ["Escolha uma origem."]),
      ],
      trail: agent.trail.trim() ? [] : ["Escolha uma trilha renascida."],
      stats: [...errors.attributes, ...errors.skills],
      arsenal: [...errors.resources],
    }),
    [agent.name, agent.origin, agent.trail, errors.attributes, errors.skills, errors.resources]
  );

  const normalizedOriginQuery = normalizeSkill(originQuery);
  const filteredOrigins = useMemo(
    () =>
      legacyOrigins.filter((origin) =>
        normalizeSkill(origin).includes(normalizedOriginQuery)
      ),
    [normalizedOriginQuery]
  );

  const normalizedTrailQuery = normalizeSkill(trailQuery);
  const filteredTrails = useMemo(
    () =>
      trails.filter((trail) =>
        normalizeSkill(trail).includes(normalizedTrailQuery)
      ),
    [trails, normalizedTrailQuery]
  );

  const normalizedSkillQuery = normalizeSkill(skillQuery);
  const filteredSkills = useMemo(
    () =>
      list.filter(
        (skill) =>
          (!skillFilter || skill.attr === skillFilter) &&
          normalizeSkill(skill.name).includes(normalizedSkillQuery)
      ),
    [list, skillFilter, normalizedSkillQuery]
  );

  const attrShortByKey = useMemo(
    () => Object.fromEntries(attrs.map((a) => [a.key, a.short])),
    [attrs]
  );

  const isInitialNex = agent.nex === 0 || agent.nex === 5;

  const attrChoices = useMemo(
    () => (isInitialNex ? [0, 1, 2, 3, 4] : [0, 1, 2, 3, 4, 5]),
    [isInitialNex]
  );

  const safePhoto = useMemo(
    () => sanitizeImageUrl(agent.photo || null),
    [agent.photo]
  );

  const sanLimit = "san" in limits ? limits.san : 0;
  const peLimit = "pe" in limits ? limits.pe : 0;

  const handleQuickFill = () => {
    const preset = quickAgent("legado");
    setAgent((prev) => ({
      ...preset,
      player: prev.player,
      private: prev.private,
    }));
    pushToast({ title: "Ficha rápida do Legado preenchida", variant: "success" });
  };

  async function submit() {
    if (lock.current || issues.length) return;
    lock.current = true;
    setBusy(true);
    try {
      const id = await createCharacter({
        campaignId: campaign.id,
        userId,
        system: "ordem_paranormal",
        isPrivate: agent.private,
        name: agent.name.trim(),
        playerName: agent.player.trim() || defaultPlayerName,
        clan: agent.trail,
        concept: agent.origin.trim(),
        initialCharacter: { avatarUrl: agent.photo || null },
        initialSystemData: data,
      });
      pushToast({ title: "Credencial do Legado arquivada", variant: "success" });
      draft.clear();
      onCreated(id);
    } catch (error) {
      pushToast({ title: formatFirebaseError(error), variant: "error" });
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  const credentialPreview = (
    <div className="lg-credential">
      <div className="lg-tape" aria-hidden="true" />
      <div className="lg-credential-top">
        <span className="lg-credential-tag">Renascimento Legado</span>
        <span className="lg-seal font-mono-num" data-tone="signal">
          NEX {agent.nex}%
        </span>
      </div>
      <div className="lg-credential-seal">
        <Ritual edition="legado" showEmblem />
      </div>
      {safePhoto ? (
        <img
          src={safePhoto}
          alt={agent.name.trim() || "Retrato do agente"}
          className="lg-credential-photo"
        />
      ) : null}
      <p className="lg-credential-name">
        {agent.name.trim() || "Agente Não Identificado"}
      </p>
      <div className="lg-credential-seals">
        <span className="lg-seal" data-tone={agent.origin ? undefined : "warn"}>
          {agent.origin || "Origem pendente"}
        </span>
        <span className="lg-seal" data-tone={agent.trail ? "signal" : "warn"}>
          {agent.trail || "Trilha pendente"}
        </span>
      </div>
      <div className="lg-stat-strip">
        <div className="lg-stat-box">
          <span>PV</span>
          <strong className="font-mono-num">{limits.pv}</strong>
        </div>
        <div className="lg-stat-box">
          <span>SAN</span>
          <strong className="font-mono-num">{sanLimit}</strong>
        </div>
        <div className="lg-stat-box">
          <span>PE</span>
          <strong className="font-mono-num">{peLimit}</strong>
        </div>
      </div>
      <div className="lg-credential-attrs">
        {attrs.map((attr) => (
          <div key={attr.key} className="lg-credential-attr">
            <span>{attr.short}</span>
            <b className="font-mono-num">{agent.values[attr.key] ?? 1}</b>
          </div>
        ))}
      </div>
      {agent.gear.length > 0 ? (
        <p className="lg-credential-meta">
          Arsenal: <span className="font-mono-num">{agent.gear.length}</span>{" "}
          {agent.gear.length === 1 ? "item" : "itens"}
        </p>
      ) : null}
    </div>
  );

  return (
    <div className="legado-wizard-root" data-ordem-edition="legado">
      <WizardShell
        system="ordem_paranormal"
        title="Renascimento Legado"
        subtitle={campaign.name}
        backdropUrl="/images/ordem/scenes/ordo-desk.webp"
        open={open}
        onClose={onClose}
        presentation={presentation}
        privacy={
          visible(0)
            ? {
                checked: agent.private,
                onChange: (value) => patch({ private: value }),
              }
            : undefined
        }
        mode={mode}
        onModeChange={setMode}
        stepIndex={step}
        steps={LEGADO_STEPS}
        onStepChange={setStep}
        isStoryteller={isStoryteller}
        draft={draft}
        submitting={busy}
        onSubmit={submit}
        submitLabel="Arquivar Credencial"
        previewTitle="Credencial do Legado"
        canSubmit={!issues.length}
        stepErrors={stepErrors}
        ruleErrors={issues}
        livePreview={credentialPreview}
      >
        <fieldset className="lg-form" disabled={busy}>
          {mode === "quick" && (
            <div className="lg-quick-banner">
              <p className="lg-note">
                Preencha uma ficha válida de Renascimento Legado ou ajuste os
                campos abaixo antes de arquivar.
              </p>
              <button
                type="button"
                className="lg-signal-btn"
                onClick={handleQuickFill}
              >
                <Sparkles size={16} aria-hidden="true" />
                Preencher ficha rápida
              </button>
            </div>
          )}

          {visible(0) && (
            <section className="lg-panel" aria-labelledby="lg-step-identity">
              <div className="lg-panel-head">
                <h3 id="lg-step-identity">Identificação do Agente</h3>
                <span className="lg-seal" data-tone={agent.origin ? "ok" : undefined}>
                  {agent.origin || "Sem origem"}
                </span>
              </div>

              <div className="lg-fields">
                <label className="lg-field">
                  <span>Nome do agente *</span>
                  <input
                    type="text"
                    maxLength={60}
                    placeholder="Ex.: Helena Prado"
                    value={agent.name}
                    onChange={(e) => patch({ name: e.target.value })}
                  />
                </label>

                <label className="lg-field">
                  <span>Jogador</span>
                  <input
                    type="text"
                    maxLength={80}
                    placeholder={defaultPlayerName}
                    value={agent.player}
                    onChange={(e) => patch({ player: e.target.value })}
                  />
                </label>
              </div>

              <ImageUpload
                label="Retrato do Agente"
                value={agent.photo || null}
                onChange={(url) => patch({ photo: url ?? "" })}
                showPreview
              />

              <div className="lg-panel-head">
                <h3>Origem *</h3>
                <small className="font-mono-num">
                  {filteredOrigins.length} / {legacyOrigins.length}
                </small>
              </div>

              <div className="lg-search-wrap">
                <Search size={16} aria-hidden="true" />
                <input
                  type="search"
                  aria-label="Buscar origem"
                  placeholder="Filtrar origem..."
                  value={originQuery}
                  onChange={(e) => setOriginQuery(e.target.value)}
                />
                {originQuery && (
                  <button
                    type="button"
                    aria-label="Limpar busca de origem"
                    onClick={() => setOriginQuery("")}
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                )}
              </div>

              <div className="lg-choice-grid" role="group" aria-label="Origem">
                {filteredOrigins.map((origin) => {
                  const active = agent.origin === origin;
                  return (
                    <button
                      key={origin}
                      type="button"
                      className="lg-choice-card"
                      aria-pressed={active}
                      onClick={() => patch({ origin })}
                    >
                      <span>{origin}</span>
                      {active ? (
                        <Check
                          size={15}
                          className="lg-choice-check"
                          aria-hidden="true"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>
              {filteredOrigins.length === 0 && (
                <p className="lg-note">
                  Nenhuma origem encontrada para &ldquo;{originQuery}&rdquo;.
                </p>
              )}
            </section>
          )}

          {visible(1) && (
            <section className="lg-panel" aria-labelledby="lg-step-trail">
              <div className="lg-panel-head">
                <h3 id="lg-step-trail">Trilha Renascida & NEX</h3>
                <span className="lg-seal font-mono-num" data-tone="signal">
                  NEX {agent.nex}%
                </span>
              </div>

              <div className="lg-nex-grid">
                <label className="lg-field">
                  <span>Nível de Exposição (NEX) *</span>
                  <select
                    className="font-mono-num"
                    value={agent.nex}
                    onChange={(e) => patch({ nex: Number(e.target.value) })}
                  >
                    {NEX_OPTIONS.map((value) => (
                      <option key={value} value={value}>
                        {value}%
                      </option>
                    ))}
                  </select>
                </label>

                <div className="lg-stat-strip" aria-label="Limites calculados">
                  <div className="lg-stat-box">
                    <span>PV</span>
                    <strong className="font-mono-num">{limits.pv}</strong>
                  </div>
                  <div className="lg-stat-box">
                    <span>SAN</span>
                    <strong className="font-mono-num">{sanLimit}</strong>
                  </div>
                  <div className="lg-stat-box">
                    <span>PE</span>
                    <strong className="font-mono-num">{peLimit}</strong>
                  </div>
                </div>
              </div>

              <div className="lg-tape" aria-hidden="true" />

              <div className="lg-panel-head">
                <h3>Trilha Renascida *</h3>
                <span className="lg-seal" data-tone={agent.trail ? "ok" : undefined}>
                  {agent.trail || "Selecione"}
                </span>
              </div>

              <p className="lg-note">
                Confira os pré-requisitos da trilha com o mestre.
              </p>

              <div className="lg-search-wrap">
                <Search size={16} aria-hidden="true" />
                <input
                  type="search"
                  aria-label="Buscar trilha"
                  placeholder="Filtrar trilha..."
                  value={trailQuery}
                  onChange={(e) => setTrailQuery(e.target.value)}
                />
                {trailQuery && (
                  <button
                    type="button"
                    aria-label="Limpar busca de trilha"
                    onClick={() => setTrailQuery("")}
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                )}
              </div>

              <div
                className="lg-choice-grid"
                role="group"
                aria-label="Trilha renascida"
              >
                {filteredTrails.map((trail) => {
                  const active = agent.trail === trail;
                  return (
                    <button
                      key={trail}
                      type="button"
                      className="lg-choice-card"
                      aria-pressed={active}
                      onClick={() => patch({ trail })}
                    >
                      <span>{trail}</span>
                      {active ? (
                        <Check
                          size={15}
                          className="lg-choice-check"
                          aria-hidden="true"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>
              {filteredTrails.length === 0 && (
                <p className="lg-note">
                  Nenhuma trilha encontrada para &ldquo;{trailQuery}&rdquo;.
                </p>
              )}
            </section>
          )}

          {visible(2) && (
            <>
              <section className="lg-panel" aria-labelledby="lg-step-attrs">
                <div className="lg-panel-head">
                  <h3 id="lg-step-attrs">Atributos</h3>
                  {isInitialNex ? (
                    <span
                      className="lg-seal font-mono-num"
                      data-tone={
                        errors.attributes.length
                          ? "warn"
                          : points === 0
                            ? "ok"
                            : "signal"
                      }
                    >
                      Saldo: {points} pt{Math.abs(points) === 1 ? "" : "s"}
                    </span>
                  ) : (
                    <span className="lg-seal font-mono-num" data-tone="signal">
                      NEX {agent.nex}%
                    </span>
                  )}
                </div>

                <p className="lg-note">
                  {isInitialNex
                    ? "Distribua 9 pontos entre os cinco atributos. No máximo um pode ficar em 0 e o limite inicial é 4."
                    : "Registre os valores atuais, incluindo os avanços concedidos pelo NEX."}
                </p>

                <div className="lg-attr-list">
                  {attrs.map((attr) => {
                    const current = agent.values[attr.key] ?? 1;
                    return (
                      <div key={attr.key} className="lg-attr-row">
                        <div className="lg-attr-meta">
                          <strong>{attr.label}</strong>
                          <small className="font-mono-num">
                            {attr.short} · {current}
                          </small>
                        </div>
                        <div
                          className="lg-attr-buttons"
                          role="group"
                          aria-label={attr.label}
                        >
                          {attrChoices.map((value) => (
                            <button
                              key={value}
                              type="button"
                              className="lg-score-btn font-mono-num"
                              aria-pressed={current === value}
                              onClick={() =>
                                patch({
                                  values: { ...agent.values, [attr.key]: value },
                                })
                              }
                            >
                              {value}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="lg-panel" aria-labelledby="lg-step-skills">
                <div className="lg-panel-head">
                  <h3 id="lg-step-skills">Perícias</h3>
                  {isInitialNex ? (
                    <span
                      className="lg-seal font-mono-num"
                      data-tone={
                        errors.skills.length
                          ? "warn"
                          : training === 0
                            ? "ok"
                            : "signal"
                      }
                    >
                      Graus: {training}
                    </span>
                  ) : (
                    <span className="lg-seal">Livre por trilha</span>
                  )}
                </div>

                <p className="lg-note">
                  {isInitialNex
                    ? "Cada +5 consome 1 grau de treinamento (2 + 2 × INT). Até +15 na mesma perícia."
                    : "Inclua os treinamentos concedidos pela trilha."}
                </p>

                <div className="lg-skill-toolbar">
                  <div className="lg-search-wrap">
                    <Search size={16} aria-hidden="true" />
                    <input
                      type="search"
                      aria-label="Buscar perícia"
                      placeholder="Buscar perícia..."
                      value={skillQuery}
                      onChange={(e) => setSkillQuery(e.target.value)}
                    />
                    {skillQuery && (
                      <button
                        type="button"
                        aria-label="Limpar busca de perícia"
                        onClick={() => setSkillQuery("")}
                      >
                        <X size={16} aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <div
                    className="lg-filter-pills"
                    role="group"
                    aria-label="Filtrar perícias por atributo"
                  >
                    <button
                      type="button"
                      aria-pressed={!skillFilter}
                      onClick={() => setSkillFilter("")}
                    >
                      Todas ({list.length})
                    </button>
                    {attrs.map((attr) => (
                      <button
                        key={attr.key}
                        type="button"
                        aria-pressed={skillFilter === attr.key}
                        onClick={() =>
                          setSkillFilter((prev) =>
                            prev === attr.key ? "" : attr.key
                          )
                        }
                      >
                        {attr.short}
                      </button>
                    ))}
                  </div>
                </div>

                <ul className="lg-skill-grid">
                  {filteredSkills.map((skill) => {
                    const value = agent.values[skill.name] ?? 0;
                    return (
                      <li
                        key={skill.name}
                        className="lg-skill-row"
                        data-trained={value > 0}
                      >
                        <div className="lg-skill-meta">
                          <strong>{skill.name}</strong>
                          <small>{attrShortByKey[skill.attr] ?? skill.attr}</small>
                        </div>
                        <select
                          aria-label={skill.name}
                          className="font-mono-num"
                          value={value}
                          onChange={(e) =>
                            patch({
                              values: {
                                ...agent.values,
                                [skill.name]: Number(e.target.value),
                              },
                            })
                          }
                        >
                          {TRAINING_LEVELS.map((level) => (
                            <option key={level} value={level}>
                              +{level}
                            </option>
                          ))}
                        </select>
                      </li>
                    );
                  })}
                </ul>
                {filteredSkills.length === 0 && (
                  <p className="lg-note">
                    Nenhuma perícia encontrada para &ldquo;{skillQuery}&rdquo;.
                  </p>
                )}
              </section>
            </>
          )}

          {visible(3) && (
            <section className="lg-panel" aria-labelledby="lg-step-arsenal">
              <div className="lg-panel-head">
                <h3 id="lg-step-arsenal">Habilidades, Arsenal & Credencial</h3>
                <span className="lg-seal font-mono-num">
                  {agent.gear.length}{" "}
                  {agent.gear.length === 1 ? "item" : "itens"}
                </span>
              </div>

              <div className="lg-arsenal-layout">
                <div className="lg-form">
                  <label className="lg-field">
                    <span>Habilidades iniciais (uma por linha)</span>
                    <textarea
                      rows={4}
                      maxLength={1200}
                      placeholder="Ex.: Instinto de sobrevivência&#10;Rastreio urbano"
                      value={agent.powers}
                      onChange={(e) => patch({ powers: e.target.value })}
                    />
                  </label>

                  <div className="lg-panel-head">
                    <h3>Equipamento Inicial</h3>
                    <small>Armas entram equipadas no arsenal</small>
                  </div>

                  <div className="lg-gear-grid">
                    {catalog.legado.map((item) => {
                      const checked = agent.gear.includes(item.name);
                      return (
                        <label key={item.name} className="lg-gear-card">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) =>
                              patch({
                                gear: e.target.checked
                                  ? [...agent.gear, item.name]
                                  : agent.gear.filter((g) => g !== item.name),
                              })
                            }
                          />
                          <span className="lg-gear-copy">
                            <span className="lg-gear-kind">{item.kind}</span>
                            <strong>{item.name}</strong>
                            <small>{item.description}</small>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div>{credentialPreview}</div>
              </div>
            </section>
          )}

          {mode === "quick" && issues.length > 0 && (
            <p className="lg-issues-box" role="status">
              {issues.join(" ")}
            </p>
          )}
        </fieldset>
      </WizardShell>
    </div>
  );
}
