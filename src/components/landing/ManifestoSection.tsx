"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { Compass, Dices, EyeOff, Flame } from "lucide-react";
import { useRef } from "react";

interface ManifestoLineProps {
  children: React.ReactNode;
}

function ManifestoLine({ children }: ManifestoLineProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.88", "center 0.5"],
  });

  const opacity = useTransform(scrollYProgress, [0, 1], [0.16, 1]);
  const blurValue = useTransform(scrollYProgress, [0, 1], [10, 0]);
  const filter = useTransform(blurValue, (v) => `blur(${v}px)`);
  const y = useTransform(scrollYProgress, [0, 1], [20, 0]);

  return (
    <motion.div ref={ref} style={{ opacity, filter, y }} className="will-change-transform">
      {children}
    </motion.div>
  );
}

export function ManifestoSection() {
  return (
    <section id="manifesto" className="relative bg-black text-white">
      {/* Transição suave de #0B111B -> #000000 */}
      <div
        aria-hidden="true"
        className="pointer-events-none h-28 w-full bg-gradient-to-b from-[#0B111B] to-black"
      />

      <div className="mx-auto flex max-w-4xl flex-col gap-20 px-4 py-24 text-center sm:gap-28 sm:px-6 sm:py-32">
        <ManifestoLine>
          <p className="font-display text-3xl leading-snug font-medium tracking-tight text-white/95 sm:text-5xl sm:leading-tight">
            Menos tempo procurando regras em{" "}
            <span className="font-editorial-italic text-[#E6C488]">abas perdidas</span>.
          </p>
        </ManifestoLine>

        <ManifestoLine>
          <p className="font-display text-3xl leading-snug font-medium tracking-tight text-white/95 sm:text-5xl sm:leading-tight">
            Mais <Flame className="mx-1 inline h-7 w-7 text-rose-400 sm:h-9 sm:w-9" /> tensão na cena, quando cada{" "}
            <span className="font-editorial-italic text-rose-300">rolagem</span>{" "}
            <Dices className="mx-1 inline h-7 w-7 text-amber-300 sm:h-9 sm:w-9" /> muda o destino.
          </p>
        </ManifestoLine>

        <ManifestoLine>
          <p className="font-display text-3xl leading-snug font-medium tracking-tight text-white/95 sm:text-5xl sm:leading-tight">
            Segredos que permanecem ocultos{" "}
            <EyeOff className="mx-1 inline h-7 w-7 text-slate-400 sm:h-9 sm:w-9" /> até o grupo cruzar a{" "}
            <span className="font-editorial-italic text-emerald-300">névoa</span>{" "}
            <Compass className="mx-1 inline h-7 w-7 text-emerald-400 sm:h-9 sm:w-9" /> certa.
          </p>
        </ManifestoLine>

        <ManifestoLine>
          <p className="font-display text-3xl leading-snug font-medium tracking-tight text-white/95 sm:text-5xl sm:leading-tight">
            Uma crônica viva, construída{" "}
            <span className="font-editorial-italic text-[#E6C488]">em tempo real</span> por toda a mesa.
          </p>
        </ManifestoLine>
      </div>

      {/* Transição suave de #000000 -> #0B111B */}
      <div
        aria-hidden="true"
        className="pointer-events-none h-28 w-full bg-gradient-to-b from-black to-[#0B111B]"
      />
    </section>
  );
}
