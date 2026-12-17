"use client";

import { ImageUpload } from "@/components/ui/ImageUpload";
import type { OrdemAttributeKey, OrdemClass, OrdemDossierMeta } from "@/lib/systems/ordem";
import { OrdemPentagramSvg } from "./OrdemPentagramSvg";

interface OrdemStepAuthProps {
  name: string;
  nex: number;
  survivorStage: number;
  origem: string;
  classe: OrdemClass;
  trilha: string;
  patente: string;
  avatarUrl: string;
  attributes: Record<OrdemAttributeKey, number>;
  dossierMeta: OrdemDossierMeta;
  stampedApproved: boolean;
  onAvatarChange: (url: string) => void;
  onMetaChange: (field: keyof OrdemDossierMeta, value: string) => void;
}

export function OrdemStepAuth({
  name,
  nex,
  survivorStage,
  origem,
  classe,
  trilha,
  patente,
  avatarUrl,
  attributes,
  dossierMeta,
  stampedApproved,
  onAvatarChange,
  onMetaChange,
}: OrdemStepAuthProps) {
  const hasSignature = Boolean(dossierMeta.signature?.trim());
  const showApprovedStamp = stampedApproved || hasSignature;

  return (
    <div className="space-y-6">
      {/* Dados Pessoais Datilografados */}
      <section className="grid gap-3 sm:grid-cols-2">
        {(
          [
            { key: "appearance", label: "Aparência", placeholder: "Traços marcantes, vestimenta, cicatrizes..." },
            { key: "personality", label: "Personalidade", placeholder: "Temperamento, hábitos sob pressão..." },
            { key: "backstory", label: "Histórico", placeholder: "Como cruzou com o Outro Lado e chegou à Ordem..." },
            { key: "goal", label: "Objetivo", placeholder: "O que mantém o agente lutando apesar do medo..." },
          ] as const
        ).map((field) => (
          <label key={field.key} className="block space-y-1">
            <span className="ordem-typewriter text-xs uppercase tracking-wider text-[#4b453b]">
              {field.label}
            </span>
            <textarea
              rows={2}
              value={dossierMeta[field.key] ?? ""}
              onChange={(e) => onMetaChange(field.key, e.target.value)}
              placeholder={field.placeholder}
              className="w-full rounded border border-dashed border-[#141311]/38 bg-[#e3dac9]/65 px-3 py-2 text-xs text-[#141311] placeholder:text-[#4b453b]/55 focus:border-[#8f131b] focus:outline-none"
            />
          </label>
        ))}
      </section>

      {/* Folha Final de Autenticação do Agente */}
      <section className="ordem-dashed-box relative overflow-hidden rounded-md p-4 sm:p-5">
        <div className="grid items-center gap-5 md:grid-cols-[170px_1fr_240px]">
          {/* Moldura Polaroid / 3x4 */}
          <div className="mx-auto w-40 rounded border border-[#141311]/30 bg-[#f6f1e7] p-2 shadow-md">
            <div className="aspect-[3/4] overflow-hidden bg-[#23201c]">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={name || "Foto 3x4 do Agente"}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="ordem-typewriter flex h-full items-center justify-center p-2 text-center text-[10px] text-[#e3dac9]/70">
                  FOTO 3x4 DO AGENTE
                </div>
              )}
            </div>
            <div className="mt-2">
              <ImageUpload
                label="Foto 3x4"
                value={avatarUrl}
                onChange={(url) => onAvatarChange(url ?? "")}
                showPreview={false}
              />
            </div>
          </div>

          {/* Pentagrama Preenchido no Centro */}
          <div className="py-1">
            <OrdemPentagramSvg attributes={attributes} compact />
          </div>

          {/* Resumo Oficial */}
          <div className="space-y-2 text-xs">
            <p className="ordem-typewriter text-[11px] font-bold uppercase tracking-widest text-[#8f131b]">
              Registro de Campo
            </p>
            <div className="space-y-1 border-t border-dashed border-[#141311]/30 pt-2">
              <p>
                <span className="ordem-typewriter text-[#4b453b]">Agente:</span>{" "}
                <strong className="text-[#141311]">{name || "Sem nome"}</strong>
              </p>
              <p>
                <span className="ordem-typewriter text-[#4b453b]">Exposição:</span>{" "}
                <strong className="text-[#141311]">
                  {classe === "Sobrevivente" ? `Estágio ${survivorStage} (0% NEX)` : `${nex}% NEX`}
                </strong>
              </p>
              <p>
                <span className="ordem-typewriter text-[#4b453b]">Origem:</span>{" "}
                <strong className="text-[#141311]">{origem || "Não definida"}</strong>
              </p>
              <p>
                <span className="ordem-typewriter text-[#4b453b]">Classe:</span>{" "}
                <strong className="text-[#141311]">
                  {classe}
                  {trilha ? ` · ${trilha}` : ""}
                </strong>
              </p>
              <p>
                <span className="ordem-typewriter text-[#4b453b]">Patente:</span>{" "}
                <strong className="text-[#141311]">{patente}</strong>
              </p>
            </div>
          </div>
        </div>

        {/* Rodapé: Assine aqui para finalizar */}
        <div className="mt-5 border-t border-dashed border-[#141311]/35 pt-4">
          <label className="block space-y-1">
            <span className="ordem-typewriter text-[11px] uppercase tracking-wider text-[#4b453b]">
              Assine aqui para finalizar (tinta vermelha oficial)
            </span>
            <input
              type="text"
              value={dossierMeta.signature ?? ""}
              onChange={(e) => onMetaChange("signature", e.target.value)}
              placeholder="Assinatura do Agente"
              className="ordem-signature-ink min-h-12 w-full border-b-2 border-[#141311]/45 bg-transparent px-2 py-1 text-3xl focus:border-[#8f131b] focus:outline-none"
            />
          </label>
        </div>

        {showApprovedStamp ? (
          <div className="ordem-approved-stamp ordem-typewriter pointer-events-none absolute right-6 top-6 rounded px-4 py-2 text-sm font-extrabold tracking-widest shadow-lg">
            APROVADO // ORDO REALITAS
          </div>
        ) : null}
      </section>
    </div>
  );
}
