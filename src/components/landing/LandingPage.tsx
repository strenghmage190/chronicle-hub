import { BookOpen, Compass, UsersRound } from "lucide-react";
import { CAMPAIGN_SYSTEMS } from "@/lib/systems/catalog";
import { FinalCtaFooter } from "./FinalCtaFooter";
import { HeroSection } from "./HeroSection";
import { InteractiveShowcaseSection } from "./InteractiveShowcaseSection";
import { LandingNavbar } from "./LandingNavbar";
import "./molten-landing.css";

const journey = [
  { Icon: Compass, title: "Crie a campanha", text: "Escolha o sistema e convide o grupo." },
  { Icon: BookOpen, title: "Prepare o mundo", text: "Organize NPCs, facções e territórios na wiki e no mapa." },
  { Icon: UsersRound, title: "Conduza a sessão", text: "Acompanhe fichas e rolagens ao vivo no Escudo do Mestre." },
];

export function LandingPage() {
  return (
    <div className="molten-landing" data-theme="victorian-occult">
      <a href="#conteudo" className="molten-skip">Pular para o conteúdo</a>
      <LandingNavbar />
      <main id="conteudo">
        <HeroSection />
        <InteractiveShowcaseSection />
        <section id="sistemas" className="molten-systems" aria-labelledby="systems-title">
          <div id="casos-de-uso" className="molten-wrap molten-systems-inner">
            <h2 id="systems-title" className="font-display">Cada mesa,<br />suas regras.</h2>
            <ul className="molten-system-list">
              {CAMPAIGN_SYSTEMS.map(({ id, shortName }) => <li key={id}>{shortName}</li>)}
            </ul>
          </div>
        </section>
        <section id="jornada" className="molten-wrap molten-journey" aria-labelledby="journey-title">
          <h2 id="journey-title" className="font-display">Da preparação à mesa.</h2>
          <ol>
            {journey.map(({ Icon, title, text }) => (
              <li key={title}>
                <Icon size={25} aria-hidden="true" />
                <h3 className="font-display">{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>
      <FinalCtaFooter />
    </div>
  );
}
