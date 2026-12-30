import Link from "next/link";

export const metadata = { title: "Página não encontrada · Chronicle Hub" };

export default function NotFound() {
  return (
    <main className="landing-dot-grid grid min-h-dvh place-items-center bg-[var(--bg-base)] px-6 text-center text-[var(--text-primary)]">
      <div>
        <p className="text-sm tracking-widest text-[var(--accent-muted)]">Chronicle Hub · 404</p>
        <h1 className="mt-4 font-display text-4xl">Página não encontrada</h1>
        <p className="mt-3 text-sm text-[var(--text-secondary)]">Confira o endereço ou volte para o início.</p>
        <Link className="btn-accent mt-6 inline-flex min-h-11 items-center px-5" href="/">Voltar ao início</Link>
      </div>
    </main>
  );
}
