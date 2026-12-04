import Link from "next/link";
import { Compass } from "lucide-react";
import { LandingCta } from "./LandingCta";

export function FinalCtaFooter() {
  return (
    <footer className="molten-footer">
      <div className="molten-wrap">
        <div className="molten-footer-cta">
          <h2 className="font-display">Marque a próxima sessão.</h2>
          <LandingCta />
        </div>
        <div className="molten-footer-links">
          <Link href="/" className="molten-brand">
            <Compass size={22} aria-hidden="true" />
            <span className="font-display">Chronicle Hub</span>
          </Link>
          <nav aria-label="Rodapé">
            <a href="#recursos">Ver a mesa</a>
            <a href="#sistemas">Sistemas</a>
            <Link href="/login">Entrar</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
