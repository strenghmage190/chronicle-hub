"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { Clock, Music, Pause, Play, Plus, Trash2 } from "lucide-react";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { calendarToday } from "@/lib/firebase/scenePlans";
import { useAuth } from "@/components/providers/AuthProvider";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import {
  DEFAULT_WORLD_CLOCK,
  publishSoundtrack,
  publishWorldClock,
  subscribeSoundtrack,
  subscribeWorldClock,
} from "@/lib/firebase/live";
import { advanceCampaignRefugesOnNewDay } from "@/lib/firebase/refugeCycle";
import { refugeMapId } from "@/lib/map/refugeMap";
import { cn, safeUuid } from "@/lib/utils";
import type {
  CampaignSoundtrack,
  CampaignWorldClock,
  WorldClockPeriod,
  WorldClockSeason,
  WorldClockWeather,
} from "@/lib/v5/types";

interface SavedTrack {
  id: string;
  title: string;
  url: string;
  sceneTag: string;
}

const PERIOD_ORDER: WorldClockPeriod[] = ["madrugada", "manha", "tarde", "noite"];
const PERIOD_LABELS: Record<WorldClockPeriod, string> = {
  madrugada: "Madrugada",
  manha: "Manhã",
  tarde: "Tarde",
  noite: "Noite",
};

const SEASON_LABELS: Record<WorldClockSeason, string> = {
  primavera: "Primavera",
  verao: "Verão",
  outono: "Outono",
  inverno: "Inverno",
};

const WEATHER_LABELS: Record<WorldClockWeather, string> = {
  limpo: "Limpo",
  nublado: "Nublado",
  chuva: "Chuva",
  tempestade: "Tempestade",
  neblina: "Neblina",
  calor: "Calor",
  frio: "Frio",
};

interface LiveTableControlsModalProps {
  open: boolean;
  onClose: () => void;
  prepareTrack?: (url: string) => void;
  campaignId: string;
  system: string;
}

export function LiveTableControlsModal({
  open,
  onClose,
  prepareTrack,
  campaignId,
  system,
}: LiveTableControlsModalProps) {
  const { user } = useAuth();
  const { campaign } = useCampaign();
  const { pushToast } = useToast();
  const [tab, setTab] = useState<"clock" | "sound">("clock");
  const [clock, setClock] = useState<CampaignWorldClock>(DEFAULT_WORLD_CLOCK);
  const [soundtrack, setSoundtrack] = useState<CampaignSoundtrack | null>(null);
  const [saving, setSaving] = useState(false);

  const playlistKey = `chronicle:playlist:${campaignId}`;
  const [playlist, setPlaylist] = useState<SavedTrack[]>([]);
  const [newTitle, setNewTitle] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const [newTag, setNewTag] = useState("Exploração");

  useEffect(() => {
    if (!open) return;
    const u1 = subscribeWorldClock(campaignId, (c) => {
      if (c) setClock(c);
    });
    const u2 = subscribeSoundtrack(campaignId, setSoundtrack);
    try {
      const raw = localStorage.getItem(playlistKey);
      if (raw) setPlaylist(JSON.parse(raw) as SavedTrack[]);
    } catch {
      // ignore
    }
    return () => {
      u1();
      u2();
    };
  }, [open, campaignId, playlistKey]);

  const savePlaylist = (next: SavedTrack[]) => {
    setPlaylist(next);
    try {
      localStorage.setItem(playlistKey, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleSaveClock = async (next: CampaignWorldClock) => {
    setSaving(true);
    try {
      const dayAdvanced = next.day > clock.day;
      await publishWorldClock(campaignId, next);
      let refugesUpdated = 0;
      if (dayAdvanced && system === "assimilacao" && user?.uid) {
        refugesUpdated = await advanceCampaignRefugesOnNewDay(campaignId, user.uid);
      }
      setClock(next);
      pushToast({
        title: refugesUpdated > 0
          ? "Relógio atualizado e ciclo diário dos Refúgios processado"
          : "Relógio e clima sincronizados com a mesa",
        variant: "success",
      });
    } catch (err) {
      pushToast({
        title: err instanceof Error ? err.message : "Erro ao atualizar relógio",
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAdvancePeriod = () => {
    const idx = PERIOD_ORDER.indexOf(clock.period);
    const nextIdx = (idx + 1) % PERIOD_ORDER.length;
    const nextDay = nextIdx === 0 ? clock.day + 1 : clock.day;
    void handleSaveClock({
      ...clock,
      day: nextDay,
      period: PERIOD_ORDER[nextIdx],
    });
  };

  const handleAddTrack = (e: FormEvent) => {
    e.preventDefault();
    if (!newUrl.trim()) return;
    const item: SavedTrack = {
      id: safeUuid(),
      title: newTitle.trim() || "Faixa sem título",
      url: newUrl.trim(),
      sceneTag: newTag.trim() || "Ambiente",
    };
    savePlaylist([...playlist, item]);
    setNewTitle("");
    setNewUrl("");
  };

  const handleBroadcastTrack = async (track: SavedTrack, play: boolean) => {
    setSaving(true);
    try {
      await publishSoundtrack(campaignId, {
        title: track.title,
        url: track.url,
        sceneTag: track.sceneTag,
        playing: play,
      });
      pushToast({
        title: play ? `Tocando "${track.title}" para a mesa` : "Trilha pausada",
        variant: "info",
      });
    } catch (err) {
      pushToast({
        title: err instanceof Error ? err.message : "Erro ao publicar trilha",
        variant: "error",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Controle ao Vivo da Mesa"
      subtitle="Relógio In-Game, clima e trilha sonora sincronizada"
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-4">
        <div className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-black/35 p-1">
          <button
            type="button"
            onClick={() => setTab("clock")}
            className={cn(
              "inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition",
              tab === "clock"
                ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            <Clock className="h-3.5 w-3.5" />
            Relógio & Clima
          </button>
          <button
            type="button"
            onClick={() => setTab("sound")}
            className={cn(
              "inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition",
              tab === "sound"
                ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            <Music className="h-3.5 w-3.5" />
            Trilha Sonora
          </button>
        </div>

        {tab === "clock" ? (
          <div className="space-y-3 text-xs">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={saving}
                onClick={handleAdvancePeriod}
                className="btn-accent rounded-lg px-3 py-1.5 font-semibold"
              >
                Avançar Período
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSaveClock({ ...clock, day: clock.day + 1 })}
                className="btn-ghost-glass rounded-lg px-3 py-1.5 font-medium"
              >
                +1 Dia
              </button>
              {system === "assimilacao" && (
                <Link
                  href={`/c/${campaignId}/map?map=${refugeMapId("main")}&ciclo=1`}
                  onClick={onClose}
                  className="btn-ghost-glass inline-flex min-h-11 items-center rounded-[var(--radius-control)] px-3 text-sm"
                >
                  Virar dia no Refúgio
                </Link>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="space-y-1">
                <span className="text-[var(--text-secondary)]">Dia · {calendarToday(campaign).label}</span>
                <input
                  type="number"
                  min={1}
                  max={9999}
                  value={clock.day}
                  onChange={(e) => setClock({ ...clock, day: Math.max(1, Number(e.target.value) || 1) })}
                  className="input-dark w-full rounded-lg px-2.5 py-1.5"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[var(--text-secondary)]">Hora (texto livre)</span>
                <input
                  type="text"
                  maxLength={24}
                  value={clock.clockText}
                  onChange={(e) => setClock({ ...clock, clockText: e.target.value })}
                  placeholder="Ex.: 22:40"
                  className="input-dark w-full rounded-lg px-2.5 py-1.5"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[var(--text-secondary)]">Período</span>
                <select
                  value={clock.period}
                  onChange={(e) => setClock({ ...clock, period: e.target.value as WorldClockPeriod })}
                  className="input-dark w-full rounded-lg px-2.5 py-1.5"
                >
                  {PERIOD_ORDER.map((p) => (
                    <option key={p} value={p}>
                      {PERIOD_LABELS[p]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[var(--text-secondary)]">Estação</span>
                <select
                  value={clock.season}
                  onChange={(e) => setClock({ ...clock, season: e.target.value as WorldClockSeason })}
                  className="input-dark w-full rounded-lg px-2.5 py-1.5"
                >
                  {(Object.keys(SEASON_LABELS) as WorldClockSeason[]).map((s) => (
                    <option key={s} value={s}>
                      {SEASON_LABELS[s]}
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-[var(--text-secondary)]">Clima</span>
                <select
                  value={clock.weather}
                  onChange={(e) => setClock({ ...clock, weather: e.target.value as WorldClockWeather })}
                  className="input-dark w-full rounded-lg px-2.5 py-1.5"
                >
                  {(Object.keys(WEATHER_LABELS) as WorldClockWeather[]).map((w) => (
                    <option key={w} value={w}>
                      {WEATHER_LABELS[w]}
                    </option>
                  ))}
                </select>
              </label>
              {(system === "vtm_v5" || system === "vtm_v20") ? (
                <label className="space-y-1">
                  <span className="text-[var(--text-secondary)]">Contagem p/ Amanhecer</span>
                  <input
                    type="number"
                    min={0}
                    max={999}
                    value={clock.dawnCountdown ?? ""}
                    onChange={(e) =>
                      setClock({
                        ...clock,
                        dawnCountdown: e.target.value === "" ? null : Math.max(0, Number(e.target.value)),
                      })
                    }
                    placeholder="Opcional"
                    className="input-dark w-full rounded-lg px-2.5 py-1.5"
                  />
                </label>
              ) : null}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="btn-ghost-glass rounded-xl px-4 py-2"
              >
                Fechar
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSaveClock(clock)}
                className="btn-accent rounded-xl px-4 py-2 font-semibold disabled:opacity-50"
              >
                {saving ? "Salvando..." : "Publicar na Mesa"}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3 text-xs">
            {soundtrack?.url && soundtrack.playing ? (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2">
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold text-amber-300 uppercase">
                    Tocando agora · {soundtrack.sceneTag}
                  </span>
                  <p className="truncate font-semibold text-[var(--text-primary)]">
                    {soundtrack.title}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    void handleBroadcastTrack(
                      {
                        id: "active",
                        title: soundtrack.title,
                        url: soundtrack.url,
                        sceneTag: soundtrack.sceneTag,
                      },
                      false
                    )
                  }
                  className="btn-danger inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold"
                >
                  <Pause className="h-3.5 w-3.5" /> Pausar
                </button>
              </div>
            ) : null}

            <form
              onSubmit={handleAddTrack}
              className="space-y-2 rounded-xl border border-[var(--border)] bg-black/25 p-3"
            >
              <span className="font-semibold text-[var(--text-secondary)]">
                Adicionar link (YouTube ou .mp3/.ogg HTTPS)
              </span>
              <div className="grid gap-2 sm:grid-cols-2">
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Nome da faixa (ex.: Chuva na Mata)"
                  className="input-dark rounded-lg px-2.5 py-1.5"
                />
                <select
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  className="input-dark rounded-lg px-2.5 py-1.5"
                >
                  {["Refúgio", "Exploração", "Tensão", "Combate", "Investigação"].map((tag) => (
                    <option key={tag} value={tag}>
                      {tag}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  type="url"
                  required
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=... ou https://.../tema.mp3"
                  className="input-dark flex-1 rounded-lg px-2.5 py-1.5"
                />
                <button
                  type="submit"
                  className="btn-accent inline-flex items-center gap-1 rounded-lg px-3 py-1.5 font-semibold"
                >
                  <Plus className="h-3.5 w-3.5" /> Salvar
                </button>
              </div>
            </form>

            {playlist.length === 0 ? (
              <p className="py-4 text-center text-[var(--text-muted)]">
                Sua lista de faixas está vazia. Cole um link do YouTube ou áudio direto acima.
              </p>
            ) : (
              <div className="chronicle-scroll max-h-52 space-y-1.5 overflow-y-auto pr-1">
                {playlist.map((track) => {
                  const isCurrent = soundtrack?.url === track.url && soundtrack.playing;
                  return (
                    <div
                      key={track.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-black/25 px-3 py-2"
                    >
                      <div className="min-w-0">
                        <span className="text-[10px] text-amber-300">{track.sceneTag}</span>
                        <p className="truncate font-semibold text-[var(--text-primary)]">
                          {track.title}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-1">
                        {prepareTrack && <button type="button" className="btn-ghost-glass min-h-11 px-2"
                          disabled={saving} onClick={()=>prepareTrack(track.url)}>Usar em cena</button>}
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => void handleBroadcastTrack(track, !isCurrent)}
                          className={cn(
                            "inline-flex items-center gap-1 rounded-lg px-2.5 py-1 font-semibold",
                            isCurrent ? "btn-danger" : "btn-accent"
                          )}
                        >
                          {isCurrent ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                          {isCurrent ? "Pausar" : "Tocar"}
                        </button>
                        <button
                          type="button"
                          onClick={() => savePlaylist(playlist.filter((t) => t.id !== track.id))}
                          className="rounded p-1 text-[var(--text-muted)] hover:text-rose-300"
                          title="Remover da lista"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
