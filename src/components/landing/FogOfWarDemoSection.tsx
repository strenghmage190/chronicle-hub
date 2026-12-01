"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CloudFog, Eye, EyeOff, Lock, MapPin, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { RpgPanel } from "@/components/rpg";

export function FogOfWarDemoSection() {
  const [role, setRole] = useState<"gm" | "player">("gm");
  const isGm = role === "gm";

  return (
    <section id="nevoa" className="relative border-t border-[rgba(212,163,89,0.14)] py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="font-mono text-xs tracking-wider text-[#d4a359] uppercase">
              Diferencial Blindado no Firestore
            </span>
            <h2 className="font-display mt-3 text-3xl font-semibold tracking-tight text-[#F3EDE2] sm:text-5xl">
              Névoa de Guerra real, sem spoilers acidentais.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#C4BAA8] sm:text-base">
              Alterne a visão abaixo para ver como o Chronicle Hub protege segredos de NPCs e pinos do mapa — o
              bloqueio é garantido direto nas regras do banco de dados.
            </p>
          </div>

          {/* Toggle Visão do Mestre <-> Visão do Jogador */}
          <div
            className="inline-flex shrink-0 rounded-full border border-[rgba(212,163,89,0.28)] bg-[#1a171c] p-1"
            role="group"
            aria-label="Alternar visão da Névoa de Guerra"
          >
            <button
              type="button"
              onClick={() => setRole("gm")}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                isGm
                  ? "bg-[#d4a359] text-[#1a1308] shadow-sm"
                  : "text-[#C4BAA8] hover:text-[#F3EDE2]"
              }`}
            >
              <Eye className="h-4 w-4" />
              Visão do Mestre
            </button>
            <button
              type="button"
              onClick={() => setRole("player")}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition sm:text-sm ${
                !isGm
                  ? "bg-[#d4a359] text-[#1a1308] shadow-sm"
                  : "text-[#C4BAA8] hover:text-[#F3EDE2]"
              }`}
            >
              <CloudFog className="h-4 w-4" />
              Visão do Jogador
            </button>
          </div>
        </div>

        {/* Painel Demonstrativo */}
        <RpgPanel className="mt-12 p-6 sm:p-8">
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Esquerda: Dossiê do NPC + Segredo */}
            <div className="flex flex-col justify-between gap-5 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[rgba(212,163,89,0.3)] bg-[#232027] font-display text-lg font-semibold text-[#e6c488]">
                      ÁM
                    </div>
                    <div>
                      <h3 className="font-display text-xl font-semibold text-[#F3EDE2]">Dr. Álvaro Mendes</h3>
                      <p className="font-mono text-xs text-[#978c7a]">NPC · Capela da Consolação</p>
                    </div>
                  </div>

                  {/* Selo .fog-seal dinâmico */}
                  <span
                    className="fog-seal"
                    data-state={isGm ? "revealed" : "partial"}
                    title="Estado de visibilidade"
                  >
                    {isGm ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                    <span>{isGm ? "Revelado (Mestre)" : "Parcial / ???"}</span>
                  </span>
                </div>

                <p className="mt-5 text-sm leading-relaxed text-[#C4BAA8]">
                  Médico legista respeitado no Instituto Oscar Freire. Fornece acesso discreto aos arquivos da polícia
                  para quem paga em favores — mas raramente aparece em público antes da meia-noite.
                </p>

                <div className="mt-4 flex flex-wrap gap-2 font-mono text-[11px]">
                  <span className="rounded-md border border-white/10 bg-black/30 px-2.5 py-1 text-[#C4BAA8]">
                    Status Público: Aliado Neutro
                  </span>
                  <span className="rounded-md border border-white/10 bg-black/30 px-2.5 py-1 text-[#C4BAA8]">
                    {isGm ? "Clã Real: Tremere (7ª Geração)" : "Afiliação: [DESCONHECIDA]"}
                  </span>
                </div>
              </div>

              {/* Bloco de Segredo (.secret-seal) */}
              <AnimatePresence mode="wait">
                {isGm ? (
                  <motion.div
                    key="gm-secret"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                    className="secret-seal rounded-xl p-4"
                  >
                    <div className="flex items-center gap-2 font-mono text-[11px] font-semibold tracking-wider text-rose-300 uppercase">
                      <ShieldAlert className="h-3.5 w-3.5" />
                      Segredo do Mestre · Visível apenas ao Narrador
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#F3EDE2]">
                      Álvaro está desviando amostras de sangue para um ritual de quebra de vínculo no subsolo da
                      estação Mackenzie e responde diretamente à Inquisição.
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="player-sealed"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                    className="rounded-xl border border-dashed border-white/15 bg-black/45 p-4"
                  >
                    <div className="flex items-center gap-2 font-mono text-[11px] tracking-wider text-[#978c7a] uppercase">
                      <Lock className="h-3.5 w-3.5" />
                      [CONFIDENCIAL / ???] · Oculto pelas regras do Firestore
                    </div>
                    <div className="mt-2.5 space-y-2">
                      <div className="h-3 w-11/12 rounded bg-white/[0.06]" />
                      <div className="h-3 w-3/4 rounded bg-white/[0.05]" />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Direita: Trecho de Mapa Tático com Névoa */}
            <div className="relative flex min-h-[260px] flex-col justify-between overflow-hidden rounded-xl border border-[rgba(212,163,89,0.18)] bg-[#0b0a0e] p-4 lg:col-span-5">
              {/* Grade cartográfica sutil */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-25"
                style={{
                  backgroundImage:
                    "linear-gradient(to right, rgba(212,163,89,0.12) 1px, transparent 1px), linear-gradient(to bottom, rgba(212,163,89,0.12) 1px, transparent 1px)",
                  backgroundSize: "36px 36px",
                }}
              />

              <div className="relative z-10 flex items-center justify-between font-mono text-[11px]">
                <span className="text-[#d4a359]">SETOR // CONSOLAÇÃO</span>
                <span className="text-[#978c7a]">{isGm ? "3 pins visíveis" : "1 pin visível"}</span>
              </div>

              {/* Pins do mapa */}
              <div className="relative z-10 my-6 flex-1">
                {/* Pin público */}
                <div className="inline-flex items-center gap-1.5 rounded-full border border-[#d4a359]/50 bg-[#111014]/90 px-3 py-1 text-xs font-medium text-[#F3EDE2] shadow-md">
                  <MapPin className="h-3.5 w-3.5 text-[#d4a359]" />
                  Instituto Oscar Freire
                </div>

                {/* Zona secreta (coberta por névoa no modo Jogador) */}
                <div className="mt-8 ml-6">
                  {isGm ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="inline-flex flex-col gap-1.5 rounded-xl border border-rose-500/45 bg-rose-950/50 px-3.5 py-2.5 text-xs text-rose-100"
                    >
                      <span className="flex items-center gap-1.5 font-semibold">
                        <MapPin className="h-3.5 w-3.5 text-rose-400" />
                        Subsolo Ritualístico (Secreto)
                      </span>
                      <span className="font-mono text-[10px] text-rose-200/80">
                        Chave: Alavanca atrás do arquivo B
                      </span>
                    </motion.div>
                  ) : (
                    <div className="relative overflow-hidden rounded-xl border border-white/10 bg-[#111014]/95 px-4 py-4 text-center backdrop-blur-md">
                      <CloudFog className="mx-auto h-5 w-5 text-[#978c7a]" />
                      <p className="mt-1.5 font-mono text-[11px] text-[#978c7a]">
                        ÁREA COBERTA POR NÉVOA DE GUERRA
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <p className="relative z-10 font-mono text-[10px] text-[#978c7a]">
                {isGm
                  ? "Mestre vê tudo em tempo real — arraste o pincel de névoa para revelar."
                  : "Jogadores recebem apenas documentos e pins autorizados."}
              </p>
            </div>
          </div>
        </RpgPanel>
      </div>
    </section>
  );
}
