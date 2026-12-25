"use client";

import { SystemSeal } from "../layout/NavigationGlyph";

import { collection, doc, getDoc, getDocs, query, where } from "firebase/firestore";
import { requireFirebaseDb } from "@/lib/firebase/config";
import { getPathwaySymbolSrc } from "@/lib/systems/beyondersAssets";
import { ArrowRight, Brain, Droplet, Heart, Plus, Shield, Sparkles, User, Users, Zap } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { memo, useEffect, useMemo, useState } from "react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { useAuth } from "@/components/providers/AuthProvider";
import { BeyondersSheetBadge } from "@/components/character/BeyondersSheetBadge";
import { CampaignHero } from "@/components/rpg";
import { WodSymbol } from "@/components/rpg/WodSymbol";
import { useToast } from "@/components/ui/ToastProvider";
import { getClanSymbolSrc } from "@/lib/v5/wodAssets";

import { CharacterCreationWizard, useCreationButton } from "./CharacterCreationWizard";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { subscribeCampaignCharacters } from "@/lib/firebase/characters";
import { getTotalHealthMax, normalizeAssimilacaoData } from "@/lib/systems/assimilacao";
import { getSystemMeta } from "@/lib/systems/catalog";
import { etmosSummary,normalizeEtmos } from "@/lib/systems/etmos";
import { normalizeGenericData } from "@/lib/systems/generic";
import { normalizeOrdemData } from "@/lib/systems/ordem";
import { normalizeV20Data } from "@/lib/systems/v20";
import { cn } from "@/lib/utils";
import type { CampaignSystem } from "@/lib/systems/types";
import type { CharacterData } from "@/lib/v5/types";

const NightArchive=dynamic(()=>import("../v5/NightArchive").then(m=>m.NightArchive));
const Enrollment = dynamic(() => import("./etmos/Enrollment"));

const Infectados = dynamic(() => import("./Infectados"));

const OrdemAgentRoster = dynamic(() => import("./OrdemAgentRoster"));

export function CharacterList() {
  const { campaign, member } = useCampaign();
  return <Roster key={JSON.stringify([campaign.id,member.uid,member.role])} />;
}

function Roster() {
  const { campaign, member, isStoryteller } = useCampaign();
  const { user } = useAuth();
  const router = useRouter();
  const { pushToast } = useToast();

  const campaignSystem = campaign.system ?? "vtm_v5";
  const sysMeta = getSystemMeta(campaignSystem);

  const [characters, setCharacters] = useState<CharacterData[]>([]);
  const [loading, setLoading] = useState(true);

  const [exporting, setExporting] = useState(false);
  async function downloadMySheets() {
    if (!user || exporting) return;
    setExporting(true);
    try {
      const ref = collection(requireFirebaseDb(), "campaigns", campaign.id, "characters");
      const owned = await getDocs(query(ref, where("userId", "==", user.uid)));
      const sheets = await Promise.all(owned.docs.map(async snapshot => {
        const data = snapshot.data();
        const sheet = (data.system ?? campaignSystem) === "beyonders"
          ? await getDoc(doc(snapshot.ref, "beyonders", "sheet")) : null;
        return { ...data, id: snapshot.id, ...(sheet?.exists() && { beyondersSheet: sheet.data() }) };
      }));
      const backup = { campaignId: campaign.id, exportedAt: new Date().toISOString(), sheets };
      const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" }));
      const link = document.createElement("a");
      link.href = url;
      link.download = `minhas-fichas-${campaign.id}.json`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      pushToast({title: "Falha ao exportar fichas", description: formatFirebaseError(error), variant: "error"});
    } finally {
      setExporting(false);
    }
  }

  const [manuscript, setManuscript] = useState<number>();
  const [quick, setQuick] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const creation = useCreationButton(campaign, () => setCreateOpen(true));

  useEffect(() => {
    setLoading(true);
    const unsub = subscribeCampaignCharacters(
      campaign.id,
      (list) => {
        setCharacters(list);
        setLoading(false);
      },
      (err) => {
        setLoading(false);
        pushToast({
          title: "Erro ao carregar fichas",
          description: formatFirebaseError(err),
          variant: "error",
        });
      },
      true,
    );
    return () => unsub();
  }, [campaign.id, pushToast]);

  const { active, memorials, stats } = useMemo(() => {
    const active: CharacterData[] = [];
    const memorials: CharacterData[] = [];
    let mine = 0;
    for (const character of characters) {
      if (character.assimilationMemorialAt) memorials.push(character);
      else {
        active.push(character);
        if (character.userId === user?.uid) mine++;
      }
    }
    const stats = [
      { value: active.length, label: active.length === 1 ? "Ficha ativa" : "Fichas ativas", accent: true },
      { value: mine, label: mine === 1 ? "Sua" : "Suas" },
    ];
    return { active, memorials, stats };
  }, [characters, user?.uid]);

  return <>
    {campaignSystem==="vtm_v5"?<NightArchive rows={active} loading={loading} download={downloadMySheets} exporting={exporting}/>: campaignSystem === "assimilacao" ? <Infectados campaignId={campaign.id} uid={user?.uid} master={isStoryteller}
      characters={characters} loading={loading} create={creation.button.onClick} pending={creation.pending}
      download={downloadMySheets} exporting={exporting} /> : campaignSystem === "etmos" ? <Enrollment characters={active} campaignId={campaign.id}
      uid={user?.uid} master={isStoryteller} proezas={campaign.etmosProezas}
      loading={loading} exporting={exporting} download={downloadMySheets}
      create={(fast, index) => {setManuscript(index); setQuick(fast); creation.button.onClick();}} /> : campaignSystem === "ordem_paranormal" ? <OrdemAgentRoster campaignId={campaign.id}
      uid={user?.uid} master={isStoryteller} characters={active} loading={loading}
      create={creation.button.onClick} pending={creation.pending}
      download={downloadMySheets} exporting={exporting} /> : (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-5 sm:px-6 sm:py-7">
      <CampaignHero
        title={member.role === "storyteller" ? "Fichas da Mesa" : "Fichas de Personagem"}
        epigraph={`Sincronização em tempo real para ${sysMeta.name}.`}
        stats={loading ? [] : stats}
        actions={
          <div className="flex flex-wrap gap-2">
          {user && characters.some(character => character.userId === user.uid) && (
            <button type="button" className="btn-ghost-glass h-10 rounded-xl px-4 text-xs font-semibold"
              disabled={exporting} onClick={downloadMySheets}>
              {exporting ? "Exportando…" : "Exportar minhas fichas"}
            </button>
          )}
          <button
            type="button"
            {...creation.button}
            className="btn-accent inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold"
          >
            <Plus className="h-4 w-4" strokeWidth={2} />
            {creation.pending ? "Abrindo…" : "Nova Ficha"}
          </button>
          </div>
        }
      />

      {loading ? (
        <div role="status" aria-label="Carregando fichas" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="surface-glass h-48 motion-safe:animate-pulse rounded-[var(--radius-card)]" />
          ))}
        </div>
      ) : active.length === 0 ? (
        <div className="surface-glass rounded-[var(--radius-card)] p-10 text-center">
          <Users className="mx-auto mb-3 h-10 w-10 text-[var(--text-muted)]" strokeWidth={1.5} />
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Nenhuma ficha ativa
          </h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-[var(--text-secondary)]">
            Crie sua ficha no sistema {sysMeta.shortName} com sincronização automática entre jogadores e Mestre.
          </p>
          <button
            type="button"
            {...creation.button}
            className="btn-accent mt-5 inline-flex h-10 items-center gap-2 rounded-xl px-4 text-xs font-semibold"
          >
            <Plus className="h-4 w-4" />
            {creation.pending ? "Abrindo…" : "Criar ficha"}
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {active.map((char) => (
            <CharacterListCard key={char.id} char={char} campaignId={campaign.id}
              campaignSystem={campaignSystem} proezas={campaign.etmosProezas} isMine={char.userId === user?.uid} />
          ))}
        </div>
      )}

      {memorials.length > 0 && (
        <section aria-labelledby="character-memorials" className="space-y-3">
          <h2 id="character-memorials" className="font-display text-xl">Memorial</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {memorials.map((char) => (
              <CharacterListCard key={char.id} char={char} campaignId={campaign.id}
                campaignSystem={campaignSystem} proezas={campaign.etmosProezas} isMine={char.userId === user?.uid} />
            ))}
          </div>
        </section>
      )}

    </div>)}
      {createOpen && user ? (
        <CharacterCreationWizard
          open={createOpen}
          etmosManuscript={manuscript}
          initialMode={quick ? "quick" : undefined}
          onClose={() => setCreateOpen(false)}
          campaign={campaign}
          userId={user.uid}
          defaultPlayerName={member.displayName}
          isStoryteller={isStoryteller}
          onCreated={(id) => router.push(`/c/${campaign.id}/characters/${id}`)}
        />
      ) : null}
    </>;
}

export const CharacterListCard = memo(function CharacterListCard({ char, campaignId, campaignSystem, proezas, isMine, beyondersPathway }: {
  char: CharacterData;
  campaignId: string;
  campaignSystem: CampaignSystem;
  proezas?: boolean;
  isMine: boolean;
  beyondersPathway?: string;
}) {
  const pathway = String(char.systemData?.pathway ?? "");
  const symbol = getPathwaySymbolSrc(pathway);
  const charSystem = char.system ?? campaignSystem;
  const ordemData =
    charSystem === "ordem_paranormal" ? normalizeOrdemData(char.systemData) : null;
  const v20Data =
    charSystem === "vtm_v20"
      ? normalizeV20Data(char.systemData, char.generation)
      : null;
  const assimData =
    charSystem === "assimilacao" ? normalizeAssimilacaoData(char.systemData) : null;
  const genericData =
    charSystem === "generic" ? normalizeGenericData(char.systemData) : null;

  const healthLeft = Math.max(
    0,
    char.healthMax - char.healthSuperficial - char.healthAggravated
  );
  const wpLeft = Math.max(
    0,
    char.willpowerMax - char.willpowerSuperficial - char.willpowerAggravated
  );

  return (
    <Link
      href={`/c/${campaignId}/characters/${char.id}`}
      data-interactive="true"
      data-system={charSystem}
      className={cn(
        "cv-card rpg-panel group flex min-w-0 flex-col justify-between p-4",
        charSystem === "vtm_v5" && char.hunger >= 5 && "animate-hunger-pulse border-red-600/80"
      )}
    >
      <span className="rpg-corner" data-pos="tl" aria-hidden="true" />
      <span className="rpg-corner" data-pos="tr" aria-hidden="true" />
      <span className="rpg-corner" data-pos="bl" aria-hidden="true" />
      <span className="rpg-corner" data-pos="br" aria-hidden="true" />
      <div>
        <div className="flex items-start gap-3.5">
          {charSystem === "beyonders" && symbol &&
            <img className="h-10 w-10 object-contain" alt={pathway} src={symbol} />}
          {char.avatarUrl ? (
            <img
              src={char.avatarUrl}
              alt={char.name}
              className="rpg-portrait h-16 w-16 shrink-0 object-cover"
            />
          ) : (
            <div
              className="rpg-portrait font-display flex h-16 w-16 shrink-0 items-center justify-center text-xl font-semibold text-[var(--text-primary)]"
              style={{
                backgroundImage:
                  "radial-gradient(circle at 30% 25%, var(--accent-soft), rgba(10,10,14,0.95))",
              }}
            >
              {char.name.slice(0, 1).toUpperCase()}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display truncate text-lg font-semibold text-[var(--text-primary)] group-hover:text-white">
                {char.name}
              </h2>
              {isMine ? (
                <span className="shrink-0 rounded-full border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--accent-muted)]">
                  Sua
                </span>
              ) : null}
            </div>

            {charSystem === "vtm_v5" || charSystem === "vtm_v20" ? (
              <p className="flex items-center gap-1.5 text-xs font-medium text-rose-300">
                <WodSymbol
                  src={getClanSymbolSrc(char.clan)}
                  alt={char.clan}
                  className="h-3.5 w-3.5 text-rose-300"
                />
                {char.clan} · <span className="font-mono-num">{char.generation}ª</span> Ger.
              </p>
            ) : charSystem === "ordem_paranormal" && ordemData ? (
              <p className="text-xs font-medium text-cyan-300">
                {ordemData.classe} ·{" "}
                <span className="font-mono-num">NEX {ordemData.nex}%</span>
              </p>
            ) : charSystem === "assimilacao" && assimData ? (
              <p className="text-xs font-medium text-amber-300">
                {assimData.ocupacao || "Infectado"} ·{" "}
                <span className="font-mono-num">
                  Det {assimData.determinationLevel} / Assim {assimData.assimilationLevel}
                </span>
              </p>
            ) : (
              <p className="text-xs font-medium text-[var(--text-secondary)]">
                {charSystem === "etmos" ? normalizeEtmos(char.systemData).world+" · Nível "+normalizeEtmos(char.systemData).level : charSystem === "beyonders" ? (beyondersPathway ?? <BeyondersSheetBadge campaignId={campaignId} characterId={char.id} ownerId={char.userId} field="pathway" />) : [genericData?.archetype || "Personagem", genericData?.levelLabel].filter(Boolean).join(" · ")}
              </p>
            )}

            <p className="mt-1 flex items-center gap-1 truncate text-xs text-[var(--text-muted)]">
              <User className="h-3 w-3" />
              {char.playerName || "Sem jogador"}
            </p>
          </div>
        </div>

        {char.concept ? (
          <p className="mt-3 line-clamp-1 text-xs text-[var(--text-secondary)] italic">
            &ldquo;{char.concept}&rdquo;
          </p>
        ) : null}
      </div>

      <div className="mt-4 space-y-2.5 border-t border-white/[0.08] pt-3">
        {char.assimilationMemorialAt ? (
          <p className="text-sm text-[var(--text-secondary)]">Perdido para a Assimilação · Ficha arquivada</p>
        ) : charSystem === "vtm_v5" ? (
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/65 px-2 py-1.5">
              <p className="flex items-center justify-center gap-1 text-[10px] text-[var(--text-muted)]">
                <Heart className="h-3 w-3 text-rose-400" />
                Vital.
              </p>
              <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                {healthLeft}/{char.healthMax}
              </p>
            </div>
            <div className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/65 px-2 py-1.5">
              <p className="flex items-center justify-center gap-1 text-[10px] text-[var(--text-muted)]">
                <Shield className="h-3 w-3 text-violet-400" />
                FdV
              </p>
              <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                {wpLeft}/{char.willpowerMax}
              </p>
            </div>
            <div className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/65 px-2 py-1.5">
              <p className="flex items-center justify-center gap-1 text-[10px] text-[var(--text-muted)]">
                <Droplet className="h-3 w-3 text-rose-500" />
                Fome
              </p>
              <p
                className={cn(
                  "font-mono-num text-xs font-semibold",
                  char.hunger >= 5 ? "text-rose-400" : "text-[var(--text-primary)]"
                )}
              >
                {char.hunger}/5
              </p>
            </div>
          </div>
        ) : charSystem === "vtm_v20" && v20Data ? (
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/65 px-2 py-1.5">
              <p className="flex items-center justify-center gap-1 text-[10px] text-[var(--text-muted)]">
                <Droplet className="h-3 w-3 text-rose-500" />
                Sangue
              </p>
              <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                {v20Data.bloodPoolCurrent}/{v20Data.bloodPoolMax}
              </p>
            </div>
            <div className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/65 px-2 py-1.5">
              <p className="flex items-center justify-center gap-1 text-[10px] text-[var(--text-muted)]">
                <Shield className="h-3 w-3 text-violet-400" />
                FdV
              </p>
              <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                {v20Data.willpowerTemp}/{v20Data.willpowerPerm}
              </p>
            </div>
            <div className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/65 px-2 py-1.5">
              <p className="flex items-center justify-center gap-1 text-[10px] text-[var(--text-muted)]">
                <Heart className="h-3 w-3 text-amber-400" />
                Trilha
              </p>
              <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                {v20Data.pathRating}/10
              </p>
            </div>
          </div>
        ) : charSystem === "ordem_paranormal" && ordemData ? (
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/65 px-2 py-1.5">
              <p className="flex items-center justify-center gap-1 text-[10px] text-[var(--text-muted)]">
                <Heart className="h-3 w-3 text-rose-400" />
                PV
              </p>
              <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                {ordemData.pvCurrent}/{ordemData.pvMax}
              </p>
            </div>
            <div className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/65 px-2 py-1.5">
              <p className="flex items-center justify-center gap-1 text-[10px] text-[var(--text-muted)]">
                <Brain className="h-3 w-3 text-cyan-400" />
                SAN
              </p>
              <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                {ordemData.sanCurrent}/{ordemData.sanMax}
              </p>
            </div>
            <div className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/65 px-2 py-1.5">
              <p className="flex items-center justify-center gap-1 text-[10px] text-[var(--text-muted)]">
                <Zap className="h-3 w-3 text-amber-400" />
                PE
              </p>
              <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                {ordemData.peCurrent}/{ordemData.peMax}
              </p>
            </div>
          </div>
        ) : charSystem === "assimilacao" && assimData ? (
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/65 px-2 py-1.5">
              <p className="flex items-center justify-center gap-1 text-[10px] text-[var(--text-muted)]">
                <Heart className="h-3 w-3 text-rose-400" />
                Saúde
              </p>
              <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                {Math.max(
                  0,
                  getTotalHealthMax(
                    assimData.instincts.potencia,
                    assimData.instincts.resolucao
                  ) - assimData.healthDamage
                )}
                /
                {getTotalHealthMax(
                  assimData.instincts.potencia,
                  assimData.instincts.resolucao
                )}
              </p>
            </div>
            <div className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/65 px-2 py-1.5">
              <p className="text-[10px] text-cyan-300">Determinação</p>
              <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                {assimData.determinationPoints}/{assimData.determinationLevel}
              </p>
            </div>
            <div className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/65 px-2 py-1.5">
              <p className="text-[10px] text-amber-300">Assimilação</p>
              <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                {assimData.assimilationPoints}/{assimData.assimilationLevel}
              </p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2 text-center">
            {charSystem === "etmos" && <span className="col-span-3 text-xs">{etmosSummary(normalizeEtmos(char.systemData),proezas)}</span>}
            {(genericData?.resources ?? []).slice(0, 3).map((res) => (
              <div
                key={res.id}
                className="rounded-[var(--radius-control)] border border-[var(--border)] bg-[var(--bg-base)]/65 px-2 py-1.5"
              >
                <p className="truncate text-[10px] text-[var(--text-muted)]">
                  {res.label}
                </p>
                <p className="font-mono-num text-xs font-semibold text-[var(--text-primary)]">
                  {res.current}/{res.max}
                </p>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between text-xs">
          <span className="font-mono-num inline-flex items-center gap-1 text-amber-300/90">
            <Sparkles className="h-3 w-3" />
            {char.xpCurrent} XP disp.
          </span>
          <span className="inline-flex items-center gap-1 text-[var(--accent-muted)] group-hover:text-white">
            <SystemSeal system={charSystem} /> Abrir ficha <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
});
