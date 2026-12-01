"use client";

import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useRef } from "react";

const MANIFESTO_TOKENS = [
  { text: "Menos", accent: false },
  { text: "tempo", accent: false },
  { text: "procurando", accent: false },
  { text: "regras", accent: false },
  { text: "em", accent: false },
  { text: "abas", accent: true },
  { text: "perdidas.", accent: true },
  { text: "Mais", accent: false },
  { text: "ritmo", accent: false },
  { text: "de", accent: false },
  { text: "mesa,", accent: false },
  { text: "segredos", accent: true },
  { text: "protegidos", accent: true },
  { text: "pela", accent: false },
  { text: "névoa", accent: false },
  { text: "e", accent: false },
  { text: "uma", accent: false },
  { text: "crônica", accent: true },
  { text: "viva", accent: true },
  { text: "construída", accent: false },
  { text: "em", accent: false },
  { text: "tempo", accent: false },
  { text: "real", accent: false },
  { text: "por", accent: false },
  { text: "todo", accent: false },
  { text: "o", accent: false },
  { text: "grupo.", accent: false },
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
      className={`mr-[0.26em] inline-block ${accent ? "text-[#D4A359]" : "text-[#F3EDE2]"}`}
    >
      {word}
    </motion.span>
  );
}

export function ManifestoSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start 0.78", "end 0.55"],
  });

  return (
    <section
      ref={sectionRef}
      id="manifesto"
      className="relative border-y border-[#F3EDE2]/[0.08] bg-[#12100E] py-28 sm:py-40"
    >
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <span className="font-mono text-xs tracking-wider text-[#A89F91] uppercase">
          Por que o Chronicle Hub existe
        </span>

        <p className="font-display mt-8 text-3xl leading-[1.22] font-medium tracking-tight sm:text-5xl">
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
      </div>
    </section>
  );
}
