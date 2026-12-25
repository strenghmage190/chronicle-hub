"use client";

import { Compass, Leaf, Network, Shield } from "lucide-react";
import { useState } from "react";
import { PreviewFrame, TraceArrow } from "./PreviewFrame";
import styles from "./preview.module.css";

const STAGES = [
  {
    step: "01",
    tone: "sheets",
    title: "Crie seu personagem",
    description: "Escolha Assimilação, Etmos, Beyonders, Vampiro V5 ou V20, Ordem Paranormal ou Sistema Livre.",
    icon: Leaf,
    accent: "text-lime-200",
    image: "/landing/screenshots/06-assimilacao.webp",
    cardTag: "Assimilação · Ficha de Lia Semente",
    cardDetail: "Saúde, mutações e o equilíbrio entre Determinação e Assimilação.",
  },
  {
    step: "02",
    tone: "map",
    title: "Trace o mapa da campanha",
    description:
      "Marque territórios, ligue personagens a facções e revele pistas conforme o grupo explora o mapa.",
    icon: Compass,
    accent: "text-sky-200",
    image: "/landing/screenshots/03-territory-map.png",
    cardTag: "Mapa & Névoa de Guerra",
    cardDetail: "Zonas de domínio, pins e visibilidade controlada por papel.",
  },
  {
    step: "03",
    tone: "session",
    title: "Conduza a sessão ao vivo",
    description:
      "Acompanhe a iniciativa e as rolagens pelo Escudo do Mestre. Registre os acontecimentos no Diário.",
    icon: Shield,
    accent: "text-amber-300",
    image: "/landing/screenshots/02-session-dashboard.png",
    cardTag: "Escudo do Mestre · Ao vivo",
    cardDetail: "Iniciativa, dados compartilhados e Spotlight em tempo real.",
  },
];

export function ScrollytellingSection() {
  const [activeStage, setActiveStage] = useState(0);
  const current = STAGES[activeStage];

  return (
    <section
      id="jornada"
      data-tone={current.tone}
      className={`${styles.surface} mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20`}
    >
      <div className="flex items-center gap-2 text-sm text-zinc-300">
        <Network size={16} aria-hidden className="text-[#e4b96d]" />
        Da primeira sessão ao arco final
      </div>
      <h2 className="landing-heading mt-4 mb-10 max-w-2xl text-3xl font-semibold tracking-tight text-balance text-white sm:text-4xl">
        Uma estrutura que acompanha o ritmo da sua história.
      </h2>

      <div className="grid items-center gap-10 lg:grid-cols-12">
        <ol className={`${styles.steps} divide-y divide-white/10 lg:col-span-5`}>
          {STAGES.map((stage, index) => {
            const Icon = stage.icon;
            const active = index === activeStage;
            const label = (
              <>
                <span
                  className={`flex items-center gap-2 text-xs font-semibold tracking-widest uppercase ${stage.accent}`}
                >
                  <Icon size={16} aria-hidden /> Etapa {stage.step}
                </span>
                <span className="landing-heading mt-2 block text-xl font-semibold text-white">
                  {stage.title}
                </span>
              </>
            );
            return (
              <li key={stage.step} className="relative py-5 lg:pl-5">
                <h3>
                  <span className="lg:hidden">{label}</span>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => setActiveStage(index)}
                    className={`${styles.step} w-full text-left after:absolute after:inset-0`}
                  >
                    <span>{label}</span>
                    <TraceArrow />
                  </button>
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-300">{stage.description}</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={stage.image}
                  alt={stage.cardTag}
                  loading="lazy"
                  decoding="async"
                  className="mt-4 aspect-[16/10] w-full rounded-md object-cover object-top lg:hidden"
                />
              </li>
            );
          })}
        </ol>

        <PreviewFrame className="relative hidden lg:col-span-7 lg:block">
          <figure>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={current.step}
              src={current.image}
              alt={current.cardTag}
              loading="lazy"
              decoding="async"
              className="aspect-[16/10] w-full object-cover object-top"
            />
            <figcaption aria-live="polite" className="border-t border-white/10 px-5 py-4 text-sm text-zinc-300">
              <strong className={`mb-1 block ${current.accent}`}>{current.cardTag}</strong>
              {current.cardDetail}
            </figcaption>
          </figure>
        </PreviewFrame>
      </div>
    </section>
  );
}
