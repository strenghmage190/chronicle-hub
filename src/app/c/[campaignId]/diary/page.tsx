import { BookOpen } from "lucide-react";

export default function DiaryPlaceholderPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-[#2a2a2e] bg-[#161618]/90 p-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-800/50 bg-violet-950/40">
          <BookOpen className="h-7 w-7 text-violet-400" />
        </div>
        <span className="rounded-full border border-violet-700/50 bg-violet-950/60 px-3 py-1 text-xs font-semibold text-violet-200">
          Previsto para Fase 3
        </span>
        <h1 className="font-display mt-4 text-2xl font-bold text-zinc-100">
          Diário de Campanha & Rolador V5
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-zinc-400">
          Na Fase 3 entrará a Linha do Tempo das Sessões (com datas real e{" "}
          <em>in-game</em>, pistas ativas e busca) junto ao Rolador de Dados V5 com Dados
          de Fome e Feed em tempo real.
        </p>
      </div>
    </div>
  );
}
