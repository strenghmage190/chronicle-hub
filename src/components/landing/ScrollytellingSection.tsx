"use client";

import { motion } from "framer-motion";

const WORKFLOW_STEPS = [
  {
    step: "01",
    label: "PREPARAÇÃO",
    title: "Monte a ficha e o sistema em segundos",
    description:
      "Escolha Vampiro V5, V20, Ordem Paranormal ou Genérico. Cada campanha aplica o tema visual e as regras certas automaticamente.",
  },
  {
    step: "02",
    label: "MUNDO & SIGILO",
    title: "Desenhe territórios e segredos na wiki",
    description:
      "Pinte áreas de Névoa de Guerra no mapa escuro e conecte NPCs e facções no grafo — mantendo notas do Mestre ocultas dos jogadores.",
  },
  {
    step: "03",
    label: "SESSÃO AO VIVO",
    title: "Conduza a mesa sem trocar de aba",
    description:
      "Controle iniciativa, ajuste dano ou Fome com um clique no Escudo do Mestre, role dados compartilhados e registre tudo no Diário.",
  },
];

export function ScrollytellingSection() {
  return (
    <section id="jornada" className="relative py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <span className="font-mono text-xs tracking-wider text-[#D4A359] uppercase">
            Fluxo da Crônica
          </span>
          <h2 className="font-display mt-3 text-3xl font-semibold tracking-tight text-[#F3EDE2] sm:text-4xl">
            Do primeiro personagem ao arco final.
          </h2>
        </div>

        <div className="mt-14 grid divide-y divide-[#F3EDE2]/[0.08] border-y border-[#F3EDE2]/[0.08] md:grid-cols-3 md:divide-x md:divide-y-0">
          {WORKFLOW_STEPS.map((item, idx) => (
            <motion.div
              key={item.step}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="flex flex-col justify-between p-7 transition-colors hover:bg-[#141210]/70 sm:p-8"
            >
              <div>
                <div className="flex items-center justify-between font-mono text-xs">
                  <span className="text-[#D4A359]">{item.step}</span>
                  <span className="text-[#A89F91]">{item.label}</span>
                </div>
                <h3 className="font-display mt-6 text-xl font-semibold text-[#F3EDE2]">{item.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#A89F91]">{item.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
