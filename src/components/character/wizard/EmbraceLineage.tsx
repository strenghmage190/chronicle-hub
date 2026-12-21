"use client";

import { BookMarked, Crown, Feather, Fingerprint, Flame, HeartHandshake, MapPinOff, Mic, Swords, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { VampModal } from "./V5Poster";
import { subscribeCampaignNpcs } from "@/lib/firebase/wiki";
import { sireFeelings, type SireFeeling } from "@/lib/v5/bloodWeb";
import type { NpcComposite } from "@/lib/v5/types";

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
  feeling: SireFeeling | "";
  onFeeling: (feeling: SireFeeling | "") => void;
}

export function EmbraceLineage({ campaignId, clans, sire, sireClan, onName, onClan, feeling, onFeeling }: Props) {
  const [open,setOpen]=useState(false);
  const [npcs, setNpcs] = useState<NpcComposite[]>([]);
  useEffect(() => campaignId ? subscribeCampaignNpcs(campaignId, false, setNpcs) : undefined, [campaignId]);

  function choose(name: string, clan?: string) {
    onName(name);
    onClan(clans.find(option => option.name === clan)?.name ?? "");
  }

  const known = npcs.filter(npc => npc.name.trim());
  return (
    <fieldset className="mortal-lineage">
      <legend>Quem lhe deu o Abraço?</legend>
      <div className="mortal-lineage-input">
        <input aria-label="Nome do Senhor" className="input-dark" maxLength={120} value={sire}
          onChange={event => choose(event.target.value)} placeholder="Nome do Senhor" />
        <button type="button" className="ritual-disclose" aria-expanded={open} onClick={() => setOpen(!open)}>
          <BookMarked size={15} aria-hidden="true" /> Sugestões de senhores
        </button>
      </div>
      {sireClan && <p className="lineage-badge"><Fingerprint size={15} aria-hidden="true" />↳ Sugestão pro Ato II · {sireClan}</p>}
      {open && <VampModal title="Sugestões de senhores" variant="schrecknet" close={()=>setOpen(false)}><div className="mortal-sire-suggestions" aria-label="Sugestões de senhores">
        {known.map(npc => {
          const clan = clans.find(option => option.name === npc.details?.affiliation)?.name;
          return <button key={npc.id} type="button" aria-pressed={sire === npc.name} onClick={() => {
            choose(npc.name, clan);
            setOpen(false);
          }}><UserRound size={16} aria-hidden="true" /><span>{npc.name}{clan && <small>{clan}</small>}</span></button>;
        })}
        {suggestions.map(({ name, clan, icon: Icon }) => (
          <button key={name} type="button" aria-pressed={sire === name} onClick={() => {
            choose(name, clan);
            setOpen(false);
          }}><Icon size={16} aria-hidden="true" /><span>{name}<small>{clan}</small></span></button>
        ))}
      </div></VampModal>}
      <div className="mortal-chips mortal-feelings" aria-label="Sentimento inicial pelo Senhor" role="group">
        {sireFeelings.map((option, index) => {
          const Icon = [HeartHandshake, Swords, MapPinOff][index];
          return <button key={option} type="button" aria-pressed={feeling === option}
            onClick={() => onFeeling(feeling === option ? "" : option)}>
            <Icon size={15} aria-hidden="true" />{option}
          </button>;
        })}
      </div>
    </fieldset>
  );
}
