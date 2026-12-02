import React, { memo } from "react";
import { Ghost, Sword, Shield, Eye, AlertCircle, Zap, Activity } from "lucide-react";

export const ShadowsTabContent = memo(() => {
  return (
    <div className="flex flex-col gap-6 p-4 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-3 border-b border-zinc-800 pb-4">
        <div className="p-2 bg-purple-950/30 rounded-lg border border-purple-500/30">
          <Ghost className="w-5 h-5 text-purple-400" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-zinc-100 tracking-tight" style={{ fontFamily: "'Cinzel', serif" }}>
            Servos do Abismo
          </h2>
          <p className="text-xs text-zinc-500">Entidades manifestadas através do seu próprio martírio.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Fera Sombria */}
        <div className="group relative bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden hover:border-purple-500/30 transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

          <div className="p-5 flex flex-col gap-4 relative">
            <div className="flex items-start justify-between">
              <div className="flex gap-3">
                <div className="p-2 bg-red-950/20 rounded-xl border border-red-900/30">
                  <Sword className="w-5 h-5 text-red-500" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-200 uppercase tracking-widest">Fera Sombria</h3>
                  <p className="text-[10px] text-zinc-500 uppercase tracking-tighter">Invocação de Combate</p>
                </div>
              </div>
              <div className="px-2 py-1 rounded bg-zinc-800 border border-zinc-700 text-[10px] text-zinc-400 font-mono">
                S7: Pastor de Pesadelos
              </div>
            </div>

            <p className="text-xs text-zinc-400 italic">
              "Uma monstruosidade quadrupede sem olhos, feita de fumaça densa e garras destrutivas."
            </p>

            <div className="grid grid-cols-3 gap-2">
              <div className="p-2 bg-zinc-950/50 rounded-lg border border-zinc-800/50 text-center">
                <p className="text-[10px] text-zinc-600 uppercase">Força</p>
                <p className="text-sm font-bold text-zinc-200">2</p>
              </div>
              <div className="p-2 bg-zinc-950/50 rounded-lg border border-zinc-800/50 text-center">
                <p className="text-[10px] text-zinc-600 uppercase">Destreza</p>
                <p className="text-sm font-bold text-zinc-200">3</p>
              </div>
              <div className="p-2 bg-zinc-950/50 rounded-lg border border-zinc-800/50 text-center">
                <p className="text-[10px] text-zinc-600 uppercase">Vigor</p>
                <p className="text-sm font-bold text-zinc-200">2</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-500">Vida (PV)</span>
                <span className="text-red-400 font-bold">20 / 20</span>
              </div>
              <div className="h-1.5 w-full bg-zinc-950 rounded-full overflow-hidden border border-zinc-800">
                <div className="h-full w-full bg-gradient-to-r from-red-600 to-red-400 shadow-[0_0_8px_rgba(220,38,38,0.5)]" />
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex gap-2 items-start">
                <Activity className="w-3 h-3 text-red-500 mt-0.5 flex-shrink-0" />
                <p className="text-[11px] text-zinc-300">
                  <span className="text-red-400 font-semibold">Garras de Sombra:</span> 1d8 + 2 Dano Frio.
                </p>
              </div>
              <div className="flex gap-2 items-start">
                <Shield className="w-3 h-3 text-blue-500 mt-0.5 flex-shrink-0" />
                <p className="text-[11px] text-zinc-300">
                  <span className="text-blue-400 font-semibold">Incorpórea:</span> Imune a dano físico perf/cort não-mágico. Vulnerável a Fogo e Luz.
                </p>
              </div>
              <div className="flex gap-2 items-start">
                <AlertCircle className="w-3 h-3 text-amber-500 mt-0.5 flex-shrink-0" />
                <p className="text-[11px] text-zinc-300">
                  <span className="text-amber-400 font-semibold">Risco de Traição:</span> Final do turno (1d6). Se 1 ou 2, ataca o ser vivo mais próximo.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Familiar Sombrio */}
        <div className="group relative bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden hover:border-purple-500/30 transition-all duration-300">
          <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

          <div className="p-5 flex flex-col gap-4 relative">
            <div className="flex items-start justify-between">
              <div className="flex gap-3">
                <div className="p-2 bg-purple-950/20 rounded-xl border border-purple-900/30">
                  <Eye className="w-5 h-5 text-purple-500" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-200 uppercase tracking-widest">Familiar Sombrio</h3>
                  <p className="text-[10px] text-zinc-500 uppercase tracking-tighter">Servo Pessoal / Espião</p>
                </div>
              </div>
              <div className="px-2 py-1 rounded bg-zinc-800 border border-zinc-700 text-[10px] text-zinc-400 font-mono">
                S7: Pastor de Pesadelos
              </div>
            </div>

            <p className="text-xs text-zinc-400 italic">
              "Sua própria sombra tridimensional. Uma extensão silenciosa da sua vontade."
            </p>

            <div className="grid grid-cols-4 gap-2">
              <div className="p-1.5 bg-zinc-950/50 rounded-lg border border-zinc-800/50 text-center">
                <p className="text-[8px] text-zinc-600 uppercase">FOR</p>
                <p className="text-xs font-bold text-zinc-200">1</p>
              </div>
              <div className="p-1.5 bg-zinc-950/50 rounded-lg border border-zinc-800/50 text-center">
                <p className="text-[8px] text-zinc-600 uppercase">DES</p>
                <p className="text-xs font-bold text-zinc-200">4</p>
              </div>
              <div className="p-1.5 bg-zinc-950/50 rounded-lg border border-zinc-800/50 text-center">
                <p className="text-[8px] text-zinc-600 uppercase">VIG</p>
                <p className="text-xs font-bold text-zinc-300">1</p>
              </div>
              <div className="p-1.5 bg-zinc-950/50 rounded-lg border border-zinc-800/50 text-center">
                <p className="text-[8px] text-zinc-600 uppercase">PER</p>
                <p className="text-xs font-bold text-zinc-200">2</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-500">Vida (PV)</span>
                <span className="text-purple-400 font-bold">15 / 15</span>
              </div>
              <div className="h-1.5 w-full bg-zinc-950 rounded-full overflow-hidden border border-zinc-800">
                <div className="h-full w-full bg-gradient-to-r from-purple-600 to-purple-400 shadow-[0_0_8px_rgba(147,51,234,0.5)]" />
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex gap-2 items-start">
                <Zap className="w-3 h-3 text-purple-500 mt-0.5 flex-shrink-0" />
                <p className="text-[11px] text-zinc-300">
                  <span className="text-purple-400 font-semibold">Elo Mental:</span> Compartilha sentidos e ordens mentais silenciosas.
                </p>
              </div>
              <div className="flex gap-2 items-start">
                <Eye className="w-3 h-3 text-zinc-500 mt-0.5 flex-shrink-0" />
                <p className="text-[11px] text-zinc-300">
                  <span className="text-zinc-500 font-semibold">Interação:</span> Pode derrubar objetos, abrir portas ou causar Distração.
                </p>
              </div>
              <div className="flex gap-2 items-start">
                <Activity className="w-3 h-3 text-zinc-500 mt-0.5 flex-shrink-0" />
                <p className="text-[11px] text-zinc-300">
                  <span className="text-zinc-300 font-semibold">Renascimento:</span> Se destruído, sua sombra retorna no próximo pôr do sol.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 p-4 bg-zinc-950/30 border border-zinc-800/50 rounded-xl flex items-start gap-3">
        <AlertCircle className="w-4 h-4 text-purple-500 flex-shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="text-xs font-bold text-zinc-300 uppercase tracking-widest">Nota do Mártir</p>
          <p className="text-[11px] text-zinc-500 leading-relaxed">
            As criaturas do abismo são instáveis por natureza. Sem o devido selamento (Pacto de Controle), elas podem se voltar contra o conjurador em momentos de distração. Sua consciência flui entre você e elas; proteja-as como se fossem sua própria carne.
          </p>
        </div>
      </div>
    </div>
  );
});
