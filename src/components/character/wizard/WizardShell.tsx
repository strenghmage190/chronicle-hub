"use client";

import { ListChecks, Check, X } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { CreationDraftStatus } from "./CreationDraftStatus";
import type { useRitualDraft } from "./useRitualDraft";
import { getThemeMeta } from "@/lib/systems/catalog";
import type { CampaignSystem } from "@/lib/systems/types";
import "../../../../packages/beyonders-sheet/components/pages/ritual-typography.css";
import "./ritual-studio.css";
import "./v5-fullscreen.css";

export type WizardMode = "guided" | "quick";

export interface WizardStepDef {
  id: string;
  label: string;
  caption?: string;
}

interface WizardShellProps {
  street?: { active: boolean; toggle: () => void };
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
  previewTitle?: string;
  livePreview?: ReactNode;
  previewPulse?: number;
  presentation?: "page" | "dialog";
  draftStatus?: "saved" | "unavailable";
  draft?: ReturnType<typeof useRitualDraft>;
  children: ReactNode;
}

const profiles = {
  vtm_v5: ["Vampiro: A Máscara · V5", "Dossiê da Noite", "crimson-gothic"],
  vtm_v20: [
    "Vampiro: A Máscara · V20",
    "Códice do Abraço",
    "emerald-codex",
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
const scenes = ["0", "1A", "1B", "II", "III", "IV", "V", "VI", "VII", "VIII"];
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
  street,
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
  previewTitle,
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
  const [previewOpen, setPreviewOpen] = useState(false);
  const act = steps[stepIndex]?.id;
  const allocation = system === "vtm_v5" && mode === "guided" && (act === "atributos" || act === "pericias");
  const poster = allocation || system === "vtm_v5" && mode === "guided" && ["identidade", "abraco", "retrato", "predador"].includes(act);
  const drawer = useRef<HTMLDialogElement>(null);
  const dossierButton = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const panel = drawer.current;
    if (!panel) return;
    if (previewOpen && !submitting && !panel.open) panel.showModal();
    else if (!previewOpen || submitting) panel.close();
  }, [previewOpen, submitting, open]);
  const main = useRef<HTMLElement>(null);
  const previousAct = useRef<{ id: string; index: number } | undefined>(undefined);
  useLayoutEffect(() => {
    const previous = previousAct.current;
    const current = open && (system === "vtm_v5" || system === "assimilacao") && mode === "guided" ? act : undefined;
    previousAct.current = current ? { id: current, index: stepIndex } : undefined;
    const stage = main.current;
    if (!stage || !previous || !current || previous.id === current) return;
    setPreviewOpen(false);
    stage.scrollTo({ top: 0, behavior: "instant" });
    stage.focus({ preventScroll: true });
    if (poster || stage.closest('[data-fx="off"],[data-street="off"]') || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const distance = stepIndex > previous.index ? 6 : -6;
    const timing = { duration: 200, easing: "cubic-bezier(.2,.65,.3,1)" };
    const animation = stage.animate([{ opacity: .86 }, { opacity: 1 }], timing);
    const title = stage.querySelector(".studio-heading")?.animate(
      [{ transform: `translateY(${distance}px)` }, { transform: "translateY(0)" }],
      timing,
    );
    return () => { animation.cancel(); title?.cancel(); };
  }, [act, mode, open, stepIndex, system, poster]);
  const previewCard = useRef<HTMLElement>(null);
  // The ticket remounts only the keyed values that changed. Do not flash on a motion toggle.
  const previousValues = useRef<Set<Element> | null>(null);
  useLayoutEffect(() => {
    const card = previewCard.current;
    if (system !== "vtm_v5" || !card) {
      previousValues.current = null;
      return;
    }
    const values = new Set(card.querySelectorAll(".v5-change, .ticket-stats p + p"));
    if (previousValues.current && street?.active && !card.closest('[data-fx="off"]') &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      let changed = false;
      for (const value of values) {
        if (previousValues.current.has(value)) continue;
        changed = true;
        value.setAttribute("data-flash", "");
        const clear = () => value.removeAttribute("data-flash");
        value.addEventListener("animationend", clear, {once:true});
        value.addEventListener("animationcancel", clear, {once:true});
      }
      if (changed && !drawer.current?.open) dossierButton.current?.setAttribute("data-flash", "");
    }
    previousValues.current = values;
  }, [system, livePreview, street?.active, open]);
  const previewButton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!previewPulse || main.current?.closest("[data-poster]") || main.current?.closest('[data-fx="off"],[data-street="off"]') || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const animations = [previewCard.current?.querySelector(".ticket-id, .blood-portrait"), previewButton.current].map(
      target => target?.animate([{ opacity: .55 }, { opacity: 1 }], { duration: 180, easing: "ease-out" }),
    );
    return () => animations.forEach(animation => animation?.cancel());
  }, [previewPulse]);
  const cardId = useId();
  useEffect(() => {
    if (!open) return;
    const close = (event: KeyboardEvent) => {
      if (event.defaultPrevented || submitting) return;
      if (drawer.current?.open && event.key === "Escape") {
        event.preventDefault();
        setPreviewOpen(false);
        return;
      }
      if (document.querySelector("dialog[open]:not(.v5-drawer)") ||
          main.current?.closest(".ritual-studio")?.querySelector(".hunt-cut, .v5-cut")) return;
      if (system === "vtm_v5" && event.key.toLowerCase() === "i" && !event.repeat &&
          !event.altKey && !event.ctrlKey && !event.metaKey && !event.isComposing &&
          !(event.target instanceof Element && event.target.closest("input,textarea,select,[contenteditable=true]"))) {
        event.preventDefault();
        setPreviewOpen(value => !value);
      } else if (event.key === "Escape" && presentation === "dialog") onClose();
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open, onClose, submitting, system, presentation]);
  useEffect(() => {
    main.current?.scrollTo(0, 0);
    if (system==="vtm_v5") setVisited(v=>v.includes(stepIndex)?v:[...v,stepIndex]);
  }, [stepIndex, mode, system]);
  useEffect(()=>{if(!open) { setVisited([0]); setPreviewOpen(false); }},[open]);
  const [exit, setExit] = useState("");
  useEffect(() => {
    setExit("");
  }, [act, open, mode, street?.active]);
  const sealTimer = useRef<number | undefined>(undefined);
  const sealedByHold = useRef(false);
  function cancelSeal() {
    window.clearTimeout(sealTimer.current);
  }
  useEffect(() => cancelSeal, [open, mode, stepIndex, submitting]);
  const cut = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = cut.current;
    if (!exit || !node) return;
    // The preference can change before the first frame or mid-wipe.
    let current = true;
    const finish = () => {
      if (!current) return;
      setExit("");
      if (!submitting && (allowHouseRules || !stepErrors?.[act]?.length)) onStepChange(stepIndex + 1);
    };
    const animation = node.getAnimations()[0];
    if (animation) void animation.finished.then(finish, finish);
    else finish();
    return () => { current = false; };
  }, [exit, submitting, stepErrors, act, onStepChange, stepIndex, allowHouseRules]);
  if (!open) return null;
  const [systemName, defaultCardTitle, background] =
    profiles[system === "beyonders" ? "generic" : system];
  const cardTitle = previewTitle ?? defaultCardTitle;
  const guided = mode === "guided";
  const last = stepIndex >= steps.length - 1;
  const strict = guided && !allowHouseRules;
  const currentStepErrors = strict ? (stepErrors?.[act] ?? []) : [];
  const firstBlockingIndex = strict
    ? steps.findIndex((s) => (stepErrors?.[s.id]?.length ?? 0) > 0)
    : -1;
  const issues = ruleErrors.length ? ruleErrors : warnings;
  function switchScene(run: () => void) {
    setPreviewOpen(false);
    run();
    requestAnimationFrame(() => {
      main.current?.scrollTo(0, 0);
      main.current?.focus({ preventScroll: true });
    });
  }
  function navigate(index: number) {
    setPreviewOpen(false);
    onStepChange(index);
    requestAnimationFrame(() => main.current?.focus({ preventScroll: true }));
  }
  function advance() {
    if (nextAction) {
      if (system === "assimilacao") switchScene(nextAction.run);
      else nextAction.run();
    } else if (guided && !last) navigate(stepIndex + 1);
    else onSubmit();
  }
  function next() {
    if (street?.active && guided && !last && !nextAction && !main.current?.closest('[data-fx="off"],[data-street="off"]')
        && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setExit(["flatline", "camera"][stepIndex] ?? "wipe");
    } else advance();
  }
  const stepDisabled = (index: number) => submitting || (firstBlockingIndex !== -1 && index > firstBlockingIndex);
  const drawerPreview = Boolean(street) || presentation === "page";
  const card = (
    <aside ref={previewCard} id={drawerPreview ? undefined : cardId} className="studio-card" aria-label={cardTitle}>
      <div className="studio-card-content">
        <p className="ritual-inscription">{cardTitle}</p>
        {street && <button type="button" className="v5-dismiss" aria-label="Fechar dossiê"
          onClick={() => setPreviewOpen(false)}><X size={20}/></button>}
        {street && presentation === "page" && <span className="studio-draft" role="status">
          {draftStatus === "saved" ? "Rascunho salvo" : draftStatus === "unavailable" ? "Rascunho indisponível" : ""}
        </span>}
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
                  disabled={stepDisabled(i)}
                  aria-current={stepIndex === i ? "step" : undefined}
                  aria-label={system === "vtm_v5" && visited.includes(i) ? step.label + (stepErrors?.[step.id]?.length ? ", pendente" : ", concluído") : undefined}
                  title={stepErrors?.[step.id]?.[0] ?? step.label}
                  onClick={() => navigate(i)}
                >
                  <span>
                    {street ? scenes[i] : i < stepIndex && !stepErrors?.[step.id]?.length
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
      {street && <div className="ticket-barcode">Noite de SP // V5</div>}
    </aside>
  );
  return (
    <div
      role={presentation === "dialog" ? "dialog" : undefined}
      aria-modal={presentation === "dialog" || undefined}
      aria-label={title}
      style={atmosphere}
      data-edition={system}
      data-poster={poster || undefined}
      data-street={street && (street.active ? "on" : "off")}
      data-leaving={exit || undefined}
      data-presentation={presentation}
      data-act={guided ? act : undefined}
      className="ritual-studio beyonders-ritual system-surface"
      data-preview-open={!drawerPreview && previewOpen}
    >
      {exit && <div ref={cut} aria-hidden="true" className="v5-cut" />}
      {!street && <img
        className="studio-landscape"
        alt=""
        src={backdropUrl || (system === "vtm_v20" ? getThemeMeta(background).defaultBackdrop : "/images/themes/" + background + ".jpg")}
      />}
      <header className="studio-bar">
        <div className="studio-bar-inner">
          <div>
            <p className="ritual-inscription">{street ? "V5 • Ritual" : systemName}</p>
            <h1>{street ? guided ? steps[stepIndex]?.label : "Criação rápida" : title}</h1>
          </div>
          {street && guided && <nav className="v5-trail" aria-label="Cenas do Ritual">
            {steps.map((step, i) => (
              <button key={step.id} type="button" title={stepErrors?.[step.id]?.[0] ?? step.label}
                aria-label={scenes[i] + " • " + step.label} aria-current={stepIndex === i ? "step" : undefined}
                disabled={stepDisabled(i)}
                onClick={() => navigate(i)}>
                {scenes[i]}{visited.includes(i) && !stepErrors?.[step.id]?.length && <small>✓</small>}
              </button>
            ))}
          </nav>}
          <div className="studio-controls">
            {street && guided && <button type="button" className="v5-counter" aria-controls={cardId}
              aria-expanded={previewOpen} disabled={submitting} onClick={() => setPreviewOpen(true)}>
              Cena {scenes[stepIndex]} • {stepIndex + 1}/{steps.length}
            </button>}
            {headerAction}
            {street && <button type="button" className="street-toggle" data-live aria-pressed={street.active} onClick={street.toggle}>Rua Viva</button>}
            <div className="studio-segments" aria-label="Modo de criação">
              {(["guided", "quick"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={mode === m}
                  disabled={submitting}
                  onClick={() => {
                    setPreviewOpen(false);
                    onModeChange(m);
                  }}
                >
                  {m === "guided" ? "Guiada" : "Rápida"}
                </button>
              ))}
            </div>
            {draft && <CreationDraftStatus draft={draft} busy={submitting} />}
            {!street && presentation === "page" && <span className="studio-draft" role="status">
              {draftStatus === "saved" ? "Rascunho salvo" : draftStatus === "unavailable" ? "Rascunho indisponível" : ""}
            </span>}
            {street && <button ref={dossierButton} type="button" className="v5-dossier" aria-keyshortcuts="I"
              onAnimationEnd={event => event.currentTarget.removeAttribute("data-flash")}
              aria-controls={cardId} aria-expanded={previewOpen} disabled={submitting}
              onClick={() => setPreviewOpen(true)}>
              Dossiê {issues.length > 0 && <b>• {issues.length}</b>} ▸
            </button>}
            {!street && guided && (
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
                ? steps[stepIndex]?.caption ?? "Ato " + ((street ? scenes : numerals)[stepIndex] ?? stepIndex + 1)
                : "Criação rápida"}
            </p>
            <h2 className="ritual-act-title">
              {guided ? steps[stepIndex]?.label : title}
            </h2>
            {!guided && subtitle && <p>{subtitle}</p>}
          </div>
          {children}
          {street && guided && last && (
            <button type="button" className="v5-review" aria-controls={cardId}
              aria-expanded={previewOpen} disabled={submitting} onClick={() => setPreviewOpen(true)}>
              Revisar dossiê ▸
            </button>
          )}
        </main>
        {drawerPreview ? (
          <dialog ref={drawer} id={cardId} className={street ? "v5-drawer" : "studio-drawer"} aria-label={cardTitle}
            onCancel={() => setPreviewOpen(false)}
            onClick={event => { if (event.target === event.currentTarget) setPreviewOpen(false); }}>
            {!street && (
              <button className="studio-dismiss" type="button" aria-label="Fechar prévia" onClick={() => setPreviewOpen(false)}>
                <X size={20} />
              </button>
            )}
            {card}
          </dialog>
        ) : card}
      </div>
      <footer className="studio-footer" data-dev-indicator={process.env.NODE_ENV === "development" || undefined}>
        {footerStatus}
        <div className="studio-footer-inner">
          <button
            ref={previewButton}
            className="studio-mobile-card"
            disabled={submitting}
            aria-haspopup={drawerPreview ? "dialog" : undefined}
            type="button"
            aria-expanded={previewOpen}
            aria-controls={cardId}
            onClick={() => setPreviewOpen(!previewOpen)}
          >
            {drawerPreview ? <>Prévia{issues.length > 0 && <span> · {issues.length} {issues.length === 1 ? "pendência" : "pendências"}</span>}</> : previewOpen ? "Voltar ao ato" : cardTitle}
          </button>
          <div className="studio-actions">
            {street && !currentStepErrors.length && <p className="v5-hint">
              {guided ? steps[stepIndex]?.label : "Criação rápida"}
            </p>}
            {currentStepErrors.length > 0 && !(street && nextAction && !nextAction.disabled) && (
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
              {street && guided && stepIndex > 0 ? "◂ Voltar" : previousAction || (guided && stepIndex > 0) ? "Voltar" : "Cancelar"}
            </button>
            <button
              className="studio-next"
              type="button"
              disabled={
                submitting ||
                nextAction?.disabled ||
                (guided && !last && currentStepErrors.length > 0 && !(street && nextAction)) ||
                ((!guided || last) && !canSubmit)
              }
              {...(street && guided && last ? {
                "data-seal": true,
                onPointerDown: (event) => {
                  if (!event.isPrimary || event.button !== 0) return;
                  cancelSeal();
                  sealedByHold.current = false;
                  const button = event.currentTarget;
                  sealTimer.current = window.setTimeout(() => {
                    if (button.disabled || !button.isConnected) return;
                    sealedByHold.current = true;
                    button.click();
                  }, 550);
                },
                onPointerUp: cancelSeal,
                onPointerCancel: cancelSeal,
                onPointerLeave: cancelSeal,
                onBlur: cancelSeal,
              } : {})}
              onClick={event => {
                if (event.detail && sealedByHold.current) return;
                next();
              }}
            >
              {submitting
                ? "Criando…"
                : guided && !last
                  ? nextAction?.label ?? nextLabel ?? (street ? "Próximo ato ▸▸▸" : "Próximo ato")
                  : street ? submitLabel + " ▸▸▸" : submitLabel}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
