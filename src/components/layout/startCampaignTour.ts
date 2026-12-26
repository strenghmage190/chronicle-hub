import { driver, type DriveStep } from "driver.js";
import "driver.js/dist/driver.css";
import "./campaign-tour.css";
import { campaignTourSteps } from "./campaignTourSteps";

export function startCampaignTour(mobile: boolean, storyteller: boolean, finish: () => void) {
  const shell = document.querySelector<HTMLElement>("[data-campaign-shell]");
  if (!shell || document.querySelector('dialog[open], [aria-modal="true"]')) return;
  const steps: DriveStep[] = [];
  for (const { target, title, description } of campaignTourSteps(mobile, storyteller)) {
    const element = Array.from(shell.querySelectorAll<HTMLElement>(`[data-tour="${target}"]`))
      .find(node => node.getClientRects().length && getComputedStyle(node).visibility !== "hidden");
    if (!element) continue;
    steps.push({
      element,
      popover: { title, description, side: mobile ? (target === "search" ? "bottom" : "top") : "right" },
    });
  }
  if (!steps.length) return;
  const styles = getComputedStyle(shell);
  const tour = driver({
    steps,
    popoverClass: "campaign-tour",
    showProgress: true,
    progressText: "{{current}} de {{total}}",
    nextBtnText: "Próximo",
    prevBtnText: "Voltar",
    doneBtnText: "Concluir",
    closeBtnLabel: "Pular tour",
    animate: !matchMedia("(prefers-reduced-motion: reduce)").matches &&
      !shell.closest('[data-fx="off"],[data-night-still]'),
    duration: 180,
    overlayOpacity: 0.7,
    stagePadding: 4,
    stageRadius: 8,
    skipMissingElement: true,
    onPopoverRender({ wrapper, closeButton }) {
      closeButton.textContent = "Pular";
      // Driver mounts outside the campaign's themed subtree.
      for (const name of ["--bg-surface", "--text-primary", "--text-secondary", "--accent", "--accent-foreground", "--border", "--radius-control", "--radius-card"]) {
        wrapper.style.setProperty(name, styles.getPropertyValue(name));
      }
    },
    onHighlightStarted(element) {
      element?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
    },
    onInteraction(_element, _step, { region, event }) {
      if (region !== "element") return;
      event.preventDefault();
      if (event.type === "click") tour.moveNext();
      return false;
    },
    onDestroyed: finish,
  });
  tour.drive();
  return () => tour.destroy();
}
