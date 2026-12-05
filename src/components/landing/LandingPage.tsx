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
    <div className="landing-dot-grid min-h-screen overflow-x-clip text-slate-100">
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
