"use client";

import { BookMarked, Crown, Feather, Fingerprint, Flame, Mic, Shield, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { subscribeCampaignNpcs } from "@/lib/firebase/wiki";
import { getClanSymbolSrc } from "@/lib/v5/wodAssets";
import type { NpcComposite } from "@/lib/v5/types";
import { WodSymbol } from "@/components/rpg/WodSymbol";

const suggestions = [
  { name: "Beatriz Ferro", role: "Líder de um sindicato", clan: "Brujah", icon: Flame },
  { name: "Dante Valença", role: "Patrono de uma fundação", clan: "Ventrue", icon: Crown },
  { name: "Luzia Vidal", role: "Cantora da última sessão", clan: "Toreador", icon: Mic },
  { name: "Vicente Rato", role: "Corretor de segredos", clan: "Nosferatu", icon: Fingerprint },
  { name: "Irene Moura", role: "Arquivista do oculto", clan: "Tremere", icon: BookMarked },
  { name: "Nara dos Trilhos", role: "Guia dos arredores", clan: "Gangrel", icon: Feather },
];

interface Props {
  campaignId: string;
  clans: { name: string }[];
  sire: string;
  sireClan: string;
  onName: (name: string) => void;
  onClan: (clan: string) => void;
}

export function EmbraceLineage({ campaignId, clans, sire, sireClan, onName, onClan }: Props) {
  const [npcs, setNpcs] = useState<NpcComposite[]>([]);
  useEffect(() => subscribeCampaignNpcs(campaignId, false, setNpcs), [campaignId]);

  function choose(name: string, clan?: string) {
    onName(name);
    onClan(clans.find(option => option.name === clan)?.name ?? "");
  }

  return (
    <div className="blood-ritual">
      <fieldset className="mortal-picker">
        <legend>Quem lhe deu o Abraço?</legend>
        <label>Nome do seu senhor
          <input className="input-dark" maxLength={120} value={sire} onChange={event => onName(event.target.value)}
            placeholder="Escreva um nome ou escolha abaixo" />
        </label>
        {npcs.length > 0 && <details open>
          <summary>Personagens conhecidos da crônica</summary>
          <div className="mortal-lives">
            {npcs.map(npc => (
              <button key={npc.id} type="button" aria-pressed={sire === npc.name}
                onClick={() => choose(npc.name, npc.details?.affiliation)}>
                <UserRound aria-hidden="true" size={20} />{npc.name}
              </button>
            ))}
          </div>
        </details>}
        <details open={!npcs.length}>
          <summary>Sugestões de senhores</summary>
          <div className="mortal-lives">
            {suggestions.map(({ name, role, clan, icon: Icon }) => (
              <button key={name} type="button" aria-pressed={sire === name} onClick={() => choose(name, clan)}>
                <Icon size={22} aria-hidden="true" />
                <span>{name}<small className="block">{role} · {clan}</small></span>
              </button>
            ))}
          </div>
        </details>
      </fieldset>
      <fieldset className="mortal-picker">
        <legend>Clã do senhor</legend>
        <p className="mb-2">Ao escolher, você também define o clã inicial da sua ficha.</p>
        <div className="mortal-lives">
          <button type="button" aria-pressed={!sireClan} onClick={() => onClan("")}>
            <UserRound aria-hidden="true" size={20} />Desconhecido
          </button>
          {clans.map(({ name }) => {
            const src = getClanSymbolSrc(name);
            const vector = src?.startsWith("/images/wod/clans/") && !src.includes("-classic") ? src.replace(".webp", ".svg") : null;
            return <button type="button" key={name} aria-pressed={sireClan === name} onClick={() => onClan(name)}>
              {vector ? <WodSymbol src={vector} className="size-6 text-[var(--accent)]" /> : <Shield size={22} aria-hidden="true" />}
              {name}
            </button>;
          })}
        </div>
      </fieldset>
    </div>
  );
}
