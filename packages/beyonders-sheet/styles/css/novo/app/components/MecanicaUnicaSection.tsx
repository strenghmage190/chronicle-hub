// Drop-in replacement for the mecanicaUnica AccordionSection inside BeyonderTab
// Replace the existing block with this component

import { Zap } from "lucide-react";
import { MecanicaItem } from "./MecanicaItem";

// ── Exported section (replaces the existing AccordionSection block) ─────────

interface MecanicaUnicaSectionProps {
  mecanicaUnica: any; // supports legacy { titulo, items } and new { titulo, recurso, habilidades }
  AccordionSection: React.ComponentType<{
    title: string;
    icon?: React.ReactNode;
    children: React.ReactNode;
    defaultOpen?: boolean;
  }>;
  pathwaySlug?: string;
}

export function MecanicaUnicaSection({ mecanicaUnica, AccordionSection, pathwaySlug }: MecanicaUnicaSectionProps) {
  const title = mecanicaUnica?.titulo || 'Mecânica Única';

  // New structured: habilidades: [{ titulo, items: [{ nome, custo?, desc }] }]
  const habilidades = mecanicaUnica?.habilidades;
  const legacyItems = mecanicaUnica?.items;

  return (
    <AccordionSection title={title} icon={<Zap className="w-4 h-4 text-blue-400 shrink-0" />}>
      <div className="space-y-4">
        {habilidades && Array.isArray(habilidades) && habilidades.length > 0 ? (
          habilidades.map((sec: any, sIdx: number) => (
            <div key={sIdx}>
              {sec.titulo && (
                <h5
                  className="text-xs uppercase tracking-widest text-zinc-500 mb-2"
                  style={{ fontFamily: "'Cinzel', serif" }}
                >
                  {sec.titulo}
                </h5>
              )}
              <div className="space-y-2">
                {Array.isArray(sec.items) && sec.items.map((it: any, idx: number) => (
                  <MecanicaItem
                    key={idx}
                    item={{ nome: it.nome, custo: it.custo, desc: it.desc, sectionTitle: sec.titulo }}
                    pathwaySlug={pathwaySlug}
                  />
                ))}
              </div>
            </div>
          ))
        ) : legacyItems && Array.isArray(legacyItems) ? (
          <div className="space-y-2">
            {legacyItems.map((item: any, idx: number) => (
              <MecanicaItem key={idx} item={item} pathwaySlug={pathwaySlug} />
            ))}
          </div>
        ) : (
          <div className="text-xs text-zinc-500">Nenhuma mecânica disponível.</div>
        )}
      </div>
    </AccordionSection>
  );
}

// ── Inline usage (paste directly into BeyonderTab) ─────────────────────────
//
// Replace:
//   {mecanicaUnica && (
//     <AccordionSection title={mecanicaUnica.titulo} icon={...}>
//       <div className="space-y-2">
//         {mecanicaUnica.items.map((item: any, idx: number) => (
//           <div key={idx} className="p-3 rounded-lg bg-zinc-800/30 border border-zinc-700/30">
//             <h6 className="text-sm text-zinc-200 mb-1">{item.nome}</h6>
//             <p className="text-xs text-zinc-500">{item.desc}</p>
//           </div>
//         ))}
//       </div>
//     </AccordionSection>
//   )}
//
// With:
//   {mecanicaUnica && (
//     <AccordionSection title={mecanicaUnica.titulo} icon={<Zap className="w-4 h-4 text-blue-400 shrink-0" />}>
//       <div className="space-y-2">
//         {mecanicaUnica.items.map((item: any, idx: number) => (
//           <MecanicaItem key={idx} item={item} idx={idx} />
//         ))}
//       </div>
//     </AccordionSection>
//   )}
//
// And copy parseMechanicMeta, TYPE_STYLES, MecanicaItem into the file.
