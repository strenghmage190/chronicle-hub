import React, { useState, memo } from "react";
import { Minus, Plus, Info, Flame, Sparkles } from "lucide-react";

interface ResourcesTabContentProps {
  onOpenRoller(): void;
  onChangeAssimilationDice(value: number): void;
  resources: {
    assimilationDice: number;
    sequence: number;
  };
}

// Face tables for reference display
const d6Faces = [
  { range: "1-2", symbols: "—", desc: "Vazio", color: "text-zinc-500" },
  { range: "3-4", symbols: "C", desc: "Corrupcao", color: "text-red-400" },
  { range: "5", symbols: "A + C", desc: "Atuacao + Corrupcao", color: "text-amber-400" },
  { range: "6", symbols: "S", desc: "Sucesso", color: "text-emerald-400" },
];

const d10Faces = [
  { range: "1-2", symbols: "—", desc: "Vazio", color: "text-zinc-500" },
  { range: "3-4", symbols: "C", desc: "Corrupcao", color: "text-red-400" },
  { range: "5", symbols: "A + C", desc: "Atuacao + Corrupcao", color: "text-amber-400" },
  { range: "6", symbols: "S", desc: "Sucesso", color: "text-emerald-400" },
  { range: "7", symbols: "SS", desc: "Sucesso Duplo", color: "text-emerald-300" },
  { range: "8", symbols: "S + A", desc: "Sucesso + Atuacao", color: "text-emerald-400" },
  { range: "9", symbols: "S + A + C", desc: "Tudo", color: "text-purple-400" },
  { range: "10", symbols: "SS + C", desc: "Sucesso Duplo + Corrupcao", color: "text-purple-400" },
];

const d12Faces = [
  { range: "1-2", symbols: "—", desc: "Vazio", color: "text-zinc-500" },
  { range: "3-4", symbols: "C", desc: "Corrupcao", color: "text-red-400" },
  { range: "5", symbols: "A + C", desc: "Atuacao + Corrupcao", color: "text-amber-400" },
  { range: "6", symbols: "S", desc: "Sucesso", color: "text-emerald-400" },
  { range: "7", symbols: "SS", desc: "Sucesso Duplo", color: "text-emerald-300" },
  { range: "8", symbols: "S + A", desc: "Sucesso + Atuacao", color: "text-emerald-400" },
  { range: "9", symbols: "S + A + C", desc: "Tudo", color: "text-purple-400" },
  { range: "10", symbols: "SS + C", desc: "Sucesso Duplo + Corrupcao", color: "text-purple-400" },
  { range: "11", symbols: "S + AAA + C", desc: "Poder Supremo", color: "text-amber-300" },
  { range: "12", symbols: "CC", desc: "Catastrofe", color: "text-red-500" },
];

function DieTypeCard({
  name,
  subtitle,
  dieType,
  faces,
  borderColor,
  accentColor,
  bgGlow,
}: {
  name: string;
  subtitle: string;
  dieType: string;
  faces: typeof d6Faces;
  borderColor: string;
  accentColor: string;
  bgGlow: string;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className={`rounded-xl border p-4 relative overflow-hidden cursor-pointer transition-all hover:scale-[1.01]`}
      style={{ borderColor }}
      onClick={() => setExpanded(!expanded)}
    >
      <div className="absolute inset-0 pointer-events-none" style={{ background: bgGlow }} />
      <div className="relative">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h4 className="text-sm" style={{ color: accentColor, fontFamily: "'Cinzel', serif" }}>
              {name}
            </h4>
            <p className="text-[10px] text-zinc-600">{subtitle}</p>
          </div>
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center border"
            style={{ borderColor, background: `${accentColor}15` }}
          >
            <span className="text-sm" style={{ color: accentColor, fontFamily: "'Cinzel', serif" }}>
              {dieType}
            </span>
          </div>
        </div>

        {expanded && (
          <div className="mt-3 space-y-1">
            {faces.map((face) => (
              <div key={face.range} className="flex items-center gap-2 py-1 px-2 rounded-md bg-zinc-900/40">
                <span className="text-[10px] text-zinc-600 w-8 tabular-nums shrink-0">{face.range}</span>
                <span className={`text-xs ${face.color} flex-1`}>{face.symbols}</span>
                <span className="text-[10px] text-zinc-600 truncate">{face.desc}</span>
              </div>
            ))}
          </div>
        )}

        {!expanded && (
          <p className="text-[10px] text-zinc-600 mt-1">Toque para ver tabela de faces</p>
        )}
      </div>
    </div>
  );
}

function getMaestriaName(seq: number): string {
  if (seq >= 8) return "Novato";
  if (seq >= 6) return "Adepto";
  if (seq >= 4) return "Mestre (Semideus)";
  if (seq >= 2) return "Santo (Anjo)";
  if (seq >= 1) return "Rei dos Anjos";
  return "Desconhecido";
}

function getMaestriaLimit(seq: number): number {
  if (seq >= 8) return 1;
  if (seq >= 6) return 2;
  if (seq >= 4) return 3;
  if (seq >= 2) return 4;
  if (seq >= 1) return 5;
  return 1;
}

export const ResourcesTabContent = memo(function ResourcesTabContent({ resources, onOpenRoller, onChangeAssimilationDice }: ResourcesTabContentProps) {
  const assimilationDice = resources.assimilationDice;
  const maestriaName = getMaestriaName(resources.sequence);
  const maestriaLimit = getMaestriaLimit(resources.sequence);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3 py-2">
        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-zinc-700/60 to-transparent" />
        <span className="text-[10px] tracking-[0.2em] uppercase text-zinc-600" style={{ fontFamily: "'Cinzel', serif" }}>
          Sistema de Dados Narrativos
        </span>
        <div className="flex-1 h-px bg-gradient-to-r from-transparent via-zinc-700/60 to-transparent" />
      </div>

      <button type="button" onClick={onOpenRoller} className="rounded-lg border border-amber-900 px-4 py-2 text-amber-300">
        Rolar dados narrativos
      </button>
      {/* Maestria Info Card */}
      <div className="rounded-xl bg-zinc-800/20 border border-amber-900/30 p-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-amber-900/5 via-transparent to-amber-900/5 pointer-events-none" />
        <div className="relative flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span className="text-xs text-amber-400" style={{ fontFamily: "'Cinzel', serif" }}>
                Maestria: {maestriaName}
              </span>
            </div>
            <p className="text-[10px] text-zinc-500">
              Seq. {resources.sequence} — Pode manter ate <span className="text-amber-300">{maestriaLimit}</span> dados gratuitamente.
              Dados extras exigem aceitar Corrupcao.
            </p>
          </div>
          <div className="flex items-center gap-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className={`w-3 h-3 rounded-sm transition-all ${
                  i < maestriaLimit
                    ? "bg-amber-500 shadow-sm shadow-amber-500/40"
                    : "bg-zinc-800 border border-zinc-700/50"
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Assimilation Dice Counter */}
      <div className="rounded-xl bg-zinc-800/20 border border-purple-900/30 p-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-900/5 via-transparent to-purple-900/5 pointer-events-none" />
        <div className="relative flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Flame className="w-4 h-4 text-purple-400" />
              <span className="text-xs text-purple-400" style={{ fontFamily: "'Cinzel', serif" }}>
                Dados de Assimilacao
              </span>
            </div>
            <p className="text-[10px] text-zinc-500">
              Dados extras que podem substituir dados normais numa rolagem.
              Cada dado de assimilacao usado conta como um d12 Arcano.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onChangeAssimilationDice(Math.max(0, assimilationDice - 1))}
              className="w-7 h-7 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center hover:bg-zinc-700 transition-colors"
            >
              <Minus className="w-3 h-3 text-zinc-400" />
            </button>
            <span className="text-2xl text-purple-400 tabular-nums min-w-[2ch] text-center" style={{ fontFamily: "'Cinzel', serif" }}>
              {assimilationDice}
            </span>
            <button
              onClick={() => onChangeAssimilationDice(assimilationDice + 1)}
              className="w-7 h-7 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center hover:bg-zinc-700 transition-colors"
            >
              <Plus className="w-3 h-3 text-zinc-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Die Types */}
      <div className="space-y-3">
        <DieTypeCard
          name="Instinto"
          subtitle="Atributo fisico — dados de impulso e reacao"
          dieType="d6"
          faces={d6Faces}
          borderColor="rgba(229, 57, 53, 0.4)"
          accentColor="#e53935"
          bgGlow="radial-gradient(ellipse at center, rgba(229,57,53,0.04), transparent 70%)"
        />
        <DieTypeCard
          name="Razao"
          subtitle="Pericia treinada — dados de metodo e conhecimento"
          dieType="d10"
          faces={d10Faces}
          borderColor="rgba(3, 155, 229, 0.4)"
          accentColor="#039be5"
          bgGlow="radial-gradient(ellipse at center, rgba(3,155,229,0.04), transparent 70%)"
        />
        <DieTypeCard
          name="Arcano"
          subtitle="Poder Beyonder — dados do alem, perigosos e poderosos"
          dieType="d12"
          faces={d12Faces}
          borderColor="rgba(213, 0, 249, 0.4)"
          accentColor="#d500f9"
          bgGlow="radial-gradient(ellipse at center, rgba(213,0,249,0.04), transparent 70%)"
        />
      </div>

      {/* Symbol Legend */}
      <div className="rounded-xl bg-zinc-900/30 border border-zinc-800/40 p-4">
        <div className="flex items-center gap-2 mb-3">
          <Info className="w-4 h-4 text-zinc-500" />
          <span className="text-xs tracking-widest uppercase text-zinc-500" style={{ fontFamily: "'Cinzel', serif" }}>
            Legenda dos Simbolos
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-md bg-emerald-900/30 border border-emerald-700/30 flex items-center justify-center text-xs text-emerald-400" style={{ fontFamily: "'Cinzel', serif" }}>S</span>
            <div>
              <span className="text-xs text-emerald-400">Sucesso</span>
              <p className="text-[10px] text-zinc-600">Progresso na acao</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-md bg-red-900/30 border border-red-700/30 flex items-center justify-center text-xs text-red-400" style={{ fontFamily: "'Cinzel', serif" }}>C</span>
            <div>
              <span className="text-xs text-red-400">Corrupcao</span>
              <p className="text-[10px] text-zinc-600">A voz do Alem</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-md bg-amber-900/30 border border-amber-700/30 flex items-center justify-center text-xs text-amber-400" style={{ fontFamily: "'Cinzel', serif" }}>A</span>
            <div>
              <span className="text-xs text-amber-400">Atuacao</span>
              <p className="text-[10px] text-zinc-600">Pontos de atuacao</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-md bg-zinc-800 border border-zinc-700 flex items-center justify-center text-xs text-zinc-500">—</span>
            <div>
              <span className="text-xs text-zinc-500">Vazio</span>
              <p className="text-[10px] text-zinc-600">Nenhum efeito</p>
            </div>
          </div>
        </div>

        <div className="mt-3 p-3 rounded-lg bg-zinc-800/20 border border-zinc-700/30">
          <p className="text-[10px] text-zinc-600 italic">
            "O Atributo define quantos d6 (Instinto) voce rola. A Pericia define quantos d10 (Razao) voce rola.
            Invocar o poder Beyonder transforma os d10 em d12 (Arcano) — mais poderosos, mas com risco de Catastrofe no 12."
          </p>
        </div>
      </div>
    </div>
  );
});
