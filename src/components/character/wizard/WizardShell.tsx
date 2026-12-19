"use client";

import { Minimize2, Maximize2, ListChecks, Check, X } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { SheetPrivacy } from "../SheetPrivacy";
import { CreationDraftStatus } from "./CreationDraftStatus";
import type { useRitualDraft } from "./useRitualDraft";
import type { CampaignSystem } from "@/lib/systems/types";
import "../../../../packages/beyonders-sheet/components/pages/ritual-typography.css";
import "./ritual-studio.css";

export type WizardMode = "guided" | "quick";

export interface WizardStepDef {
  id: string;
  label: string;
  caption?: string;
}

interface WizardShellProps {
  privacy?: { checked: boolean; onChange: (value: boolean) => void };
  open: boolean;
  onClose: () => void;
  system: CampaignSystem;
  title: string;
  subtitle?: string;
  mode: WizardMode;
  onModeChange: (mode: WizardMode) => void;
  steps: readonly WizardStepDef[];
  stepIndex: number;
  onStepChange: (index: number) => void;
  warnings?: string[];
  ruleErrors?: string[];
  stepErrors?: Record<string, string[]>;
  isStoryteller?: boolean;
  allowHouseRules?: boolean;
  onToggleHouseRules?: (next: boolean) => void;
  canSubmit?: boolean;
  submitting?: boolean;
  submitLabel?: string;
  headerAction?: ReactNode;
  secondaryAction?: ReactNode;
  previousAction?: () => void;
  footerStatus?: ReactNode;
  atmosphere?: CSSProperties;
  nextLabel?: string;
  nextAction?: {label:string; disabled:boolean; run:()=>void};
  onSubmit: () => void;
  backdropUrl?: string | null;
  watermarkSrc?: string | null;
  watermarkIsMask?: boolean;
  livePreview?: ReactNode;
  previewPulse?: number;
  presentation?: "page" | "dialog";
  draftStatus?: "saved" | "unavailable";
  draft?: ReturnType<typeof useRitualDraft>;
  children: ReactNode;
}

const profiles = {
  vtm_v5: ["Vampiro: A Máscara · V5", "Efígie do Sangue", "crimson-gothic"],
  vtm_v20: [
    "Vampiro: A Máscara · V20",
    "Registro de linhagem",
    "victorian-occult",
  ],
  ordem_paranormal: [
    "Ordo Realitas",
    "Credencial do agente",
    "terminal-ecdise",
  ],
  assimilacao: ["Assimilação RPG", "Espécime vivo", "assimilacao"],
  etmos: ["Etmos", "Grimório", "etmos"],
  generic: ["Sistema livre", "Ficha viva", "chronicle-obsidian"],
} as const;
const numerals = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

export function WizardShell({
  open,
  onClose,
  system,
  title,
  subtitle,
  mode,
  onModeChange,
  steps,
  stepIndex,
  onStepChange,
  warnings = [],
  ruleErrors = [],
  stepErrors,
  isStoryteller = false,
  allowHouseRules = false,
  onToggleHouseRules,
  privacy,
  canSubmit = true,
  submitting = false,
  headerAction,
  secondaryAction,
  previousAction,
  footerStatus,
  nextLabel,
  nextAction,
  atmosphere,
  submitLabel = "Finalizar Ficha",
  onSubmit,
  backdropUrl,
  watermarkSrc,
  watermarkIsMask = false,
  livePreview,
  previewPulse = 0,
  presentation = "dialog",
  draftStatus,
  draft,
  children,
}: WizardShellProps) {
  const [issuesOpen,setIssuesOpen]=useState(false);
  const [visited,setVisited] = useState<number[]>([0]);
  const [mobilePreviewOpen, setMobilePreviewOpen] = useState(false);
  const act = steps[stepIndex]?.id;
  const supportsScene = system === "vtm_v5" && mode === "guided" && (act === "cla" || act === "vantagens");
  const [showFrame, setShowFrame] = useState(false);
  const immersive = supportsScene && !showFrame;
  const sceneToggle = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    setShowFrame(false);
  }, [act, open]);
  const main = useRef<HTMLElement>(null);
  const previousAct = useRef<{ id: string; index: number } | undefined>(undefined);
  useLayoutEffect(() => {
    const previous = previousAct.current;
    const current = open && (system === "vtm_v5" || system === "assimilacao") && mode === "guided" ? act : undefined;
    previousAct.current = current ? { id: current, index: stepIndex } : undefined;
    const stage = main.current;
    if (!stage || !previous || !current || previous.id === current) return;
    setMobilePreviewOpen(false);
    stage.scrollTo({ top: 0, behavior: "instant" });
    stage.focus({ preventScroll: true });
    if (stage.closest('[data-fx="off"]') || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const distance = stepIndex > previous.index ? 6 : -6;
    const timing = { duration: 200, easing: "cubic-bezier(.2,.65,.3,1)" };
    const animation = stage.animate([{ opacity: .86 }, { opacity: 1 }], timing);
    const title = stage.querySelector(".studio-heading")?.animate(
      [{ transform: `translateY(${distance}px)` }, { transform: "translateY(0)" }],
      timing,
    );
    return () => { animation.cancel(); title?.cancel(); };
  }, [act, mode, open, stepIndex, system]);
  const previewCard = useRef<HTMLElement>(null);
  const previewButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!previewPulse || main.current?.closest('[data-fx="off"]') || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animations = [previewCard.current?.querySelector(".blood-portrait"), previewButton.current].map(
      target => target?.animate([{ opacity: .55 }, { opacity: 1 }], { duration: 180, easing: "ease-out" }),
    );
    return () => animations.forEach(animation => animation?.cancel());
  }, [previewPulse]);
  const cardId = useId();
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented && !document.querySelector("dialog[open]") && !submitting) {
        if (immersive) {
          setShowFrame(true);
          requestAnimationFrame(() => sceneToggle.current?.focus());
        } else if (presentation === "dialog") onClose();
      }
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open, onClose, submitting, immersive, presentation]);
  useEffect(() => {
    main.current?.scrollTo(0, 0);
    if (system==="vtm_v5") setVisited(v=>v.includes(stepIndex)?v:[...v,stepIndex]);
  }, [stepIndex, mode, system]);
  useEffect(()=>{if(!open) setVisited([0]);},[open]);
  if (!open) return null;
  const [systemName, cardTitle, background] =
    profiles[system === "beyonders" ? "generic" : system];
  const guided = mode === "guided";
  const last = stepIndex >= steps.length - 1;
  const strict = guided && !allowHouseRules;
  const currentStepErrors = strict ? (stepErrors?.[act] ?? []) : [];
  const firstBlockingIndex = strict
    ? steps.findIndex((s) => (stepErrors?.[s.id]?.length ?? 0) > 0)
    : -1;
  const issues = ruleErrors.length ? ruleErrors : warnings;
  function switchScene(run: () => void) {
    setMobilePreviewOpen(false);
    run();
    requestAnimationFrame(() => {
      main.current?.scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
    });
  }
  function navigate(index: number) {
    setMobilePreviewOpen(false);
    onStepChange(index);
    requestAnimationFrame(() => main.current?.focus({ preventScroll: true }));
  }
  return (
    <div
      role={presentation === "dialog" ? "dialog" : undefined}
      aria-modal={presentation === "dialog" || undefined}
      aria-label={title}
      style={atmosphere}
      data-edition={system}
      data-presentation={presentation}
      data-act={guided ? act : undefined}
      data-scene={immersive ? act : undefined}
      className="ritual-studio beyonders-ritual system-surface"
      data-preview-open={mobilePreviewOpen}
    >
      <img
        className="studio-landscape"
        alt=""
        src={backdropUrl || "/images/themes/" + background + ".jpg"}
      />
      {immersive && <button className="studio-scene-menu" type="button" onClick={() => {
        setShowFrame(true);
        requestAnimationFrame(() => sceneToggle.current?.focus());
      }}><Minimize2 size={16} aria-hidden="true"/> Menu do ato</button>}
      {immersive && act === "cla" && <button className="studio-scene-action studio-next" type="button"
        disabled={submitting || nextAction?.disabled}
        onClick={() => nextAction ? nextAction.run() : navigate(stepIndex + 1)}>
        {nextAction?.label ?? nextLabel ?? "Próximo ato"}
      </button>}
      <header className="studio-bar">
        <div className="studio-bar-inner">
          <div>
            <p className="ritual-inscription">{systemName}</p>
            <h1>{title}</h1>
          </div>
          <div className="studio-controls">
            {headerAction}
            {supportsScene && !immersive && <button ref={sceneToggle} className="studio-exit" type="button" aria-label="Mostrar ato em tela inteira"
              onClick={() => { setMobilePreviewOpen(false); setShowFrame(false); requestAnimationFrame(() => main.current?.focus()); }}>
              <Maximize2 size={18} aria-hidden="true"/>
            </button>}
            <div className="studio-segments" aria-label="Modo de criação">
              {(["guided", "quick"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={mode === m}
                  disabled={submitting}
                  onClick={() => {
                    setMobilePreviewOpen(false);
                    onModeChange(m);
                  }}
                >
                  {m === "guided" ? "Guiada" : "Rápida"}
                </button>
              ))}
            </div>
            {draft && <CreationDraftStatus draft={draft} busy={submitting} />}
            {presentation === "page" && <span className="studio-draft" role="status">
              {draftStatus === "saved" ? "Rascunho salvo" : draftStatus === "unavailable" ? "Rascunho indisponível" : ""}
            </span>}
            {guided && (
              <span className="studio-count">
                {stepIndex + 1} / {steps.length}
              </span>
            )}
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="studio-exit"
              aria-label={presentation === "page" ? "Voltar à lista de fichas" : "Sair da criação"}
            >
              <X size={18} />
            </button>
          </div>
        </div>
      </header>
      <div className="studio-body">
        <main ref={main} className="studio-main" tabIndex={-1}>
          <div className="studio-heading">
            <p className="ritual-inscription">
              {guided
                ? steps[stepIndex]?.caption ?? "Ato " + (numerals[stepIndex] ?? stepIndex + 1)
                : "Criação rápida"}
            </p>
            <h2 className="ritual-act-title">
              {guided ? steps[stepIndex]?.label : title}
            </h2>
            {!guided && subtitle && <p>{subtitle}</p>}
          </div>
          {privacy && <SheetPrivacy {...privacy} disabled={submitting} />}
          {children}
        </main>
        <aside ref={previewCard} id={cardId} className="studio-card" aria-label={cardTitle}>
          <div className="studio-card-content">
            <p className="ritual-inscription">{cardTitle}</p>
            {watermarkSrc && !watermarkIsMask && (
              <img className="studio-insignia" alt="" src={watermarkSrc} />
            )}
            {livePreview}
            {guided && issues.length > 0 && (
              <div className="studio-issues">
                <button type="button" className="ritual-disclose" aria-expanded={issuesOpen} onClick={()=>setIssuesOpen(!issuesOpen)}><ListChecks size={16}/>
                  {issues.length}{" "}
                  {issues.length === 1 ? "pendência" : "pendências"} de criação
                </button>
                {issuesOpen && <ul>
                  {issues.map((message, i) => (
                    <li key={i}>{message}</li>
                  ))}
                </ul>}
              </div>
            )}
            {guided && isStoryteller && onToggleHouseRules && (
              <label className="studio-house">
                <input
                  type="checkbox"
                  checked={allowHouseRules}
                  onChange={(e) => onToggleHouseRules(e.target.checked)}
                />{" "}
                Regras da Casa
              </label>
            )}
          </div>
          {guided && (
            <nav
              className="studio-checklist"
              aria-label={
                system === "vtm_v5" ? "Atos do Abraço" : "Etapas de criação"
              }
            >
              <ol>
                {steps.map((step, i) => (
                  <li key={step.id} data-visited={system==="vtm_v5" && visited.includes(i) || undefined}
                    data-complete={system==="vtm_v5" && visited.includes(i) && !stepErrors?.[step.id]?.length || undefined}>
                    <button
                      type="button"
                      disabled={submitting || (firstBlockingIndex !== -1 && i > firstBlockingIndex)}
                      aria-current={stepIndex === i ? "step" : undefined}
                      aria-label={system === "vtm_v5" && visited.includes(i) ? step.label + (stepErrors?.[step.id]?.length ? ", pendente" : ", concluído") : undefined}
                      title={stepErrors?.[step.id]?.[0] ?? step.label}
                      onClick={() => navigate(i)}
                    >
                      <span>
                        {system === "vtm_v5" ? (numerals[i] ?? i + 1) : i < stepIndex && !stepErrors?.[step.id]?.length
                          ? <Check size={14} aria-label="Concluído" />
                           : (numerals[i] ?? i + 1)}
                      </span>
                      {step.label}
                    </button>
                  </li>
                ))}
              </ol>
            </nav>
          )}
        </aside>
      </div>
      <footer className="studio-footer" data-dev-indicator={process.env.NODE_ENV === "development" || undefined}>
        {footerStatus}
        <div className="studio-footer-inner">
          <button
            ref={previewButton}
            className="studio-mobile-card"
            type="button"
            aria-expanded={mobilePreviewOpen}
            aria-controls={cardId}
            onClick={() => setMobilePreviewOpen(!mobilePreviewOpen)}
          >
            {mobilePreviewOpen ? "Voltar ao ato" : cardTitle}
          </button>
          <div className="studio-actions">
            {currentStepErrors.length > 0 && (
              <p
                role="status"
                className="mr-auto max-w-md text-xs font-medium text-amber-200"
              >
                {currentStepErrors[0]}
              </p>
            )}
            {secondaryAction}
            <button
              className="studio-back"
              type="button"
              disabled={submitting}
              onClick={() =>
                previousAction ? switchScene(previousAction) : guided && stepIndex > 0 ? navigate(stepIndex - 1) : onClose()
              }
            >
              {previousAction || (guided && stepIndex > 0) ? "Voltar" : "Cancelar"}
            </button>
            <button
              className="studio-next"
              type="button"
              disabled={
                submitting ||
                nextAction?.disabled ||
                (guided && !last && currentStepErrors.length > 0) ||
                ((!guided || last) && !canSubmit)
              }
              onClick={() =>
                nextAction ? (system === "assimilacao" ? switchScene(nextAction.run) : nextAction.run()) : guided && !last ? navigate(stepIndex + 1) : onSubmit()
              }
            >
              {submitting
                ? "Criando…"
                : guided && !last
                  ? nextAction?.label ?? nextLabel ?? "Próximo ato"
                  : submitLabel}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
