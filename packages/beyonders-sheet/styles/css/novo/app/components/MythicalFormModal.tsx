import { useState, useEffect, useCallback, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  rolarDados,
  TIPO_DADO,
  RESULTADOS,
  type DadoRolado,
} from "../../../../../utils/narrativeDice";
import {
  X,
  Flame,
  Shield,
  Zap,
  AlertTriangle,
  Skull,
  ArrowUp,
  Sparkles,
  Heart,
} from "lucide-react";

interface MythicalFormAbility {
  name: string;
  desc: string;
}

interface MythicalFormData {
  name: string;
  tempHpBonus: number;
  sanityCostPerTurn: number;
  attributeBoosts: Record<string, number>;
  abilities: MythicalFormAbility[];
}

interface ReversalRollResult {
  dadosRolados: DadoRolado[];
  successes: number;
  corrupcao: number;
  difficulty: number;
  outcome: "success" | "failure" | "criticalFailure";
}

interface MythicalFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onActivate: () => void;
  onDeactivate: (result: ReversalRollResult) => void;
  mythicalForm: MythicalFormData;
  pathwayName: string;
  sequence: number;
  isActive: boolean;
  willpower?: number;
  humanity?: number;
}

// Floating rune particles for the transformation effect
function TransformationParticles({ isTransforming }: { isTransforming: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const particlesRef = useRef<Array<{
    x: number; y: number; vx: number; vy: number;
    size: number; alpha: number; rotation: number;
    rotSpeed: number; life: number; maxLife: number;
    color: string;
  }>>([]);

  useEffect(() => {
    if (!isTransforming) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = canvas.offsetWidth * 2;
    canvas.height = canvas.offsetHeight * 2;
    ctx.scale(2, 2);

    const w = canvas.offsetWidth;
    const h = canvas.offsetHeight;
    const colors = ["#d4af37", "#ffd700", "#ff6b35", "#d500f9", "#ff0055", "#ffffff"];
    const runeSymbols = ["✦", "◆", "✧", "⬡", "⟡", "◇", "★", "⬢"];

    // Spawn burst of particles
    for (let i = 0; i < 60; i++) {
      const angle = (Math.PI * 2 * i) / 60 + Math.random() * 0.3;
      const speed = 1 + Math.random() * 4;
      particlesRef.current.push({
        x: w / 2, y: h / 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 6 + Math.random() * 14,
        alpha: 0.8 + Math.random() * 0.2,
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.15,
        life: 0, maxLife: 40 + Math.random() * 60,
        color: colors[Math.floor(Math.random() * colors.length)],
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, w, h);
      particlesRef.current = particlesRef.current.filter(p => p.life < p.maxLife);

      particlesRef.current.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.97;
        p.vy *= 0.97;
        p.rotation += p.rotSpeed;
        p.life++;

        const progress = p.life / p.maxLife;
        const fadeAlpha = progress < 0.2
          ? progress / 0.2
          : progress > 0.7
            ? (1 - progress) / 0.3
            : 1;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = p.alpha * fadeAlpha;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 12;
        ctx.fillStyle = p.color;
        ctx.font = `${p.size}px serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const sym = runeSymbols[Math.floor((p.x + p.y) * 0.1) % runeSymbols.length];
        ctx.fillText(sym, 0, 0);
        ctx.restore();
      });

      if (particlesRef.current.length > 0) {
        animRef.current = requestAnimationFrame(animate);
      }
    };

    animate();
    return () => cancelAnimationFrame(animRef.current);
  }, [isTransforming]);

  if (!isTransforming) return null;

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none"
      style={{ zIndex: 10 }}
    />
  );
}

// Pulsing energy ring
function EnergyRing({ delay = 0 }: { delay?: number }) {
  return (
    <motion.div
      className="absolute inset-0 rounded-full border-2 border-amber-400/30"
      initial={{ scale: 0.5, opacity: 0.8 }}
      animate={{ scale: 2.5, opacity: 0 }}
      transition={{
        duration: 2,
        delay,
        repeat: Infinity,
        ease: "easeOut",
      }}
    />
  );
}

function rollReversalTest(humanityPool: number, turnsActive: number, isAngel: boolean): ReversalRollResult {
  const difficulty = isAngel ? 3 : turnsActive;
  // Pool zerado = Falha Critica automatica
  if (humanityPool <= 0) {
    return {
      dadosRolados: [],
      successes: 0,
      corrupcao: 0,
      difficulty,
      outcome: "criticalFailure",
    };
  }
  // Humanidade = Razao = d10
  const dadosRolados = rolarDados(TIPO_DADO.RAZAO, humanityPool);
  let totalSucessos = 0;
  let totalCorrupcao = 0;
  dadosRolados.forEach(d => {
    d.simbolos.forEach(s => {
      if (s === RESULTADOS.SUCESSO) totalSucessos++;
      if (s === RESULTADOS.CORRUPCAO) totalCorrupcao++;
    });
  });
  let outcome: ReversalRollResult["outcome"];
  // Sucesso total: atingiu ou superou a DT
  if (totalSucessos >= difficulty) {
    outcome = "success";
  } else if (totalSucessos === 0 && totalCorrupcao > 0) {
    // Botch: 0 sucessos E ha corrupcao = Falha Critica
    outcome = "criticalFailure";
  } else {
    outcome = "failure";
  }
  return { dadosRolados, successes: totalSucessos, corrupcao: totalCorrupcao, difficulty, outcome };
}

const attrDisplayNames: Record<string, string> = {
  forca: "Forca",
  destreza: "Destreza",
  vigor: "Vigor",
  carisma: "Carisma",
  manipulacao: "Manipulacao",
  autocontrole: "Autocontrole",
  percepcao: "Percepcao",
  inteligencia: "Inteligencia",
  raciocinio: "Raciocinio",
  espiritualidade: "Espiritualidade",
};

export function MythicalFormModal({
  isOpen,
  onClose,
  onActivate,
  onDeactivate,
  mythicalForm,
  pathwayName,
  sequence,
  isActive,
  willpower = 5,
  humanity = 5,
}: MythicalFormModalProps) {
  const isAngel = sequence <= 2;
  const [stage, setStage] = useState<"preview" | "transforming" | "active" | "expiacao">(
    isActive ? "active" : "preview"
  );
  const [isTransforming, setIsTransforming] = useState(false);
  const [transformingDirection, setTransformingDirection] = useState<"activating" | "deactivating">("activating");
  const [turnsActive, setTurnsActive] = useState(0);
  const [rollResult, setRollResult] = useState<ReversalRollResult | null>(null);

  useEffect(() => {
    setStage(prev => {
      if (prev === "transforming" || prev === "expiacao") return prev;
      return isActive ? "active" : "preview";
    });
  }, [isActive]);

  // Reseta estado ao abrir o modal
  useEffect(() => {
    if (isOpen) {
      setStage(isActive ? "active" : "preview");
      setRollResult(null);
      setTurnsActive(0);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Escape to close (blocked during transforming and expiacao)
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && stage !== "transforming" && stage !== "expiacao") onClose();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [isOpen, onClose, stage]);

  const handleActivate = useCallback(() => {
    setTransformingDirection("activating");
    setTurnsActive(0);
    setStage("transforming");
    setIsTransforming(true);
    setTimeout(() => {
      setIsTransforming(false);
      setStage("active");
      onActivate();
    }, 2200);
  }, [onActivate]);

  const handleDeactivate = useCallback(() => {
    setTransformingDirection("deactivating");
    setRollResult(null);
    setStage("transforming");
    setIsTransforming(true);
    setTimeout(() => {
      setIsTransforming(false);
      setStage("expiacao");
      // onDeactivate is called later, when the user confirms after the test
    }, 1500);
  }, []);

  if (!isOpen) return null;

  const modal = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Overlay */}
          <motion.div
            className="absolute inset-0"
            style={{
              background: stage === "transforming"
                ? "radial-gradient(circle at center, rgba(212,175,55,0.15) 0%, rgba(0,0,0,0.95) 70%)"
                : stage === "active"
                  ? "radial-gradient(circle at center, rgba(213,0,249,0.08) 0%, rgba(0,0,0,0.92) 70%)"
                  : "rgba(0,0,0,0.88)",
              backdropFilter: "blur(8px)",
            }}
            onClick={stage === "transforming" || stage === "expiacao" ? undefined : onClose}
            animate={{
              background: stage === "transforming"
                ? "radial-gradient(circle at center, rgba(212,175,55,0.25) 0%, rgba(0,0,0,0.95) 70%)"
                : stage === "active"
                  ? "radial-gradient(circle at center, rgba(213,0,249,0.08) 0%, rgba(0,0,0,0.92) 70%)"
                  : "rgba(0,0,0,0.88)",
            }}
            transition={{ duration: 1 }}
          />

          {/* Transformation particles */}
          <TransformationParticles isTransforming={isTransforming} />

          {/* Screen flash */}
          <AnimatePresence>
            {stage === "transforming" && (
              <motion.div
                className="absolute inset-0 bg-amber-300 pointer-events-none"
                style={{ zIndex: 5 }}
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 0.7, 0] }}
                transition={{ duration: 0.8, delay: 0.3 }}
              />
            )}
          </AnimatePresence>

          {/* Modal Content */}
          <motion.div
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl"
            style={{
              background: "linear-gradient(135deg, #1a1625 0%, #0d0a15 100%)",
              border: stage === "active"
                ? "1px solid rgba(213,0,249,0.4)"
                : "1px solid rgba(212,175,55,0.25)",
              boxShadow: stage === "active"
                ? "0 0 60px rgba(213,0,249,0.2), 0 25px 70px rgba(0,0,0,0.8)"
                : stage === "transforming"
                  ? "0 0 80px rgba(212,175,55,0.4), 0 25px 70px rgba(0,0,0,0.8)"
                  : "0 25px 70px rgba(0,0,0,0.8), 0 0 40px rgba(212,175,55,0.1)",
            }}
            initial={{ scale: 0.85, opacity: 0, y: 30 }}
            animate={{
              scale: stage === "transforming" ? 1.03 : 1,
              opacity: 1,
              y: 0,
            }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            transition={{
              type: "spring",
              damping: 25,
              stiffness: 300,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header glow ring for transformation */}
            {stage === "transforming" && (
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] h-[200px]">
                <EnergyRing delay={0} />
                <EnergyRing delay={0.4} />
                <EnergyRing delay={0.8} />
              </div>
            )}

            {/* Close Button */}
            {stage !== "transforming" && stage !== "expiacao" && (
              <button
                onClick={onClose}
                className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-zinc-800/60 border border-zinc-700/40 flex items-center justify-center text-zinc-400 hover:text-red-400 hover:border-red-500/40 hover:bg-red-900/20 transition-all hover:rotate-90"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {/* ===== TRANSFORMING STATE ===== */}
            {stage === "transforming" && (
              <div className="flex flex-col items-center justify-center py-24 px-8 relative" style={{ zIndex: 15 }}>
                <motion.div
                  className="relative"
                  animate={{
                    scale: [1, 1.15, 1.05, 1.2, 1],
                    rotate: [0, 5, -5, 3, 0],
                  }}
                  transition={{ duration: 2, ease: "easeInOut" }}
                >
                  <motion.div
                    className="w-24 h-24 rounded-full flex items-center justify-center relative"
                    style={{
                      background: "radial-gradient(circle, rgba(212,175,55,0.4) 0%, rgba(213,0,249,0.2) 60%, transparent 100%)",
                      boxShadow: "0 0 60px rgba(212,175,55,0.5)",
                    }}
                    animate={{
                      boxShadow: [
                        "0 0 30px rgba(212,175,55,0.3)",
                        "0 0 80px rgba(212,175,55,0.8)",
                        "0 0 120px rgba(213,0,249,0.6)",
                        "0 0 60px rgba(213,0,249,0.4)",
                      ],
                    }}
                    transition={{ duration: 2 }}
                  >
                    <Flame className="w-12 h-12 text-amber-400" />
                  </motion.div>
                </motion.div>

                <motion.p
                  className="text-lg text-amber-300 mt-8 text-center"
                  style={{ fontFamily: "'Cinzel', serif", letterSpacing: "0.15em" }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: [0, 1, 1, 0.7], y: 0 }}
                  transition={{ duration: 2, delay: 0.3 }}
                >
                  {transformingDirection === "activating"
                    ? "A TRANSFORMACAO COMECA..."
                    : "A FORMA SE DESFAZ..."}
                </motion.p>

                <motion.p
                  className="text-xs text-zinc-500 mt-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1 }}
                >
                  {transformingDirection === "activating"
                    ? "O poder Beyonder remodela a carne e a alma"
                    : "A consciência retorna, mas o trauma permanece"}
                </motion.p>
              </div>
            )}

            {/* ===== PREVIEW STATE ===== */}
            {stage === "preview" && (
              <div className="p-6 space-y-6">
                {/* Header */}
                <div className="text-center pt-2 pb-4 border-b border-zinc-800/60">
                  <div className="inline-flex items-center gap-2 mb-2">
                    <Flame className="w-5 h-5 text-amber-400" />
                    <span className="text-[10px] tracking-[0.2em] uppercase text-amber-500/60">
                      Forma Mitica
                    </span>
                    <Flame className="w-5 h-5 text-amber-400" />
                  </div>
                  <h2
                    className="text-2xl bg-gradient-to-r from-amber-300 via-amber-100 to-amber-300 bg-clip-text text-transparent"
                    style={{ fontFamily: "'Cinzel', serif", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}
                  >
                    {mythicalForm?.name ?? ""}
                  </h2>
                  <p className="text-xs text-zinc-600 mt-1">{pathwayName} — Sequencia {sequence}</p>
                </div>

                {/* Warning */}
                <div className="flex items-start gap-3 p-3 rounded-xl bg-amber-950/20 border border-amber-800/30">
                  <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-300/70">
                    Voce esta prestes a rasgar o veu da realidade e revelar sua verdadeira natureza.
                    A ativacao exige uma Acao Completa. Os dados do Caminho se tornam Arcanos (d12),
                    mas a Corrupcao vaza sem filtros morais ou racionais.
                  </p>
                </div>

                {/* Bonuses Grid */}
                <div>
                  <h3
                    className="text-xs tracking-widest uppercase text-zinc-500 mb-3"
                    style={{ fontFamily: "'Cinzel', serif" }}
                  >
                    Bonus Imediatos
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    {/* Temp HP */}
                    <div className="rounded-xl bg-zinc-800/30 border border-emerald-900/30 p-3 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-emerald-900/30 flex items-center justify-center">
                        <Heart className="w-4 h-4 text-emerald-400" />
                      </div>
                      <div>
                        <span className="text-xs text-zinc-500">Vitalidade Temp.</span>
                        <p className="text-lg text-emerald-400" style={{ fontFamily: "'Cinzel', serif" }}>
                          +{mythicalForm?.tempHpBonus ?? 0}
                        </p>
                      </div>
                    </div>

                    {/* Attribute Boosts */}
                    {Object.entries(mythicalForm?.attributeBoosts ?? {}).map(([attr, boost]) => (
                      <div
                        key={attr}
                        className="rounded-xl bg-zinc-800/30 border border-amber-900/20 p-3 flex items-center gap-3"
                      >
                        <div className="w-8 h-8 rounded-lg bg-amber-900/20 flex items-center justify-center">
                          <ArrowUp className="w-4 h-4 text-amber-400" />
                        </div>
                        <div>
                          <span className="text-xs text-zinc-500">{attrDisplayNames[attr] || attr}</span>
                          <p className="text-lg text-amber-400" style={{ fontFamily: "'Cinzel', serif" }}>
                            +{boost}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Abilities */}
                <div>
                  <h3
                    className="text-xs tracking-widest uppercase text-zinc-500 mb-3"
                    style={{ fontFamily: "'Cinzel', serif" }}
                  >
                    Habilidades Adquiridas
                  </h3>
                  <div className="space-y-2">
                    {(mythicalForm?.abilities ?? []).map((ability, i) => (
                      <motion.div
                        key={ability.name}
                        className="rounded-xl bg-zinc-800/20 border border-purple-900/20 p-3"
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.1 + i * 0.08 }}
                      >
                        <div className="flex items-start gap-2.5">
                          <div className="w-6 h-6 rounded-md bg-purple-900/30 flex items-center justify-center shrink-0 mt-0.5">
                            <Zap className="w-3.5 h-3.5 text-purple-400" />
                          </div>
                          <div>
                            <p className="text-sm text-purple-300" style={{ fontFamily: "'Cinzel', serif" }}>
                              {ability.name}
                            </p>
                            <p className="text-xs text-zinc-500 mt-0.5">{ability.desc}</p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Mechanics Pillars */}
                <div>
                  <h3
                    className="text-xs tracking-widest uppercase text-zinc-500 mb-3"
                    style={{ fontFamily: "'Cinzel', serif" }}
                  >
                    As Duas Faces do Poder
                  </h3>
                  <div className="space-y-2">
                    <div className="rounded-xl bg-violet-950/20 border border-violet-800/30 p-3">
                      <p className="text-xs text-violet-300 font-medium mb-1">A Dadiva — Dominio do Caos</p>
                      <p className="text-xs text-zinc-400">Dados d6 (Instinto) e d10 (Razao) em habilidades do Caminho convertem-se em d12 (Arcano). Poder cosmico devastador.</p>
                    </div>
                    <div className="rounded-xl bg-red-950/20 border border-red-800/30 p-3">
                      <p className="text-xs text-red-300 font-medium mb-1">O Risco — Loucura Pura</p>
                      <p className="text-xs text-zinc-400">Corrupcao (C) nos dados nao pode ser mitigada por Pontos de Atuacao (A). A corrupcao vaza, afetando aliados e cenario.{isAngel ? " (Anjos podem mitigar normalmente)" : ""}</p>
                    </div>
                  </div>
                </div>

                {/* Costs */}
                <div>
                  <h3
                    className="text-xs tracking-widest uppercase text-red-500/60 mb-3"
                    style={{ fontFamily: "'Cinzel', serif" }}
                  >
                    Custos e Riscos
                  </h3>
                  <div className="space-y-2">
                    {isAngel ? (
                      <div className="flex items-center gap-2.5 p-3 rounded-xl bg-purple-950/15 border border-purple-900/20">
                        <Sparkles className="w-4 h-4 text-purple-400 shrink-0" />
                        <p className="text-xs text-purple-300/80">
                          <span className="text-purple-400">Fonte Estabilizada (Seq. {sequence}):</span> Sem custo de Vontade por rodada. Sustente a forma pelo tempo que preferir.
                        </p>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2.5 p-3 rounded-xl bg-amber-950/15 border border-amber-900/20">
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                        <p className="text-xs text-amber-300/80">
                          <span className="text-amber-400">Manutencao:</span> −1 Vontade por rodada. Se Vontade = 0, a forma colapsa com Falha Critica automatica no Teste de Reversao.
                        </p>
                      </div>
                    )}
                    <div className="flex items-center gap-2.5 p-3 rounded-xl bg-red-950/15 border border-red-900/20">
                      <Shield className="w-4 h-4 text-red-400 shrink-0" />
                      <p className="text-xs text-red-300/80">
                        <span className="text-red-400">Reversao:</span> Ao desativar, role sua Humanidade (d10) vs DT = rodadas transformado{isAngel ? " (DT fixo em 3 para Anjos)" : ""}. Falha: −1 Humanidade, +1 Divindade, Tique Beyonder.
                      </p>
                    </div>
                    {!isAngel && (
                      <div className="flex items-center gap-2.5 p-3 rounded-xl bg-red-950/15 border border-red-900/20">
                        <Skull className="w-4 h-4 text-red-500 shrink-0" />
                        <p className="text-xs text-red-300/80">
                          <span className="text-red-400">Torpor Espiritual:</span> Apos retornar, ficara sem PE, sem poderes e sem d12 por um numero de rodadas igual ao tempo transformado.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Activate Button */}
                <motion.button
                  onClick={handleActivate}
                  className="w-full py-4 rounded-xl text-sm tracking-widest uppercase transition-all relative overflow-hidden group"
                  style={{
                    fontFamily: "'Cinzel', serif",
                    background: "linear-gradient(135deg, rgba(212,175,55,0.2) 0%, rgba(212,175,55,0.1) 100%)",
                    border: "1px solid rgba(212,175,55,0.4)",
                    color: "#d4af37",
                  }}
                  whileHover={{ scale: 1.01, boxShadow: "0 0 40px rgba(212,175,55,0.3)" }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    <Flame className="w-5 h-5" />
                    Ativar Forma Mitica
                    <Flame className="w-5 h-5" />
                  </span>
                  <div className="absolute inset-0 bg-gradient-to-r from-amber-600/0 via-amber-600/10 to-amber-600/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                </motion.button>
              </div>
            )}

            {/* ===== ACTIVE STATE ===== */}
            {stage === "active" && (
              <div className="p-6 space-y-5">
                {/* Active Header */}
                <div className="text-center pt-2 pb-4 border-b border-purple-800/30 relative">
                  <motion.div
                    className="absolute inset-0 pointer-events-none"
                    style={{
                      background: "radial-gradient(circle at center top, rgba(213,0,249,0.08) 0%, transparent 60%)",
                    }}
                    animate={{
                      opacity: [0.5, 1, 0.5],
                    }}
                    transition={{ duration: 3, repeat: Infinity }}
                  />
                  <div className="relative">
                    <div className="inline-flex items-center gap-2 mb-2">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                      >
                        <Sparkles className="w-5 h-5 text-purple-400" />
                      </motion.div>
                      <span
                        className="text-[10px] tracking-[0.2em] uppercase px-3 py-1 rounded-full bg-purple-900/30 border border-purple-700/30"
                        style={{ color: "#d500f9" }}
                      >
                        Forma Ativa
                      </span>
                      <motion.div
                        animate={{ rotate: -360 }}
                        transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
                      >
                        <Sparkles className="w-5 h-5 text-purple-400" />
                      </motion.div>
                    </div>
                    <h2
                        className="text-2xl bg-gradient-to-r from-purple-300 via-purple-100 to-purple-300 bg-clip-text text-transparent"
                        style={{ fontFamily: "'Cinzel', serif", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}
                      >
                        {mythicalForm?.name ?? ""}
                      </h2>
                  </div>
                </div>

                {/* Active bonuses summary */}
                <div className="grid grid-cols-3 gap-2">
                  <div className="rounded-xl bg-emerald-950/20 border border-emerald-800/30 p-3 text-center">
                    <Heart className="w-4 h-4 text-emerald-400 mx-auto mb-1" />
                    <span className="text-xs text-zinc-500">PV Temp</span>
                    <p className="text-emerald-400" style={{ fontFamily: "'Cinzel', serif" }}>+{mythicalForm?.tempHpBonus ?? 0}</p>
                  </div>
                  <div className="rounded-xl bg-amber-950/20 border border-amber-800/30 p-3 text-center">
                    <ArrowUp className="w-4 h-4 text-amber-400 mx-auto mb-1" />
                    <span className="text-xs text-zinc-500">Atributos</span>
                      <p className="text-amber-400" style={{ fontFamily: "'Cinzel', serif" }}>
                      +{Object.values(mythicalForm?.attributeBoosts ?? {}).reduce((a, b) => a + b, 0)}
                    </p>
                  </div>
                  <div className="rounded-xl bg-purple-950/20 border border-purple-800/30 p-3 text-center">
                    <Zap className="w-4 h-4 text-purple-400 mx-auto mb-1" />
                    <span className="text-xs text-zinc-500">Poderes</span>
                    <p className="text-purple-400" style={{ fontFamily: "'Cinzel', serif" }}>
                      {(mythicalForm?.abilities ?? []).length}
                    </p>
                  </div>
                </div>

                {/* Active abilities list */}
                <div className="space-y-2">
                  {(mythicalForm?.abilities ?? []).map((ability) => (
                    <div
                      key={ability.name}
                      className="flex items-start gap-2.5 p-3 rounded-xl bg-zinc-800/20 border border-purple-900/15"
                    >
                      <Zap className="w-3.5 h-3.5 text-purple-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm text-purple-300" style={{ fontFamily: "'Cinzel', serif" }}>{ability.name}</p>
                        <p className="text-xs text-zinc-500 mt-0.5">{ability.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Active attribute boosts */}
                <div className="flex flex-wrap gap-2">
                  {Object.entries(mythicalForm?.attributeBoosts ?? {}).map(([attr, boost]) => (
                    <div
                      key={attr}
                      className="px-3 py-1.5 rounded-lg bg-amber-900/15 border border-amber-800/20 flex items-center gap-1.5"
                    >
                      <ArrowUp className="w-3 h-3 text-amber-400" />
                      <span className="text-xs text-zinc-400">{attrDisplayNames[attr] || attr}</span>
                      <span className="text-xs text-amber-400" style={{ fontFamily: "'Cinzel', serif" }}>+{boost}</span>
                    </div>
                  ))}
                </div>

                {/* Turn counter */}
                <div className="p-3 rounded-xl bg-amber-950/15 border border-amber-900/25">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 text-amber-400" />
                      <span className="text-xs text-amber-400" style={{ fontFamily: "'Cinzel', serif" }}>
                        Rodadas Transformado
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setTurnsActive(t => Math.max(0, t - 1))}
                        className="w-6 h-6 rounded-md bg-zinc-800 border border-zinc-700 text-zinc-400 hover:border-amber-600/50 hover:text-amber-400 transition-all flex items-center justify-center text-sm"
                      >
                        −
                      </button>
                      <span
                        className="text-xl text-amber-400 w-8 text-center"
                        style={{ fontFamily: "'Cinzel', serif" }}
                      >
                        {turnsActive}
                      </span>
                      <button
                        onClick={() => setTurnsActive(t => t + 1)}
                        className="w-6 h-6 rounded-md bg-zinc-800 border border-zinc-700 text-zinc-400 hover:border-amber-600/50 hover:text-amber-400 transition-all flex items-center justify-center text-sm"
                      >
                        +
                      </button>
                    </div>
                  </div>
                  <p className="text-xs text-amber-300/40">
                    {isAngel ? "Anjo: sem custo de Vontade por rodada" : "−1 Vontade por rodada — define a DT do Teste de Reversao e a duracao do Torpor"}
                  </p>
                </div>

                {/* Warning costs while active */}
                <div className="p-3 rounded-xl bg-red-950/15 border border-red-900/25">
                  <div className="flex items-center gap-2 mb-2">
                    <Skull className="w-4 h-4 text-red-400" />
                    <span className="text-xs text-red-400" style={{ fontFamily: "'Cinzel', serif" }}>
                      Custos Ativos
                    </span>
                  </div>
                  <div className="text-xs text-red-300/60 space-y-1">
                    {isAngel ? (
                      <p className="text-purple-300/70">Fonte Estabilizada: sem custo de Vontade (Seq. {sequence})</p>
                    ) : (
                      <p>−1 Vontade por rodada (colapso automatico se Vontade chegar a 0)</p>
                    )}
                    <p>{isAngel ? "Soberania sobre o Caos: Atuacao (A) pode mitigar Corrupcao (C) em dados d12" : "Corrupcao (C) em dados d12 nao pode ser mitigada por Atuacao (A)"}</p>
                  </div>
                </div>

                {/* Deactivate Button */}
                <motion.button
                  onClick={handleDeactivate}
                  className="w-full py-3.5 rounded-xl text-sm tracking-widest uppercase transition-all"
                  style={{
                    fontFamily: "'Cinzel', serif",
                    background: "linear-gradient(135deg, rgba(220,53,69,0.2) 0%, rgba(220,53,69,0.1) 100%)",
                    border: "1px solid rgba(220,53,69,0.4)",
                    color: "#ff4444",
                  }}
                  whileHover={{ scale: 1.01, boxShadow: "0 0 30px rgba(220,53,69,0.3)" }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span className="flex items-center justify-center gap-2">
                    <Shield className="w-4 h-4" />
                    Desativar — Teste de Expiacao
                  </span>
                </motion.button>
              </div>
            )}

            {/* ===== EXPIACAO STATE ===== */}
            {stage === "expiacao" && (
              <div className="p-6 space-y-5">
                {/* Header */}
                <div className="text-center pt-2 pb-4 border-b border-red-800/30">
                  <div className="inline-flex items-center gap-2 mb-2">
                    <Shield className="w-5 h-5 text-red-400" />
                    <span className="text-[10px] tracking-[0.2em] uppercase text-red-500/60">
                      Fase 3 — Retorno a Carne
                    </span>
                    <Shield className="w-5 h-5 text-red-400" />
                  </div>
                  <h2
                    className="text-2xl text-red-300"
                    style={{ fontFamily: "'Cinzel', serif" }}
                  >
                    Teste de Reversao
                  </h2>
                  <p className="text-xs text-zinc-500 mt-1">
                    Role sua Humanidade — a mente humana deve retomar as redeas
                  </p>
                </div>

                {!rollResult ? (
                  <>
                    {/* Dice Pool & Difficulty */}
                    <div className="rounded-xl bg-red-950/20 border border-red-900/30 p-4 space-y-3">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <Heart className="w-4 h-4 text-purple-400" />
                          <span className="text-sm text-purple-300">Parada (Humanidade d10)</span>
                        </div>
                        <span className="text-2xl text-purple-400" style={{ fontFamily: "'Cinzel', serif" }}>
                          {humanity} dados
                        </span>
                      </div>
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-amber-400" />
                          <span className="text-sm text-zinc-400">
                            DT (rodadas transformado{isAngel ? " — fixo em 3" : ""})
                          </span>
                        </div>
                        <span
                          className={`text-xl ${(isAngel ? 3 : turnsActive) === 0 ? "text-emerald-400" : "text-amber-400"}`}
                          style={{ fontFamily: "'Cinzel', serif" }}
                        >
                          {isAngel ? 3 : turnsActive} {(isAngel ? 3 : turnsActive) === 1 ? "sucesso" : "sucessos"}
                        </span>
                      </div>
                      <div className="border-t border-red-900/30 pt-3 text-xs text-zinc-500 space-y-1">
                        <p>
                          <span className="text-amber-300/70">Opcional:</span> Invoque 1 Ancora e gaste 1 Vontade para adicionar dados extras a esta parada.
                        </p>
                      </div>
                    </div>

                    {/* Outcome possibilities */}
                    <div className="space-y-1.5 text-xs px-1">
                      <p className="text-zinc-500 mb-2">Dados de Humanidade d10 (Razao) — ✦ sucesso, 👁 corrupcao, 🎭 atuacao, ∅ vazio</p>
                      <p><span className="text-emerald-400 font-medium">Sucesso Total</span> <span className="text-zinc-400">({"\u2265"} {isAngel ? 3 : turnsActive} ✦) — sem perda de Humanidade. Entra em Torpor{isAngel ? " (imune como Anjo)" : ` por ${turnsActive} rodada${turnsActive !== 1 ? "s" : ""}`}</span></p>
                      <p><span className="text-amber-400 font-medium">Falha</span> <span className="text-zinc-400">(insuficiente, sem 👁) — \u22121 Humanidade, +1 Divindade, Tique Beyonder</span></p>
                      <p><span className="text-red-500 font-medium">Falha Critica (Botch)</span> <span className="text-zinc-400">(0 ✦ e ha 👁) — igual a Falha + 1 Nivel de Degradacao de Sanidade</span></p>
                    </div>

                    {/* Legend */}
                    <div className="flex gap-4 justify-center text-xs flex-wrap">
                      <span className="flex items-center gap-1 text-emerald-400"><span className="text-base">✦</span> Sucesso</span>
                      <span className="flex items-center gap-1 text-red-400"><span className="text-base">👁️</span> Corrupcao</span>
                      <span className="flex items-center gap-1 text-purple-400"><span className="text-base">🎭</span> Atuacao</span>
                      <span className="flex items-center gap-1 text-zinc-500"><span className="text-base">∅</span> Vazio</span>
                    </div>

                    {/* Roll button */}
                    <motion.button
                      onClick={() => setRollResult(rollReversalTest(humanity, turnsActive, isAngel))}
                      className="w-full py-4 rounded-xl text-sm tracking-widest uppercase transition-all relative overflow-hidden"
                      style={{
                        fontFamily: "'Cinzel', serif",
                        background: "linear-gradient(135deg, rgba(180,30,30,0.25) 0%, rgba(180,30,30,0.12) 100%)",
                        border: "1px solid rgba(220,53,69,0.5)",
                        color: "#ff6666",
                      }}
                      whileHover={{ scale: 1.01, boxShadow: "0 0 40px rgba(220,53,69,0.3)" }}
                      whileTap={{ scale: 0.98 }}
                    >
                      <span className="flex items-center justify-center gap-2">
                        <Shield className="w-5 h-5" />
                        Rolar Teste de Reversao
                        <Shield className="w-5 h-5" />
                      </span>
                    </motion.button>
                  </>
                ) : (
                  <>
                    {/* Result header */}
                    <motion.div
                      className="text-center"
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                    >
                      <span
                        className={`text-3xl font-bold ${
                          rollResult.outcome === "success"
                            ? "text-emerald-300"
                            : rollResult.outcome === "criticalFailure"
                              ? "text-red-400"
                              : "text-amber-300"
                        }`}
                        style={{ fontFamily: "'Cinzel', serif" }}
                      >
                        {rollResult.outcome === "success"
                          ? "Sucesso!"
                          : rollResult.outcome === "criticalFailure"
                            ? "Falha Critica!"
                            : "Falha"}
                      </span>
                      <p className="text-xs text-zinc-500 mt-1">
                        {rollResult.successes} ✦ vs DT {rollResult.difficulty}
                      </p>
                    </motion.div>

                    {/* Dice display */}
                    {rollResult.dadosRolados.length > 0 ? (
                      <div className="flex flex-wrap gap-2 justify-center">
                        {rollResult.dadosRolados.map((dado, i) => {
                          const hasSucesso = dado.simbolos.includes(RESULTADOS.SUCESSO);
                          const hasCorrupcao = dado.simbolos.includes(RESULTADOS.CORRUPCAO);
                          const borderColor = hasSucesso
                            ? "border-emerald-600/50 bg-emerald-900/30"
                            : hasCorrupcao
                              ? "border-red-600/50 bg-red-900/30"
                              : "border-zinc-700/40 bg-zinc-800/30";
                          return (
                            <motion.div
                              key={dado.id}
                              className={`min-w-[52px] rounded-xl border p-2 flex flex-col items-center gap-1 ${borderColor}`}
                              initial={{ rotateY: 90, opacity: 0 }}
                              animate={{ rotateY: 0, opacity: 1 }}
                              transition={{ delay: i * 0.08 }}
                            >
                              <span className="text-[10px] text-zinc-500">{dado.valorNumerico}</span>
                              <div className="flex gap-0.5 flex-wrap justify-center">
                                {dado.simbolos.length === 0 || (dado.simbolos.length === 1 && dado.simbolos[0] === RESULTADOS.VAZIO) ? (
                                  <span className="text-sm text-zinc-600">∅</span>
                                ) : (
                                  dado.simbolos.filter(s => s !== RESULTADOS.VAZIO).map((s, si) => (
                                    <span key={si} className="text-sm">
                                      {s === RESULTADOS.SUCESSO && <span className="text-emerald-400">✦</span>}
                                      {s === RESULTADOS.CORRUPCAO && <span className="text-red-400">👁</span>}
                                      {s === RESULTADOS.ATUACAO && <span className="text-purple-400">🎭</span>}
                                    </span>
                                  ))
                                )}
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-center text-sm text-red-400/70 italic">
                        Parada de dados zerada — falha critica automatica
                      </div>
                    )}

                    {/* Stats */}
                    {rollResult.dadosRolados.length > 0 && (
                      <div className="grid grid-cols-2 gap-2 text-center">
                        <div className="rounded-xl bg-emerald-950/20 border border-emerald-800/30 p-2">
                          <p className="text-[10px] text-zinc-500 uppercase tracking-wider">✦ Sucessos</p>
                          <p className="text-xl text-emerald-400" style={{ fontFamily: "'Cinzel', serif" }}>{rollResult.successes} / {rollResult.difficulty}</p>
                        </div>
                        <div className="rounded-xl bg-red-950/20 border border-red-800/30 p-2">
                          <p className="text-[10px] text-zinc-500 uppercase tracking-wider">👁 Corrupcao</p>
                          <p className="text-xl text-red-400" style={{ fontFamily: "'Cinzel', serif" }}>{rollResult.corrupcao}</p>
                        </div>
                      </div>
                    )}

                    {/* Consequence block */}
                    <motion.div
                      className={`p-4 rounded-xl border space-y-2 ${
                        rollResult.outcome === "success"
                          ? "bg-emerald-950/20 border-emerald-800/30"
                          : rollResult.outcome === "criticalFailure"
                            ? "bg-red-950/25 border-red-800/40"
                            : "bg-amber-950/20 border-amber-800/30"
                      }`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 }}
                    >
                      {rollResult.outcome === "success" ? (
                        <>
                          <p className="text-sm text-emerald-300 font-semibold">Consciencia realocada!</p>
                          <p className="text-xs text-emerald-300/80">Sua mente retoma as redeas. Sobrevivente — exausto, mas intacto. Sem perda de Humanidade.</p>
                          {isAngel ? (
                            <p className="text-xs text-purple-300/70">• Transicao Imortal: imune ao Torpor Espiritual. Pode usar magia no proximo turno.</p>
                          ) : (
                            <p className="text-xs text-amber-300/70">• Torpor Espiritual: {turnsActive} rodada{turnsActive !== 1 ? "s" : ""} sem PE, sem poderes e sem d12.</p>
                          )}
                        </>
                      ) : rollResult.outcome === "criticalFailure" ? (
                        <>
                          <p className="text-sm text-red-300 font-semibold">A quebra foi total!</p>
                          <p className="text-xs text-red-300/80">• \u22121 Humanidade permanente</p>
                          <p className="text-xs text-red-300/80">• +1 Divindade permanente</p>
                          <p className="text-xs text-red-300/80">• Tique Beyonder (narrativa: temporario ou permanente)</p>
                          <p className="text-xs text-red-400/90">• +1 Nivel de Degradacao de Sanidade {rollResult.dadosRolados.length === 0 ? "(parada zerada)" : "(Botch)"}</p>
                          {!isAngel && (
                            <p className="text-xs text-amber-300/70">• Torpor Espiritual: {turnsActive} rodada{turnsActive !== 1 ? "s" : ""} sem PE, sem poderes e sem d12.</p>
                          )}
                        </>
                      ) : (
                        <>
                          <p className="text-sm text-amber-300 font-semibold">A psique se descola da realidade.</p>
                          <p className="text-xs text-amber-300/80">• \u22121 Humanidade permanente</p>
                          <p className="text-xs text-amber-300/80">• +1 Divindade permanente</p>
                          <p className="text-xs text-amber-300/80">• Tique Beyonder (narrativa: temporario ou permanente)</p>
                          {!isAngel && (
                            <p className="text-xs text-amber-300/70">• Torpor Espiritual: {turnsActive} rodada{turnsActive !== 1 ? "s" : ""} sem PE, sem poderes e sem d12.</p>
                          )}
                        </>
                      )}
                    </motion.div>

                    {/* Confirm button */}
                    <motion.button
                      onClick={() => { onDeactivate(rollResult); onClose(); }}
                      className="w-full py-3.5 rounded-xl text-sm tracking-widest uppercase transition-all"
                      style={{
                        fontFamily: "'Cinzel', serif",
                        background: "linear-gradient(135deg, rgba(80,80,80,0.2) 0%, rgba(60,60,60,0.1) 100%)",
                        border: "1px solid rgba(120,120,120,0.3)",
                        color: "#aaaaaa",
                      }}
                      whileHover={{ scale: 1.01, boxShadow: "0 0 20px rgba(120,120,120,0.2)" }}
                      whileTap={{ scale: 0.98 }}
                    >
                      Confirmar e Fechar
                    </motion.button>
                  </>
                )}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return createPortal(modal, document.querySelector(".beyonders-sheet") ?? document.body);
}
