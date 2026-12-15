import { Cover, worlds, worldStyle } from "@/components/worlds/Worlds";
import { getSystemMeta } from "@/lib/systems/catalog";
import type { CampaignSystem } from "@/lib/systems/types";

const SYSTEMS: { id: CampaignSystem; title?: string; description: string }[] = [
  { id: "assimilacao", title: "Assimilação RPG", description: "Acompanhe a saúde e o cabo de guerra entre Determinação e Assimilação." },
  { id: "etmos", title: "Etmos RPG", description: "Combine partículas no grimório para dar forma às palavras mágicas de Brasilis." },
  { id: "beyonders", description: "Escolha um Caminho e registre a digestão de cada poção ao avançar pelas Sequências." },
  { id: "vtm_v5", title: "Vampiro V5 e V20", description: "Controle a Fome na V5 ou a Reserva de Sangue na V20 enquanto a noite avança." },
  { id: "ordem_paranormal", description: "Reúna pistas, consulte rituais e acompanhe a Sanidade e o NEX dos agentes." },
  { id: "generic", description: "Monte a ficha com as regras da sua mesa e registre territórios, aliados e facções." },
];

export function UseCasesSection() {
  return (
    <section id="casos-de-uso" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
      <h2 className="landing-heading text-center text-3xl font-semibold tracking-tight text-balance text-white sm:text-5xl">
        Feito para quem narra <span className="landing-gold-text">mundos próprios</span>
      </h2>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {SYSTEMS.map(({ id, title, description }) => {
          const { Icon } = worlds[id];
          return (
            <article
              key={id}
              style={worldStyle(id)}
              className="landing-world relative isolate flex min-h-72 flex-col justify-end overflow-hidden rounded-lg border border-white/10 p-5"
            >
              <div className="absolute inset-0 -z-20" aria-hidden>
                <Cover id={id} />
              </div>
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#090a0d] via-[#090a0d]/80 via-35% to-transparent to-80%" />
              <h3 className="font-display flex items-center gap-2 text-2xl text-white">
                <Icon size={21} className="shrink-0 text-[var(--ink)]" aria-hidden />
                {title ?? getSystemMeta(id).shortName}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-200">{description}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
