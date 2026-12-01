"use client";

import { motion } from "framer-motion";

const SYSTEMS = [
  {
    index: "01",
    system: "Vampiro V5 & V20",
    themeLabel: "Tema Carmesim Gótico",
    description: "Fome, Ressonância, Disciplinas e disputa de territórios da Camarilla em fichas rápidas.",
    image: "/landing/assets/card-vampire.png",
  },
  {
    index: "02",
    system: "Ordem Paranormal",
    themeLabel: "Tema Terminal Ecdise",
    description: "NEX, Sanidade, rituais e dossiês de investigação integrados ao Arquivo-Ecdise.",
    image: "/landing/assets/card-paranormal.png",
  },
  {
    index: "03",
    system: "Mundos Próprios",
    themeLabel: "Tema Obsidian",
    description: "Ficha genérica flexível, cartografia com Névoa de Guerra e grafo livre de facções.",
    image: "/landing/assets/card-worldbuilding.png",
  },
];

export function UseCasesSection() {
  return (
    <section id="casos-de-uso" className="relative border-t border-[#F3EDE2]/[0.08] py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <span className="font-mono text-xs tracking-wider text-[#D4A359] uppercase">
            Multi-Sistema por Natureza
          </span>
          <h2 className="font-display mt-3 text-3xl font-semibold tracking-tight text-[#F3EDE2] sm:text-4xl">
            Cada campanha escolhe seu próprio clima, regras e nível de sigilo.
          </h2>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {SYSTEMS.map((item, i) => (
            <motion.article
              key={item.index}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.45, delay: i * 0.08 }}
              className="group flex flex-col overflow-hidden rounded-2xl border border-[#F3EDE2]/[0.08] bg-[#141210]"
            >
              <div className="relative aspect-[3/4] overflow-hidden border-b border-[#F3EDE2]/[0.08]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image}
                  alt={item.system}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#141210] via-transparent to-transparent"
                />
                <span className="absolute top-4 left-4 rounded-full border border-[#F3EDE2]/15 bg-[#0C0B0A]/80 px-3 py-1 font-mono text-[11px] text-[#E6C488] backdrop-blur-md">
                  {item.index} · {item.themeLabel}
                </span>
              </div>

              <div className="p-6">
                <h3 className="font-display text-xl font-semibold text-[#F3EDE2]">{item.system}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A89F91]">{item.description}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
