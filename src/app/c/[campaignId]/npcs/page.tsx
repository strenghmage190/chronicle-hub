import { Users } from "lucide-react";

export default function NpcsPlaceholderPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-[#2a2a2e] bg-[#161618]/90 p-8 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-red-900/50 bg-[#8a0303]/20">
          <Users className="h-7 w-7 text-red-400" />
        </div>
        <span className="rounded-full border border-red-800/50 bg-[#8a0303]/25 px-3 py-1 text-xs font-semibold text-red-200">
          Previsto para Fase 2
        </span>
        <h1 className="font-display mt-4 text-2xl font-bold text-zinc-100">
          Acervo de NPCs & Névoa de Guerra
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-zinc-400">
          Na Fase 2, o Mestre poderá cadastrar NPCs com 3 níveis de visibilidade
          (Oculto, Parcial com &ldquo;???&rdquo; e Revelado), vínculo automático com Facções e
          Segredos do Mestre.
        </p>
      </div>
    </div>
  );
}
