import Image from "next/image";
import { ArrowDown } from "lucide-react";
import { LandingCta } from "./LandingCta";
import { MoltenInk } from "./MoltenInk";

export function HeroSection() {
  return (
    <section className="molten-hero" aria-labelledby="landing-title">
      <Image
        src="/images/themes/victorian-occult.jpg"
        alt=""
        fill
        priority
        sizes="100vw"
        className="molten-hero-backdrop"
      />
      <MoltenInk />
      <div id="manifesto" className="molten-wrap molten-hero-content">
        <h1 id="landing-title" className="font-display">Toda crônica<br />deixa marcas.</h1>
        <p>Fichas, dados e segredos do seu mundo em uma mesa de RPG online. Do primeiro personagem à última sessão.</p>
        <div className="molten-hero-actions">
          <LandingCta />
          <a href="#recursos" className="molten-action btn-ghost-glass">
            Explorar a mesa <ArrowDown size={16} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  );
}
