"use client";

import {
  ArrowRight,
  BookOpen,
  Compass,
  FileText,
  FolderArchive,
  Plus,
  ScrollText,
  Square,
  Users,
} from "lucide-react";
import { NightHub } from "@/components/v5/NightHub";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { InitiativeTracker } from "@/components/live/InitiativeTracker";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { VitalSigns } from "@/components/character/VitalSigns";
import { CampaignHero, RpgPanel } from "@/components/rpg";
import { MentionText } from "@/components/wiki/MentionText";
import { subscribeCampaignCharacters } from "@/lib/firebase/characters";
import { subscribeCampaignSessions } from "@/lib/firebase/diary";
import { subscribeCampaignDocuments } from "@/lib/firebase/documents";
import {
  subscribeCampaignFactions,
  subscribeCampaignLocations,
  subscribeCampaignNpcs,
} from "@/lib/firebase/wiki";
import { getSystemMeta } from "@/lib/systems/catalog";
import { getTotalHealthMax, normalizeAssimilacaoData } from "@/lib/systems/assimilacao";
import {normalizeEtmos,etmosSummary} from "@/lib/systems/etmos";
import { normalizeGenericData } from "@/lib/systems/generic";
import { normalizeOrdemData } from "@/lib/systems/ordem";
import { normalizeV20Data } from "@/lib/systems/v20";
import type {
  CampaignFaction,
  CampaignLocation,
  CharacterData,
  DiscoveredDocument,
  NpcComposite,
  SessionEntry,
} from "@/lib/v5/types";
import { buildCampaignMentionTargets } from "@/lib/wiki/mentions";

export function PlayerChronicleHome() {
  const { campaign, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const sysMeta = getSystemMeta(campaign.system ?? "vtm_v5");

  const [characters, setCharacters] = useState<CharacterData[]>([]);
  const [sessions, setSessions] = useState<SessionEntry[]>([]);
  const [documents, setDocuments] = useState<DiscoveredDocument[]>([]);
  const [npcs, setNpcs] = useState<NpcComposite[]>([]);
  const [factions, setFactions] = useState<CampaignFaction[]>([]);
  const [locations, setLocations] = useState<CampaignLocation[]>([]);

  useEffect(() => {
    const u1 = subscribeCampaignCharacters(campaign.id, setCharacters);
    const u2 = subscribeCampaignSessions(campaign.id, isStoryteller, setSessions);
    const u3 = subscribeCampaignDocuments(
      campaign.id,
      isStoryteller,
      user?.uid ?? "",
      setDocuments
    );
    const u4 = subscribeCampaignNpcs(campaign.id, isStoryteller, setNpcs);
    const u5 = subscribeCampaignFactions(campaign.id, isStoryteller, setFactions);
    const u6 = subscribeCampaignLocations(campaign.id, isStoryteller, setLocations);
    return () => {
      u1();
      u2();
      u3();
      u4();
      u5();
      u6();
    };
  }, [campaign.id, isStoryteller, user?.uid]);

  const myCharacters = useMemo(
    () => characters.filter((c) => c.userId === user?.uid),
    [characters, user?.uid]
  );

  const latestSession = useMemo(() => {
    if (sessions.length === 0) return null;
    return [...sessions].sort((a, b) => b.sessionNumber - a.sessionNumber)[0] ?? null;
  }, [sessions]);

  const openQuests = useMemo(() => {
    const out: Array<{ sessionNumber: number; title: string; text: string; id: string }> = [];
    for (const s of sessions) {
      for (const q of s.activeQuests ?? []) {
        if (!q.completed) {
          out.push({
            id: `${s.id}-${q.id}`,
            sessionNumber: s.sessionNumber,
            title: s.title,
            text: q.text,
          });
        }
      }
    }
    return out;
  }, [sessions]);

  const mentionTargets = useMemo(
    () => buildCampaignMentionTargets(campaign.id, npcs, factions, locations),
    [campaign.id, npcs, factions, locations]
  );

  const primaryChar = myCharacters[0];
  const base = `/c/${campaign.id}`;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-5 sm:px-6 sm:py-7">
      {(campaign.system ?? "vtm_v5")==="vtm_v5" ? <NightHub key={campaign.id}/> : <CampaignHero
        title={campaign.name}
        epigraph={campaign.description || `Crônica em andamento no sistema ${sysMeta.name}.`}
        compact={false}
        stats={[
          { label: "Fichas na mesa", value: characters.length },
          { label: "Sessões registradas", value: sessions.length },
          { label: "Documentos", value: documents.length },
        ]}
        actions={
          primaryChar ? (
            <Link
              href={`${base}/characters/${primaryChar.id}`}
              className="btn-accent inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold"
            >
              <ScrollText className="h-4 w-4" />
              Abrir minha ficha ({primaryChar.name})
            </Link>
          ) : (
            <Link
              href={`${base}/characters`}
              className="btn-accent inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold"
            >
              <Plus className="h-4 w-4" />
              Criar minha ficha
            </Link>
          )
        }
      />}

      {/* Live Initiative Banner when Storyteller activates a scene */}
      <InitiativeTracker campaignId={campaign.id} isStoryteller={false} system={campaign.system} characters={campaign.system === "beyonders" ? characters : undefined} compact />

      {/* Player's own characters */}
      {myCharacters.length > 0 ? (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              {campaign.system === "assimilacao" ? "Seus Infectados" : "Seu Personagem"}
            </h2>
            <Link
              href={`${base}/characters`}
              className="text-xs text-[var(--accent-muted)] hover:underline"
            >
              Ver todas as fichas
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {myCharacters.map((char) => {
              const charSystem = char.system ?? campaign.system ?? "vtm_v5";
              const ordem = charSystem === "ordem_paranormal" ? normalizeOrdemData(char.systemData) : null;
              const assim = charSystem === "assimilacao" ? normalizeAssimilacaoData(char.systemData) : null;
              const v20 = charSystem === "vtm_v20" ? normalizeV20Data(char.systemData, char.generation) : null;
              const orador = charSystem==="etmos"?normalizeEtmos(char.systemData):null;
              const gen = charSystem === "generic" ? normalizeGenericData(char.systemData) : null;
              const healthLeft = Math.max(0, char.healthMax - char.healthSuperficial - char.healthAggravated);

              if (assim) {
                const max = getTotalHealthMax(assim.instincts.potencia, assim.instincts.resolucao);
                return (
                  <RpgPanel key={char.id} interactive>
                    <Link className="field-infected grid gap-3 p-4" href={`${base}/characters/${char.id}`}>
                      <div className="flex items-center gap-3">
                        {char.avatarUrl && (
                          <img src={char.avatarUrl} loading="lazy" alt="" width={52} height={52}
                            className="h-[52px] w-[52px] shrink-0 object-cover" />
                        )}
                        <div className="min-w-0 flex-1">
                          <h3 className="font-display text-xl font-semibold">{char.name}</h3>
                          <p className="text-sm text-[var(--text-secondary)]">{assim.ocupacao || "Infectado"}</p>
                        </div>
                        <ArrowRight className="h-5 w-5 shrink-0 text-[var(--accent-muted)]" />
                      </div>
                      <VitalSigns data={assim} />
                      <div className="font-mono-num flex flex-wrap justify-between gap-2 text-xs text-[var(--text-secondary)]">
                        <span>Saúde total {Math.max(0, max - assim.healthDamage)}/{max}</span>
                        <span>Det. {assim.determinationPoints}/{assim.determinationLevel}</span>
                        <span>Assim. {assim.assimilationPoints}/{assim.assimilationLevel}</span>
                      </div>
                    </Link>
                  </RpgPanel>
                );
              }

              return (
                <RpgPanel key={char.id} interactive className="p-4">
                  <Link
                    href={`${base}/characters/${char.id}`}
                    className="flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <h3 className="font-display truncate text-lg font-semibold text-[var(--text-primary)]">
                        {char.name}
                      </h3>
                      <p className="text-xs text-[var(--text-secondary)]">
                        {charSystem === "vtm_v5" || charSystem === "vtm_v20"
                          ? `${char.clan} · ${char.generation}ª Geração`
                          : charSystem === "ordem_paranormal" && ordem
                            ? `${ordem.classe} · NEX ${ordem.nex}%`
                            : orador?orador.world+" · Nível "+orador.level:gen?.archetype || "Personagem"}
                      </p>
                      <p className="font-mono-num mt-1.5 text-xs text-[var(--text-muted)]">
                        {charSystem === "vtm_v5"
                          ? `Vitalidade ${healthLeft}/${char.healthMax} · Fome ${char.hunger}/5 · Humanidade ${char.humanity}`
                          : charSystem === "vtm_v20" && v20
                            ? `Sangue ${v20.bloodPoolCurrent}/${v20.bloodPoolMax} · FdV ${v20.willpowerTemp}/${v20.willpowerPerm}`
                            : charSystem === "ordem_paranormal" && ordem
                              ? `PV ${ordem.pvCurrent}/${ordem.pvMax} · SAN ${ordem.sanCurrent}/${ordem.sanMax} · PE ${ordem.peCurrent}/${ordem.peMax}`
                              : orador?etmosSummary(orador,campaign.etmosProezas): `XP disp.: ${char.xpCurrent}`}
                      </p>
                    </div>
                    <ArrowRight className="h-5 w-5 shrink-0 text-[var(--accent-muted)]" />
                  </Link>
                </RpgPanel>
              );
            })}
          </div>
        </section>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Latest Session Summary */}
        <RpgPanel className="space-y-3 p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display flex items-center gap-2 text-lg font-semibold text-[var(--text-primary)]">
              <BookOpen className="h-4 w-4 text-[var(--accent-muted)]" />
              Última Sessão
            </h2>
            <Link href={`${base}/diary`} className="text-xs text-[var(--accent-muted)] hover:underline">
              Timeline completa
            </Link>
          </div>
          {latestSession ? (
            <div className="space-y-2">
              <p className="text-xs text-[var(--text-muted)]">
                Sessão #{String(latestSession.sessionNumber).padStart(2, "0")}
                {latestSession.inGameDate ? ` · ${latestSession.inGameDate}` : ""}
              </p>
              <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                {latestSession.title}
              </h3>
              <div className="rpg-prose">
                <MentionText
                  text={latestSession.summary}
                  targets={mentionTargets}
                  emptyFallback="Sem resumo registrado ainda."
                />
              </div>
            </div>
          ) : (
            <p className="text-sm text-[var(--text-muted)]">
              Nenhuma sessão publicada pelo Mestre ainda.
            </p>
          )}
        </RpgPanel>

        {/* Active Clues & Objectives */}
        <RpgPanel className="space-y-3 p-5">
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Pistas & Objetivos Ativos
          </h2>
          {openQuests.length === 0 ? (
            <p className="text-sm text-[var(--text-muted)]">
              Nenhum objetivo aberto registrado nas sessões publicadas.
            </p>
          ) : (
            <ul className="space-y-2">
              {openQuests.slice(0, 8).map((q) => (
                <li
                  key={q.id}
                  className="flex items-start gap-2 rounded-xl border border-[var(--border)] bg-[var(--bg-base)]/50 px-3 py-2 text-sm text-[var(--text-primary)]"
                >
                  <Square className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-muted)]" />
                  <div>
                    <p>{q.text}</p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      Sessão #{String(q.sessionNumber).padStart(2, "0")} · {q.title}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </RpgPanel>
      </div>

      {/* Latest Documents & World Shortcuts */}
      <div className="grid gap-4 sm:grid-cols-3">
        <RpgPanel interactive className="p-4">
          <Link href={`${base}/map`} className="flex items-center justify-between gap-3">
            <div>
              <p className="font-display text-base font-semibold text-[var(--text-primary)]">
                Mapa de Territórios
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Domínios, refúgios e pontos descobertos
              </p>
            </div>
            <Compass className="h-6 w-6 shrink-0 text-[var(--accent-muted)]" />
          </Link>
        </RpgPanel>

        <RpgPanel interactive className="p-4">
          <Link href={`${base}/npcs`} className="flex items-center justify-between gap-3">
            <div>
              <p className="font-display text-base font-semibold text-[var(--text-primary)]">
                NPCs ({npcs.length})
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Contatos, aliados e figuras da cidade
              </p>
            </div>
            <Users className="h-6 w-6 shrink-0 text-[var(--accent-muted)]" />
          </Link>
        </RpgPanel>

        <RpgPanel interactive className="p-4">
          <Link href={`${base}/documents`} className="flex items-center justify-between gap-3">
            <div>
              <p className="font-display text-base font-semibold text-[var(--text-primary)]">
                Documentos ({documents.length})
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                Pistas e dossiês revelados à mesa
              </p>
            </div>
            <FolderArchive className="h-6 w-6 shrink-0 text-[var(--accent-muted)]" />
          </Link>
        </RpgPanel>
      </div>

      {documents.length > 0 ? (
        <section className="space-y-3">
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Últimos Documentos Revelados
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {documents.slice(0, 3).map((docItem) => (
              <RpgPanel key={docItem.id} interactive className="p-3.5">
                <Link href={`${base}/documents`} className="flex items-start gap-3">
                  <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[var(--accent-muted)]" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                      {docItem.title}
                    </p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-[var(--text-secondary)]">
                      {docItem.description || "Documento disponível no acervo."}
                    </p>
                  </div>
                </Link>
              </RpgPanel>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
