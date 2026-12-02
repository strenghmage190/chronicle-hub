import { useState } from "react";
import { Star, Search } from "lucide-react";
import { caminhosData } from "../../../../../data/beyonders-data";

export interface Permissions {
  max_pathways: number;
  can_see_pathway_aeon?: boolean;
  can_see_pathway_veu?: boolean;
  can_see_pathway_patriarca?: boolean;
  can_see_pathway_devorador?: boolean;
  can_use_sefirah?: boolean;
  max_sefirahs?: number;
  allowed_sefirah_ids?: string[];
}

export interface PathwayManagerProps {
  isOpen: boolean;
  onClose: () => void;
  primaryPathway: string;
  secondaryPathways: string[];
  onSetPrimary: (pathway: string) => void;
  onAddSecondary: (pathway: string) => void;
  onRemoveSecondary: (pathway: string) => void;
  onRemovePrimary: () => void;
  permissions: Permissions;
}

export function PathwayManager({
  isOpen,
  onClose,
  primaryPathway,
  secondaryPathways,
  onSetPrimary,
  onAddSecondary,
  onRemoveSecondary,
  onRemovePrimary,
  permissions,
}: PathwayManagerProps) {
  const [query, setQuery] = useState('');
  if (!isOpen) return null;

  const allSelected = [primaryPathway, ...secondaryPathways].filter(Boolean);
  const totalCount = allSelected.length;
  const hasSpace = totalCount < permissions.max_pathways;

  // Filter visible (non-secret) pathways based on permissions
  const visiblePathways = caminhosData.filter((p) => {
    const name = (p as any).pathway?.toUpperCase() ?? '';
    if ((p as any).isSecret) {
      if (name.includes('ÉEON') || name.includes('AEON')) return permissions.can_see_pathway_aeon === true;
      if (name.includes('PRIMOGÊNITO') || name.includes('PRIMOGENITO') || name.includes('VÉU')) return permissions.can_see_pathway_veu === true;
      if (name.includes('PATRIARCA')) return permissions.can_see_pathway_patriarca === true;
      if (name.includes('DEVORADOR')) return permissions.can_see_pathway_devorador === true;
      return false;
    }
    return true;
  });

  const filtered = visiblePathways.filter(
    (p) =>
      !allSelected.includes(p.pathway) &&
      (p.pathway.toLowerCase().includes(query.toLowerCase()) ||
        p.category.toLowerCase().includes(query.toLowerCase())),
  );

  return (
    <div
      className="fixed inset-0 z-[9999] bg-zinc-950/90 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-zinc-900 border border-zinc-700/60 rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-zinc-800/60 flex-shrink-0 flex items-center justify-between">
          <h3
            className="text-sm tracking-widest uppercase text-amber-400"
            style={{ fontFamily: "'Cinzel', serif" }}
          >
            Gerenciar Caminhos
          </h3>
          <button
            onClick={onClose}
            className="w-7 h-7 flex items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800 transition-colors text-base"
            title="Fechar"
          >
            ×
          </button>
        </div>

        <div className="overflow-y-auto flex-1">
          {/* Current pathways */}
          <div className="p-4 space-y-2">
            <p className="text-[10px] tracking-widest uppercase text-zinc-600">Caminhos Ativos</p>

            {/* Primary */}
            {primaryPathway && (
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-amber-950/20 border border-amber-800/30">
                <Star className="w-3 h-3 text-amber-400 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-amber-300 truncate">{primaryPathway}</p>
                  <p className="text-[10px] text-zinc-600">
                    {caminhosData.find((p) => p.pathway === primaryPathway)?.category ?? ''}
                  </p>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <span className="text-[10px] text-amber-500/70">principal</span>
                  <button
                    onClick={onRemovePrimary}
                    className="text-[10px] w-5 h-5 flex items-center justify-center rounded-md bg-zinc-700/40 text-zinc-500 hover:bg-red-900/30 hover:text-red-400 transition-colors ml-1"
                    title="Remover caminho principal"
                  >
                    ×
                  </button>
                </div>
              </div>
            )}

            {/* Secondaries */}
            {secondaryPathways.map((sp) => (
              <div key={sp} className="flex items-center gap-2 px-3 py-2 rounded-xl bg-zinc-800/30 border border-zinc-700/40">
                <Star className="w-3 h-3 text-zinc-600 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-zinc-300 truncate">{sp}</p>
                  <p className="text-[10px] text-zinc-600">
                    {caminhosData.find((p) => p.pathway === sp)?.category ?? ''}
                  </p>
                </div>
                <div className="flex gap-1 flex-shrink-0">
                  <button
                    onClick={() => onSetPrimary(sp)}
                    className="text-[10px] px-2 py-0.5 rounded-md bg-amber-900/30 text-amber-400/80 hover:bg-amber-900/50 transition-colors"
                    title="Tornar principal"
                  >
                    principal
                  </button>
                  <button
                    onClick={() => onRemoveSecondary(sp)}
                    className="text-[10px] w-5 h-5 flex items-center justify-center rounded-md bg-zinc-700/40 text-zinc-500 hover:bg-red-900/30 hover:text-red-400 transition-colors"
                    title="Remover"
                  >
                    ×
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Add pathway */}
          <div className="px-4 pb-4 space-y-2">
            <p className="text-[10px] tracking-widest uppercase text-zinc-600">
              Adicionar Caminho
              <span className="ml-2 text-zinc-700">
                ({totalCount}/{permissions.max_pathways})
              </span>
              {!hasSpace && <span className="ml-1 text-amber-600/80">— limite atingido</span>}
            </p>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
              <input
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar caminho..."
                className="w-full bg-zinc-800 border border-zinc-700/50 rounded-xl pl-9 pr-3 py-2 text-sm text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-amber-700/50"
              />
            </div>
            <ul className="max-h-44 overflow-y-auto divide-y divide-zinc-800/40 rounded-xl border border-zinc-800/40">
              {filtered.length === 0 && (
                <li className="px-4 py-3 text-xs text-zinc-600 text-center">
                  {query ? 'Nenhum resultado' : 'Todos os caminhos já adicionados'}
                </li>
              )}
              {filtered.map((p) => (
                <li key={p.pathway}>
                  <button
                    onClick={() => hasSpace ? onAddSecondary(p.pathway) : undefined}
                    disabled={!hasSpace}
                    className="w-full text-left px-4 py-2.5 flex items-center gap-3 hover:bg-zinc-800/60 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-zinc-300">{p.pathway}</p>
                      <p className="text-[10px] text-zinc-600">{p.category}</p>
                    </div>
                    <span className="text-[10px] text-zinc-600">+ add</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
