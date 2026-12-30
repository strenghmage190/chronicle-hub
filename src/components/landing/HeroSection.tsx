"use client";

import { ArrowRight, Compass, Pause, Play } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { worlds, worldStyle } from "@/components/worlds/Worlds";
import styles from "@/components/worlds/worlds.module.css";
import { CAMPAIGN_SYSTEMS } from "@/lib/systems/catalog";
import type { CampaignSystem } from "@/lib/systems/types";

import { ExampleSheet } from "./ExampleSheet";

export function HeroSection() {
  const { user } = useAuth();
  const [id, setId] = useState<CampaignSystem>("beyonders");
  const [previous, setPrevious] = useState<CampaignSystem | null>(null);
  const [chosen, setChosen] = useState<CampaignSystem>();
  const [manual, setManual] = useState(false);
  const [visible, setVisible] = useState(false);
  const hero = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = hero.current;
    if (!element) return;
    let inView = true;
    const sync = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(element);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  function select(next: CampaignSystem) {
    if (next === id) return;
    setPrevious(id);
    setId(next);
  }

  function advance() {
    const index = CAMPAIGN_SYSTEMS.findIndex((system) => system.id === id);
    select(CAMPAIGN_SYSTEMS[(index + 1) % CAMPAIGN_SYSTEMS.length].id);
  }

  return (
    <section ref={hero} className={styles.hero} style={worldStyle(id)} data-paused={manual || !visible}>
      {[previous, id].map(
        (world) =>
          world && (
            <div
              key={world}
              aria-hidden
              className={styles.layer}
              style={worldStyle(world)}
              data-current={world === id}
              onAnimationEnd={(event) => {
                if (event.target === event.currentTarget && world === previous) setPrevious(null);
              }}
            >
              <div className={styles.scene}>
                {world === "generic" && <Compass className={styles.dial} strokeWidth={1} />}
              </div>
              <div className={styles.particles} data-world={world} />
            </div>
          ),
      )}
      <div className="relative mx-auto grid max-w-6xl items-end gap-5 px-4 py-7 sm:px-6 md:grid-cols-[3fr_2fr] md:gap-10 md:py-12 lg:gap-y-16 lg:py-20">
        <div className="contents">
          <div>
            <h1 className="font-display max-w-xl text-[clamp(2.75rem,6vw,5.5rem)] leading-[1.04] tracking-tight text-balance">
              Cada mundo merece <em className="text-[var(--ink)]">sua própria pele.</em>
            </h1>
            <p className="mt-4 max-w-md text-base leading-relaxed md:mt-6 md:text-lg text-zinc-200">
              Reúna fichas, mapas e rolagens em uma só mesa de RPG. Escolha um sistema e veja como a ficha muda.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 md:mt-8 md:gap-y-5">
              <Link className={styles.action} href={user ? "/campaigns" : "/register"}>
                {user ? "Abrir minhas campanhas" : "Criar minha primeira mesa"} <ArrowRight size={18} />
              </Link>
              <Link className="inline-flex min-h-11 items-center underline underline-offset-4" href="#recursos">
                Ver recursos
              </Link>
              <Link className="inline-flex min-h-11 items-center underline underline-offset-4" prefetch={false} href={chosen ? "/tutorial?system=" + chosen : "/tutorial"}>
                Experimentar uma sessão
              </Link>
            </div>
          </div>
          <div className="order-last min-w-0 md:order-none"><ExampleSheet id={id} /></div>
        </div>
        <div className={styles.tabs} role="group" aria-label="Escolha o sistema da prévia">
          {CAMPAIGN_SYSTEMS.map((system) => {
            const SymbolIcon = worlds[system.id].Icon;
            return (
              <button
                type="button"
                key={system.id}
                aria-pressed={id === system.id}
                onClick={() => {
                  setChosen(system.id);
                  setManual(true);
                  select(system.id);
                }}
              >
                {id === system.id && <span aria-hidden className={styles.clock} onAnimationEnd={advance} />}
                <SymbolIcon size={17} aria-hidden /> {system.shortName}
              </button>
            );
          })}
          <button
            type="button"
            className={styles.play}
            aria-label={manual ? "Retomar troca automática" : "Pausar troca automática"}
            onClick={() => setManual(!manual)}
          >
            {manual ? <Play size={17} /> : <Pause size={17} />}
          </button>
        </div>
      </div>
    </section>
  );
}
