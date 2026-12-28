"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  Cloud,
  CloudFog,
  CloudLightning,
  CloudRain,
  MessageSquareLock,
  Music,
  Send,
  Snowflake,
  Sun,
  ThermometerSun,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastProvider";
import {
  extractYouTubeVideoId,
  sendPlayerWhisper, subscribeGmLetters, markGmLetterRead, type GmLetter,
  subscribePlayerWhispers,
  subscribeSoundtrack,
  subscribeWorldClock,
} from "@/lib/firebase/live";
import { cn } from "@/lib/utils";
import type {
  CampaignPlayerWhisper,
  CampaignSoundtrack,
  CampaignWorldClock,
  WorldClockPeriod,
  WorldClockSeason,
  WorldClockWeather,
} from "@/lib/v5/types";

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

const WEATHER_META: Record<
  WorldClockWeather,
  { label: string; icon: typeof Sun }
> = {
  limpo: { label: "Limpo", icon: Sun },
  nublado: { label: "Nublado", icon: Cloud },
  chuva: { label: "Chuva", icon: CloudRain },
  tempestade: { label: "Tempestade", icon: CloudLightning },
  neblina: { label: "Neblina", icon: CloudFog },
  calor: { label: "Calor", icon: ThermometerSun },
  frio: { label: "Frio", icon: Snowflake },
};

interface LiveWorldBarProps {
  ordem?: boolean;
  campaignId: string;
  userId: string;
  userName: string;
  isStoryteller: boolean;
  showDawnCountdown: boolean;
}

export function LiveWorldBar({
  ordem,
  campaignId,
  userId,
  userName,
  isStoryteller,
  showDawnCountdown,
}: LiveWorldBarProps) {
  const { pushToast } = useToast();
  const [clock, setClock] = useState<CampaignWorldClock | null>(null);
  const [soundtrack, setSoundtrack] = useState<CampaignSoundtrack | null>(null);
  const [myWhispers, setMyWhispers] = useState<CampaignPlayerWhisper[]>([]);

  const [audioEnabled, setAudioEnabled] = useState(false);
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [inbox, receive] = useState<GmLetter[]>([]);
  const [replyTo, reply] = useState("");
  const unread = inbox.filter(m => !m.read).length;
  useEffect(() => {
    if (!ordem || isStoryteller || !userId) return;
    return subscribeGmLetters(campaignId, userId, receive, () =>
      pushToast({ title: "Não foi possível carregar os bilhetes do Mestre.", variant: "error" }));
  }, [campaignId, userId, isStoryteller, ordem, pushToast]);

  const [whisperOpen, setWhisperOpen] = useState(false);
  const [whisperMsg, setWhisperMsg] = useState("");
  const [whisperChar, setWhisperChar] = useState("");
  const [sendingWhisper, setSendingWhisper] = useState(false);

  useEffect(() => {
    const u1 = subscribeWorldClock(campaignId, setClock);
    const u2 = subscribeSoundtrack(campaignId, setSoundtrack);
    return () => {
      u1();
      u2();
    };
  }, [campaignId]);

  useEffect(() => {
    if (!whisperOpen || isStoryteller || !userId) return;
    return subscribePlayerWhispers(campaignId, false, userId, setMyWhispers, error => {
      setMyWhispers([]);
      pushToast({ title: "Erro ao carregar bilhetes", description: formatFirebaseError(error), variant: "error" });
    });
  }, [campaignId, userId, isStoryteller, whisperOpen, pushToast]);

  const ytVideoId = useMemo(
    () => (soundtrack?.url ? extractYouTubeVideoId(soundtrack.url) : null),
    [soundtrack?.url]
  );

  useEffect(() => {
    const el = audioRef.current;
    if (!el) return;
    el.volume = muted ? 0 : volume;
    if (audioEnabled && soundtrack?.playing && soundtrack.url && !ytVideoId) {
      let current = true;
      void el.play().catch(() => {
        if (!current) return;
        setAudioEnabled(false);
        pushToast({
          title: "A cena continua sem som",
          description: "O navegador bloqueou o áudio ou a trilha está indisponível. Tente ativar novamente.",
          variant: "error",
        });
      });
      return () => { current = false; };
    } else {
      el.pause();
    }
  }, [audioEnabled, muted, volume, soundtrack?.playing, soundtrack?.url, ytVideoId, pushToast]);

  const handleSendWhisper = async (e: FormEvent) => {
    e.preventDefault();
    if (!whisperMsg.trim() || sendingWhisper) return;
    setSendingWhisper(true);
    try {
      await sendPlayerWhisper(campaignId, {
        senderUid: userId,
        senderName: userName,
        characterName: whisperChar.trim(),
        message: whisperMsg.trim(),
        replyTo: replyTo || undefined,
      });
      setWhisperMsg("");
      reply("");
      pushToast({ title: "Bilhete enviado ao Mestre", variant: "success" });
    } catch (err) {
      pushToast({
        title: err instanceof Error ? err.message : "Erro ao enviar bilhete",
        variant: "error",
      });
    } finally {
      setSendingWhisper(false);
    }
  };

  const hasSoundtrack = Boolean(soundtrack?.url && soundtrack.playing);
  if (!clock && !hasSoundtrack && isStoryteller) return null;

  const WeatherIcon = clock ? WEATHER_META[clock.weather].icon : Cloud;

  return (
    <>
      <div data-live-bar className="no-print relative z-[var(--z-base)] flex shrink-0 flex-wrap items-center justify-end gap-1 border-b border-[var(--border)] bg-[var(--bg-base)] px-2 py-1 sm:gap-2 sm:px-3">
        {clock ? (
          <div
            className="pointer-events-auto flex items-center gap-2 rounded-[var(--radius-badge)] border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1.5 text-[11px]"
            title={clock.notes || "Relógio e clima da mesa"}
          >
            <WeatherIcon className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
            <span className="font-semibold text-[var(--text-primary)]">
              Dia {clock.day}
            </span>
            <span className="text-[var(--text-muted)]">·</span>
            <span className="text-[var(--text-secondary)]">
              {PERIOD_LABELS[clock.period]}
              {clock.clockText ? ` (${clock.clockText})` : ""}
            </span>
            <span className="hidden text-[var(--text-muted)] sm:inline">·</span>
            <span className="hidden text-[var(--text-secondary)] sm:inline">
              {SEASON_LABELS[clock.season]} · {WEATHER_META[clock.weather].label}
            </span>
            {showDawnCountdown && clock.dawnCountdown !== null ? (
              <span className="font-mono-num rounded-full border border-amber-500/40 bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                Amanhecer: {clock.dawnCountdown}
              </span>
            ) : null}
          </div>
        ) : null}

        {hasSoundtrack && soundtrack ? (
          <div className="pointer-events-auto flex items-center gap-2 rounded-[var(--radius-badge)] border border-[var(--border)] bg-[var(--bg-surface)] px-3 py-1.5 text-[11px]">
            <Music className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
            <span className="max-w-[140px] truncate font-medium text-[var(--text-primary)]">
              {soundtrack.title}
            </span>
            {!audioEnabled ? (
              <button
                type="button"
                onClick={() => setAudioEnabled(true)}
                className="btn-accent rounded-full px-2.5 py-0.5 text-[10px] font-semibold"
              >
                Ativar áudio
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  className="rounded p-0.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  title={muted ? "Ativar som" : "Silenciar"}
                >
                  {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                </button>
                {!ytVideoId ? (
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={muted ? 0 : volume}
                    onChange={(e) => {
                      setMuted(false);
                      setVolume(Number(e.target.value));
                    }}
                    aria-label="Volume da trilha sonora"
                    className="h-1 w-14 accent-[var(--accent)]"
                  />
                ) : null}
                <button
                  type="button"
                  onClick={() => setAudioEnabled(false)}
                  className="rounded p-0.5 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  title="Parar áudio localmente"
                >
                  <X className="h-3 w-3" />
                </button>
              </>
            )}
          </div>
        ) : null}

        {!isStoryteller ? (
          <button
            type="button"
            onClick={() => setWhisperOpen(true)}
            aria-label={unread ? "Bilhete ao Mestre · " + unread + " por ler" : "Bilhete ao Mestre"}
            className="btn-ghost-glass inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-[var(--radius-badge)] border border-[var(--border)] bg-[var(--bg-surface)] px-2 text-[11px] font-semibold sm:min-h-7 text-[var(--text-primary)] transition hover:border-[var(--accent)]"
          >
            <MessageSquareLock className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span className="hidden sm:inline">Bilhete ao Mestre</span>
            {unread > 0 && <b>{unread}</b>}
          </button>
        ) : null}
      </div>

      {/* Audio / YouTube hidden playback after user gesture */}
      {!ytVideoId ? (
        <audio
          key={soundtrack?.url}
          ref={audioRef}
          src={soundtrack?.url || undefined}
          loop
          preload="none"
          className="hidden"
        />
      ) : audioEnabled && hasSoundtrack && !muted ? (
        <iframe
          title="Trilha Sonora da Mesa"
          src={`https://www.youtube-nocookie.com/embed/${ytVideoId}?autoplay=1&loop=1&playlist=${ytVideoId}`}
          allow="autoplay; encrypted-media"
          className="pointer-events-none fixed -bottom-24 -left-24 h-12 w-12 opacity-0"
        />
      ) : null}

      {whisperOpen && !isStoryteller ? (
        <Modal
          open={whisperOpen}
          onClose={() => setWhisperOpen(false)}
          title="Bilhete Secreto ao Mestre"
          subtitle="Apenas você e o Mestre enxergam esta mensagem."
          maxWidthClass="max-w-md"
        >
          <div className="space-y-4">
            {ordem && inbox.length > 0 && <section aria-label="Do Mestre" className="chronicle-scroll max-h-48 space-y-2 overflow-auto">
              {inbox.map(m => <details key={m.id} className="border-b border-[var(--border)] py-2" onToggle={e => {
                if (e.currentTarget.open && !m.read) void markGmLetterRead(campaignId, m.id).catch(() =>
                  pushToast({ title: "Falha ao marcar a leitura.", variant: "error" }));
              }}>
                <summary className="cursor-pointer">Do Mestre · {m.read ? "Lido" : "Novo"} · {m.createdAt?.toDate().toLocaleString("pt-BR")}</summary>
                <p className="whitespace-pre-wrap break-words py-2">{m.message}</p>
                <button className="btn-ghost-glass min-h-11" onClick={() => reply(m.id)}>Responder</button>
              </details>)}
            </section>}
            {replyTo && <div className="text-sm">Respondendo ao Mestre · {inbox.find(m => m.id === replyTo)?.message.slice(0, 64)}
              <button className="btn-ghost-glass min-h-11" onClick={() => reply("")}>Desvincular</button></div>}
            <form onSubmit={(e) => void handleSendWhisper(e)} className="space-y-3">
              <div className="space-y-1">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  Personagem (opcional)
                </label>
                <input
                  type="text"
                  value={whisperChar}
                  onChange={(e) => setWhisperChar(e.target.value)}
                  maxLength={80}
                  placeholder="Ex.: Elena"
                  className="input-dark w-full rounded-lg px-3 py-1.5 text-xs"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-[var(--text-secondary)]">
                  Ação secreta / pergunta
                </label>
                <textarea
                  value={whisperMsg}
                  onChange={(e) => setWhisperMsg(e.target.value)}
                  rows={3}
                  maxLength={1200}
                  required
                  placeholder="Ex.: Quero revistar o bolso do casaco discretamente..."
                  className="input-dark w-full rounded-lg px-3 py-2 text-xs"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setWhisperOpen(false)}
                  className="btn-ghost-glass rounded-xl px-4 py-2 text-xs font-medium"
                >
                  Fechar
                </button>
                <button
                  type="submit"
                  disabled={sendingWhisper}
                  className="btn-accent inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  {sendingWhisper ? "Enviando..." : "Enviar Bilhete"}
                </button>
              </div>
            </form>

            {myWhispers.length > 0 ? (
              <div className="space-y-1.5 border-t border-[var(--border)] pt-3">
                <span className="text-[10px] font-semibold tracking-wider text-[var(--text-muted)] uppercase">
                  Seus últimos bilhetes
                </span>
                <div className="chronicle-scroll max-h-40 space-y-1.5 overflow-y-auto pr-1">
                  {myWhispers.map((w) => (
                    <div
                      key={w.id}
                      className="rounded-lg border border-[var(--border)] bg-black/25 px-2.5 py-2 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2 text-[10px] text-[var(--text-muted)]">
                        <span>{w.characterName || w.senderName}</span>
                        <span className={cn(w.readByGm ? "text-amber-300" : "")}>
                          {w.readByGm ? "Lido pelo Mestre" : "Enviado"}
                        </span>
                      </div>
                      <p className="mt-1 whitespace-pre-wrap text-[var(--text-primary)]">
                        {w.message}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </Modal>
      ) : null}
    </>
  );
}
