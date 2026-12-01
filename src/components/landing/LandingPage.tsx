"use client";

import { FinalCtaFooter } from "./FinalCtaFooter";
import { HeroSection } from "./HeroSection";
import { InteractiveShowcaseSection } from "./InteractiveShowcaseSection";
import { LandingNavbar } from "./LandingNavbar";
import { ManifestoSection } from "./ManifestoSection";
import { ScrollytellingSection } from "./ScrollytellingSection";
import { UseCasesSection } from "./UseCasesSection";

export function LandingPage() {
  return (
    <div className="landing-obsidian-canvas relative min-h-screen overflow-x-clip text-[#F3EDE2]">
      <div
        aria-hidden="true"
        className="landing-film-grain pointer-events-none fixed inset-0 z-40 opacity-[0.045] mix-blend-overlay"
      />
      <LandingNavbar />
      <main>
        <HeroSection />
        <InteractiveShowcaseSection />
        <UseCasesSection />
        <ManifestoSection />
        <ScrollytellingSection />
      </main>
      <FinalCtaFooter />
    </div>
  );
}
