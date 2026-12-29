"use client";

import { Eye, Search, Shield, Sparkles, Swords, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { ImageUpload } from "@/components/ui/ImageUpload";
import { useToast } from "@/components/ui/ToastProvider";
import { sanitizeImageUrl } from "@/lib/bridge/ecdise";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { createCharacter } from "@/lib/firebase/characters";
import { ranks } from "../../../devkit/ordemIdentity";
import { catalog } from "../../../devkit/ordemInventory";
import { Ritual } from "../../../devkit/OrdemRollModal";
import { normalizeSkill } from "../../../devkit/ordemRoll";
import { skillCatalog } from "../../../devkit/ordemSkillCatalog";
import type { OrdemWizardStepsProps } from "../OrdemWizardSteps";
import {
  VIGILIA_PROFILES,
  VIGILIA_VOCATIONS,
  dieSizes,
  hydrateAgentDraft,
  newAgent,
  prepareAgent,
  quickAgent,
  type AgentDraft,
  type VigiliaProfile,
} from "../ordemCreation";
import {
  creationDraftKey,
  draftField,
  draftStep,
  useRitualDraft,
} from "../useRitualDraft";
import { WizardShell, type WizardMode, type WizardStepDef } from "../WizardShell";
import "./vigilia-wizard.css";

const VIGILIA_STEPS: readonly WizardStepDef[] = [
  { id: "identity", label: "Perfil & Vocação", caption: "Ato I · Credencial" },
  { id: "attributes", label: "Atributos", caption: "Ato II · Espiral Tripla" },
  { id: "skills", label: "Perícias & Arsenal", caption: "Ato III · Ofício & Carga" },
  { id: "resources", label: "Recursos & Credencial", caption: "Ato IV · Registro Final" },
];

const PROFILE_META: Record<
  VigiliaProfile,
  { Icon: typeof Eye; summary: string }
> = {
  Analista: {
    Icon: Eye,
    summary: "Leitura tática, pistas e domínio analítico sob pressão.",
  },
  Executor: {
    Icon: Swords,
    summary: "Ação direta, impacto imediato e resposta letal em cena.",
  },
  Vigilante: {
    Icon: Shield,
    summary: "Contenção, prontidão e proteção da equipe na vigília.",
  },
};

const SPIRAL_VERTICES: Record<string, [number, number]> = {
  fis: [120, 24],
  men: [203, 168],
  emo: [37, 168],
};

type PaperStock = "abismo" | "manila";

function isEmptyAgentDraft(draft: AgentDraft): boolean {
  return (
    !draft.name.trim() &&
    !draft.role &&
    !draft.origin.trim() &&
    draft.pv === 0 &&
    draft.pd === 0
  );
}

function parseMaxStat(raw: string): number {
  if (!raw.trim()) return 0;
  const parsed = Math.trunc(Number(raw));
  return Number.isFinite(parsed) ? Math.max(0, Math.min(999, parsed)) : 0;
}

function VigiliaSpiralSvg({ selected }: { selected: string }) {
  const arms = ["fis", "men", "emo"];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 240"
      fill="none"
      stroke="currentColor"
    >
      <circle cx="120" cy="120" r="97" strokeWidth="1.8" opacity="0.65" />
      <circle
        cx="120"
        cy="120"
        r="104"
        strokeDasharray="1 5"
        strokeWidth="5"
        opacity="0.45"
      />
      <circle cx="120" cy="120" r="86" strokeWidth="1" opacity="0.45" />
      {arms.map((key, index) => {
        const active = !selected || selected === key;
        return (
          <g
            key={key}
            transform={`rotate(${120 * index} 120 120)`}
            opacity={active ? 1 : 0.35}
          >
            <path
              d="M120 24 C203 61 179 149 132 153"
              strokeWidth={selected === key ? 3.6 : 1.8}
            />
            <path
              d="M142 45 C193 87 158 139 147 142 M150 40 Q183 66 181 108"
              strokeWidth="1.2"
            />
            <path
              d="M120 76 A44 44 0 0 1 163 130"
              strokeDasharray="1 4"
              strokeWidth="2.8"
            />
            <path d="M191 79 l-2 -6 6 3 2 6Z" fill="currentColor" />
          </g>
        );
      })}
      <circle
        cx="120"
        cy="120"
        r="34"
        strokeWidth={selected ? 2.6 : 1.4}
        fill="var(--stock)"
      />
      <g transform="translate(120 120)" strokeWidth="1.8" strokeLinejoin="round">
        <circle r="27" strokeDasharray="1 4" opacity="0.7" />
        <path d="M-22 0Q0-22 22 0Q0 22-22 0ZM-14-11 0-21 14-11M-14 11 0 21 14 11" />
        <circle r="8" fill="currentColor" />
        <path d="M0-7 3.5 0 0 7-3.5 0Z" stroke="none" fill="var(--stock)" />
      </g>
    </svg>
  );
}

export function VigiliaWizard({
  campaign,
  userId,
  defaultPlayerName,
  initialMode = "guided",
  open,
  onClose,
  onCreated,
  isStoryteller,
  presentation = "dialog",
}: OrdemWizardStepsProps) {
  const [agent, setAgent] = useState<AgentDraft>(() => newAgent("vigilia"));
  const [mode, setMode] = useState<WizardMode>(initialMode);
  const [step, setStep] = useState(0);
  const [paper, setPaper] = useState<PaperStock>("abismo");
  const [selectedAttr, setSelectedAttr] = useState<string>("fis");
  const [skillFilter, setSkillFilter] = useState<string>("");
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const autoPrefilled = useRef(false);
  const { pushToast } = useToast();

  const patch = (changes: Partial<AgentDraft>) =>
    setAgent((prev) => ({ ...prev, ...changes }));

  const draft = useRitualDraft(
    creationDraftKey("ordem_paranormal", campaign.id, userId) + ":vigilia",
    {
      agent: draftField(agent, (saved) =>
        setAgent(hydrateAgentDraft("vigilia", saved))
      ),
      mode: draftField(mode, (saved) =>
        setMode(saved === "quick" ? "quick" : "guided")
      ),
      step: draftStep(step, setStep, VIGILIA_STEPS.length),
      paper: draftField(paper, (saved) =>
        setPaper(saved === "manila" ? "manila" : "abismo")
      ),
    }
  );

  useEffect(() => {
    if (autoPrefilled.current) return;
    autoPrefilled.current = true;
    if (initialMode === "quick") {
      setAgent((prev) => (isEmptyAgentDraft(prev) ? quickAgent("vigilia") : prev));
    }
  }, [initialMode]);

  const { attrs, list } = useMemo(() => skillCatalog("vigilia"), []);
  const { data, limits, errors } = useMemo(
    () => prepareAgent("vigilia", agent),
    [agent]
  );
  const issues = useMemo(() => Object.values(errors).flat(), [errors]);
  const visible = (index: number) => mode === "quick" || step === index;

  const normalizedQuery = normalizeSkill(query);
  const filteredSkills = useMemo(
    () =>
      list.filter(
        (skill) =>
          (!skillFilter || skill.attr === skillFilter) &&
          normalizeSkill(skill.name).includes(normalizedQuery)
      ),
    [list, skillFilter, normalizedQuery]
  );

  const trainedCount = useMemo(
    () => list.filter((s) => (agent.values[s.name] ?? 4) > 4).length,
    [list, agent.values]
  );

  const attrShortByKey = useMemo(
    () => Object.fromEntries(attrs.map((a) => [a.key, a.short])),
    [attrs]
  );

  const safePhoto = useMemo(
    () => sanitizeImageUrl(agent.photo || null),
    [agent.photo]
  );

  const handleQuickFill = () => {
    const preset = quickAgent("vigilia");
    setAgent((prev) => ({
      ...preset,
      player: prev.player,
      private: prev.private,
    }));
    pushToast({ title: "Ficha rápida da Vigília preenchida", variant: "success" });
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
        clan: agent.role,
        concept: agent.origin.trim(),
        initialCharacter: { avatarUrl: agent.photo || null },
        initialSystemData: data,
      });
      pushToast({ title: "Credencial da Vigília arquivada", variant: "success" });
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
    <div className="vg-credential" data-role={agent.role || undefined}>
      <div className="vg-credential-seal">
        <Ritual edition="vigilia" showEmblem />
      </div>
      {safePhoto ? (
        <img
          src={safePhoto}
          alt={agent.name.trim() || "Retrato do agente"}
          className="vg-credential-photo"
        />
      ) : null}
      <p className="vg-credential-name">
        {agent.name.trim() || "Agente Não Identificado"}
      </p>
      {agent.role ? (
        <span className="vg-role-badge">{agent.role}</span>
      ) : (
        <p className="vg-credential-meta">Perfil não definido</p>
      )}
      <p className="vg-credential-meta">
        {[
          agent.origin.trim() || "Vocação pendente",
          `Nível ${agent.level}`,
          ranks[agent.rank] ?? ranks[0],
        ].join(" · ")}
      </p>
      <div className="vg-credential-stats">
        <div className="vg-credential-stat">
          <span>PV</span>
          <strong className="font-mono-num">{limits.pv || "—"}</strong>
        </div>
        <div className="vg-credential-stat">
          <span>PD</span>
          <strong className="font-mono-num">
            {"pd" in limits && limits.pd ? limits.pd : "—"}
          </strong>
        </div>
      </div>
      <div className="vg-credential-attrs">
        {attrs.map((attr) => {
          const die = agent.values[attr.key] ?? 4;
          return (
            <span key={attr.key} className="vg-credential-attr" data-step={die}>
              <span>{attr.short}</span>
              <b className="vg-die font-mono-num" data-step={die}>
                d{die}
              </b>
            </span>
          );
        })}
      </div>
      {agent.gear.length > 0 ? (
        <p className="vg-credential-meta">
          Arsenal: <span className="font-mono-num">{agent.gear.length}</span>{" "}
          {agent.gear.length === 1 ? "item" : "itens"}
        </p>
      ) : null}
    </div>
  );

  return (
    <div
      className="vigilia-wizard-root"
      data-role={agent.role || undefined}
      data-paper={paper}
      data-ordem-edition="vigilia"
    >
      <WizardShell
        system="ordem_paranormal"
        title="Contos da Vigília"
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
        steps={VIGILIA_STEPS}
        onStepChange={setStep}
        isStoryteller={isStoryteller}
        draft={draft}
        submitting={busy}
        onSubmit={submit}
        submitLabel="Arquivar Credencial"
        previewTitle="Credencial da Vigília"
        canSubmit={!issues.length}
        stepErrors={errors}
        ruleErrors={issues}
        livePreview={credentialPreview}
      >
        <fieldset className="vg-form" disabled={busy}>
          {mode === "quick" && (
            <div className="vg-quick-banner">
              <div>
                <p className="vg-note">
                  Preencha rapidamente um agente válido do playtest ou ajuste
                  qualquer campo abaixo antes de arquivar.
                </p>
              </div>
              <button
                type="button"
                className="vg-gilt-btn"
                onClick={handleQuickFill}
              >
                <Sparkles size={16} aria-hidden="true" />
                Preencher ficha rápida
              </button>
            </div>
          )}

          {visible(0) && (
            <section className="vg-panel" aria-labelledby="vg-step-identity">
              <div className="vg-panel-head">
                <h3 id="vg-step-identity">Identificação & Estoque</h3>
                <div
                  className="vg-paper-toggle"
                  role="group"
                  aria-label="Estoque do papel"
                >
                  <button
                    type="button"
                    aria-pressed={paper === "abismo"}
                    onClick={() => setPaper("abismo")}
                  >
                    Abismo
                  </button>
                  <button
                    type="button"
                    aria-pressed={paper === "manila"}
                    onClick={() => setPaper("manila")}
                  >
                    Manila Escuro
                  </button>
                </div>
              </div>

              <div className="vg-fields">
                <label className="vg-field">
                  <span>Nome do agente *</span>
                  <input
                    type="text"
                    maxLength={60}
                    placeholder="Ex.: Clara Menezes"
                    value={agent.name}
                    onChange={(e) => patch({ name: e.target.value })}
                  />
                </label>

                <label className="vg-field">
                  <span>Jogador</span>
                  <input
                    type="text"
                    maxLength={80}
                    placeholder={defaultPlayerName}
                    value={agent.player}
                    onChange={(e) => patch({ player: e.target.value })}
                  />
                </label>

                <label className="vg-field">
                  <span>Nível</span>
                  <select
                    className="font-mono-num"
                    value={agent.level}
                    onChange={(e) => patch({ level: Number(e.target.value) })}
                  >
                    {Array.from({ length: 10 }, (_, idx) => (
                      <option key={idx + 1} value={idx + 1}>
                        Nível {idx + 1}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="vg-field">
                  <span>Patamar</span>
                  <select
                    value={agent.rank}
                    onChange={(e) => patch({ rank: Number(e.target.value) })}
                  >
                    {ranks.map((label, idx) => (
                      <option key={label} value={idx}>
                        {label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="vg-panel-head">
                <h3>Perfil Operacional *</h3>
                <small>O selo reage ao perfil selecionado</small>
              </div>
              <div className="vg-profiles" role="group" aria-label="Perfil">
                {VIGILIA_PROFILES.map((profile) => {
                  const { Icon, summary } = PROFILE_META[profile];
                  return (
                    <button
                      key={profile}
                      type="button"
                      className="vg-profile-card"
                      data-profile={profile}
                      aria-pressed={agent.role === profile}
                      onClick={() => patch({ role: profile })}
                    >
                      <span className="vg-profile-top">
                        <strong>{profile}</strong>
                        <Icon size={20} aria-hidden="true" />
                      </span>
                      <small>{summary}</small>
                    </button>
                  );
                })}
              </div>

              <div className="vg-panel-head">
                <h3>Vocação *</h3>
                <small>{agent.origin || "Escolha uma das 10 vocações"}</small>
              </div>
              <div className="vg-vocations" role="group" aria-label="Vocação">
                {VIGILIA_VOCATIONS.map((vocation) => (
                  <button
                    key={vocation}
                    type="button"
                    className="vg-vocation-btn"
                    aria-pressed={agent.origin === vocation}
                    onClick={() => patch({ origin: vocation })}
                  >
                    {vocation}
                  </button>
                ))}
              </div>
            </section>
          )}

          {visible(1) && (
            <section className="vg-panel" aria-labelledby="vg-step-attrs">
              <div className="vg-panel-head">
                <h3 id="vg-step-attrs">Espiral Tripla de Atributos</h3>
                <small>Dados de d4 a d12</small>
              </div>
              <p className="vg-note">
                Distribua o dado correspondente a Físico, Mente e Emoção conforme
                sua ficha de Contos da Vigília.
              </p>

              <div className="vg-attr-stage">
                <div className="vg-spiral-box">
                  <VigiliaSpiralSvg selected={selectedAttr} />
                  {attrs.map((attr) => {
                    const [vx, vy] = SPIRAL_VERTICES[attr.key] ?? [120, 120];
                    const die = agent.values[attr.key] ?? 4;
                    return (
                      <button
                        key={attr.key}
                        type="button"
                        className="vg-vertex-btn"
                        data-step={die}
                        aria-pressed={selectedAttr === attr.key}
                        aria-label={`${attr.label} d${die}`}
                        style={{
                          left: `${vx / 2.4}%`,
                          top: `${vy / 2.4}%`,
                        }}
                        onClick={() => setSelectedAttr(attr.key)}
                      >
                        <b className="vg-die font-mono-num" data-step={die}>
                          d{die}
                        </b>
                        <span>{attr.short}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="vg-attr-controls">
                  {attrs.map((attr) => {
                    const die = agent.values[attr.key] ?? 4;
                    return (
                      <div
                        key={attr.key}
                        className="vg-attr-row"
                        data-active={selectedAttr === attr.key}
                        onFocusCapture={() => setSelectedAttr(attr.key)}
                      >
                        <div className="vg-attr-row-head">
                          <strong>{attr.label}</strong>
                          <small className="font-mono-num">
                            Atual: d{die}
                          </small>
                        </div>
                        <div
                          className="vg-die-group"
                          role="group"
                          aria-label={`Dado de ${attr.label}`}
                        >
                          {dieSizes.map((size) => (
                            <button
                              key={size}
                              type="button"
                              className="vg-die-choice font-mono-num"
                              data-step={size}
                              aria-pressed={die === size}
                              onClick={() => {
                                setSelectedAttr(attr.key);
                                patch({
                                  values: { ...agent.values, [attr.key]: size },
                                });
                              }}
                            >
                              d{size}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {visible(2) && (
            <>
              <section className="vg-panel" aria-labelledby="vg-step-skills">
                <div className="vg-panel-head">
                  <h3 id="vg-step-skills">Perícias</h3>
                  <small className="font-mono-num">
                    {trainedCount} acima de d4 · sem treino usa d4
                  </small>
                </div>

                <div className="vg-skill-toolbar">
                  <div className="vg-search-wrap">
                    <Search size={16} aria-hidden="true" />
                    <input
                      type="search"
                      aria-label="Buscar perícia"
                      placeholder="Buscar perícia..."
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                    {query && (
                      <button
                        type="button"
                        aria-label="Limpar busca"
                        onClick={() => setQuery("")}
                      >
                        <X size={16} aria-hidden="true" />
                      </button>
                    )}
                  </div>

                  <div
                    className="vg-filter-pills"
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
                        {attr.label}
                      </button>
                    ))}
                  </div>
                </div>

                <ul className="vg-skill-grid">
                  {filteredSkills.map((skill) => {
                    const die = agent.values[skill.name] ?? 4;
                    return (
                      <li
                        key={skill.name}
                        className="vg-skill-row"
                        data-step={die}
                        data-trained={die > 4}
                      >
                        <div className="vg-skill-meta">
                          <strong>{skill.name}</strong>
                          <small>{attrShortByKey[skill.attr] ?? skill.attr}</small>
                        </div>
                        <b
                          className="vg-die font-mono-num"
                          data-step={die}
                          aria-hidden="true"
                        >
                          d{die}
                        </b>
                        <select
                          aria-label={skill.name}
                          className="font-mono-num"
                          value={die}
                          onChange={(e) =>
                            patch({
                              values: {
                                ...agent.values,
                                [skill.name]: Number(e.target.value),
                              },
                            })
                          }
                        >
                          {dieSizes.map((size) => (
                            <option key={size} value={size}>
                              d{size}
                            </option>
                          ))}
                        </select>
                      </li>
                    );
                  })}
                </ul>
                {filteredSkills.length === 0 && (
                  <p className="vg-note">
                    Nenhuma perícia encontrada para &ldquo;{query}&rdquo;.
                  </p>
                )}
              </section>

              <section className="vg-panel" aria-labelledby="vg-step-gear">
                <div className="vg-panel-head">
                  <h3 id="vg-step-gear">Arsenal Inicial</h3>
                  <small>Armas selecionadas entram equipadas</small>
                </div>
                <div className="vg-gear-grid">
                  {catalog.vigilia.map((item) => {
                    const checked = agent.gear.includes(item.name);
                    return (
                      <label key={item.name} className="vg-gear-card">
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
                        <span className="vg-gear-copy">
                          <span className="vg-gear-kind">{item.kind}</span>
                          <strong>{item.name}</strong>
                          <small>{item.description}</small>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {visible(3) && (
            <section className="vg-panel" aria-labelledby="vg-step-resources">
              <div className="vg-panel-head">
                <h3 id="vg-step-resources">Recursos, Retrato & Credencial</h3>
                <small>O agente inicia com as barras cheias</small>
              </div>

              <div className="vg-resources-grid">
                <div className="vg-attr-controls">
                  <div className="vg-stat-pair">
                    <label className="vg-field">
                      <span>PV máximos *</span>
                      <input
                        type="number"
                        className="font-mono-num"
                        min={1}
                        max={999}
                        inputMode="numeric"
                        placeholder="Ex.: 18"
                        value={agent.pv > 0 ? agent.pv : ""}
                        onChange={(e) =>
                          patch({ pv: parseMaxStat(e.target.value) })
                        }
                      />
                    </label>
                    <label className="vg-field">
                      <span>PD máximos *</span>
                      <input
                        type="number"
                        className="font-mono-num"
                        min={1}
                        max={999}
                        inputMode="numeric"
                        placeholder="Ex.: 14"
                        value={agent.pd > 0 ? agent.pd : ""}
                        onChange={(e) =>
                          patch({ pd: parseMaxStat(e.target.value) })
                        }
                      />
                    </label>
                  </div>

                  <label className="vg-field">
                    <span>Habilidades iniciais (uma por linha)</span>
                    <textarea
                      rows={4}
                      maxLength={1200}
                      placeholder="Ex.: Leitura de combate&#10;Vigilância constante"
                      value={agent.powers}
                      onChange={(e) => patch({ powers: e.target.value })}
                    />
                  </label>

                  <div className="vg-wide">
                    <ImageUpload
                      label="Retrato do Agente"
                      value={agent.photo || null}
                      onChange={(url) => patch({ photo: url ?? "" })}
                      showPreview
                    />
                  </div>
                </div>

                <div>{credentialPreview}</div>
              </div>
            </section>
          )}

          {mode === "quick" && issues.length > 0 && (
            <p className="vg-issues-box" role="status">
              {issues.join(" ")}
            </p>
          )}
        </fieldset>
      </WizardShell>
    </div>
  );
}
