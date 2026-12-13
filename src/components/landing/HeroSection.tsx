"use client";

import { ArrowRight, Compass } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { worlds, worldStyle } from "@/components/worlds/Worlds";
import styles from "@/components/worlds/worlds.module.css";
import { CAMPAIGN_SYSTEMS, getSystemMeta } from "@/lib/systems/catalog";
import type { CampaignSystem } from "@/lib/systems/types";

const examples = {
  beyonders: ["Leonor Vale", "Caminho", "Vidente", "Sequência", "9"],
  assimilacao: ["Raul Prado", "Antes do Colapso", "Socorrista", "Refúgio", "Estação Sul"],
  etmos: ["Bia Luz", "Palavra", "Ar", "Partícula", "AER"],
  ordem_paranormal: ["Sofia Reis", "Classe", "Especialista", "NEX", "15%"],
  vtm_v5: ["Helena Alves", "Clã", "Toreador", "Fome", "2"],
  vtm_v20: ["Tomás Leal", "Clã", "Ventrue", "Geração", "10ª"],
  generic: ["Íris", "Ofício", "Cartógrafa", "Destino", "Ilhas de Sal"],
} satisfies Record<CampaignSystem, string[]>;

export function HeroSection() {
  const { user } = useAuth();
  const [id, setId] = useState<CampaignSystem>("beyonders");
  const { Icon } = worlds[id];
  const [name, firstLabel, first, secondLabel, second] = examples[id];

  return (
    <section className={styles.hero} style={worldStyle(id)}>
      <div key={id} aria-hidden className={styles.scene}>
        {id === "generic" && <Compass className={styles.dial} strokeWidth={1} />}
      </div>
      <div className="relative mx-auto flex max-w-6xl flex-col gap-10 px-4 py-12 sm:px-6 lg:gap-16 lg:py-20">
        <div className="grid items-end gap-10 md:grid-cols-[3fr_2fr]">
          <div>
            <h1 className="font-display max-w-xl text-[clamp(2.75rem,6vw,5.5rem)] leading-[1.04] tracking-tight text-balance">
              Cada mundo merece <em className="text-[var(--ink)]">sua própria pele.</em>
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-zinc-200">
              Reúna fichas, mapas e rolagens em uma só mesa de RPG. Escolha um sistema e veja como a ficha muda.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link className={styles.action} href={user ? "/campaigns" : "/register"}>
                {user ? "Abrir minhas campanhas" : "Criar minha primeira mesa"} <ArrowRight size={18} />
              </Link>
              <Link className="inline-flex min-h-11 items-center underline underline-offset-4" href="#recursos">
                Ver recursos
              </Link>
            </div>
          </div>
          <div className={styles.sheet} aria-live="polite" aria-atomic="true">
            <div className="flex items-center justify-between gap-2 text-xs tracking-widest uppercase text-[var(--ink)]">
              Ficha de exemplo · {getSystemMeta(id).shortName} <Icon size={22} />
            </div>
            <p className="font-display my-3 text-3xl">{name}</p>
            <dl className="grid grid-cols-2 gap-3 border-t border-white/25 pt-3">
              <div>
                <dt>{firstLabel}</dt>
                <dd>{first}</dd>
              </div>
              <div>
                <dt>{secondLabel}</dt>
                <dd>{second}</dd>
              </div>
            </dl>
          </div>
        </div>
        <div className={styles.tabs} role="group" aria-label="Escolha o sistema da prévia">
          {CAMPAIGN_SYSTEMS.map((system) => {
            const SymbolIcon = worlds[system.id].Icon;
            return (
              <button
                type="button"
                key={system.id}
                aria-pressed={id === system.id}
                onClick={() => setId(system.id)}
              >
                <SymbolIcon size={17} aria-hidden /> {system.shortName}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
