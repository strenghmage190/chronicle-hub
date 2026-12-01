"use client";

import { FinalCtaFooter } from "./FinalCtaFooter";
import { FogOfWarDemoSection } from "./FogOfWarDemoSection";
import { HeroSection } from "./HeroSection";
import { InteractiveShowcaseSection } from "./InteractiveShowcaseSection";
import { LandingNavbar } from "./LandingNavbar";
import { ManifestoSection } from "./ManifestoSection";
import { ThemeShowcaseSection } from "./ThemeShowcaseSection";

export function LandingPage() {
  return (
    <div data-theme="obsidian" className="relative min-h-screen overflow-x-clip bg-[#111014] text-[#F3EDE2]">
      <div className="atmo-grain pointer-events-none fixed inset-0 z-40" aria-hidden="true" />
      <LandingNavbar />
      <main>
        <HeroSection />
        <InteractiveShowcaseSection />
        <FogOfWarDemoSection />
        <ThemeShowcaseSection />
        <ManifestoSection />
      </main>
      <FinalCtaFooter />
    </div>
  );
}
