export function ManifestoSection() {
  return (
    <section
      id="manifesto"
      aria-labelledby="manifesto-title"
      className="border-y border-white/10 bg-white/[0.025] px-5 py-12 text-center sm:py-16"
    >
      <h2 id="manifesto-title" className="text-xs font-semibold uppercase tracking-[0.25em] text-[#e4b96d]">
        Manifesto
      </h2>
      <p className="font-display mx-auto mt-4 max-w-3xl text-3xl leading-tight text-balance text-white sm:text-4xl">
        Uma crônica viva, construída <em className="text-[#e4b96d]">em tempo real</em> por toda a mesa.
      </p>
      <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-balance text-zinc-300">
        As regras ficam à mão. Cada rolagem pode mudar a cena. E os segredos só chegam aos jogadores
        quando a história pede.
      </p>
    </section>
  );
}
