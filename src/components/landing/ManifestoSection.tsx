"use client";

import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";
import { OrnamentDivider } from "@/components/rpg";

const MANIFESTO_TOKENS = [
  { text: "Narrar", accent: true },
  { text: "uma", accent: false },
  { text: "crônica", accent: false },
  { text: "exige", accent: false },
  { text: "presença.", accent: true },
  { text: "Sem", accent: false },
  { text: "quebrar", accent: false },
  { text: "a", accent: false },
  { text: "imersão", accent: false },
  { text: "em", accent: false },
  { text: "planilhas", accent: false },
  { text: "espalhadas,", accent: false },
  { text: "sem", accent: false },
  { text: "spoilers", accent: true },
  { text: "acidentais", accent: true },
  { text: "na", accent: false },
  { text: "tela", accent: false },
  { text: "e", accent: false },
  { text: "com", accent: false },
  { text: "cada", accent: false },
  { text: "ficha,", accent: false },
  { text: "mapa", accent: false },
  { text: "e", accent: false },
  { text: "segredo", accent: true },
  { text: "vivo", accent: false },
  { text: "no", accent: false },
  { text: "mesmo", accent: false },
  { text: "grimório.", accent: true },
];

function RevealWord({
  word,
  accent,
  progress,
  range,
}: {
  word: string;
  accent: boolean;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.16, 1]);

  return (
    <motion.span
      style={{ opacity }}
      className={`mr-[0.26em] inline-block ${accent ? "text-[#d4a359]" : "text-[#F3EDE2]"}`}
    >
      {word}
    </motion.span>
  );
}

export function ManifestoSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 0.8", "end 0.55"],
  });

  return (
    <section
      ref={sectionRef}
      id="manifesto"
      className="relative bg-[#0E0D11] py-24 sm:py-36"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <OrnamentDivider className="mb-12" />

        <span className="font-mono text-xs tracking-wider text-[#978c7a] uppercase">
          Para Mestres & Jogadores
        </span>

        <p className="font-display mt-6 text-3xl leading-[1.22] font-medium tracking-tight sm:text-5xl">
          {MANIFESTO_TOKENS.map((token, idx) => {
            const start = idx / MANIFESTO_TOKENS.length;
            const end = Math.min(1, start + 1.4 / MANIFESTO_TOKENS.length);
            return (
              <RevealWord
                key={`${token.text}-${idx}`}
                word={token.text}
                accent={token.accent}
                progress={scrollYProgress}
                range={[start, end]}
              />
            );
          })}
        </p>

        <OrnamentDivider className="mt-12" />
      </div>
    </section>
  );
}
