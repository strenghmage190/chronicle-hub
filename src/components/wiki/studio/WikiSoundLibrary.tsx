import { useEffect, useRef, useState } from "react";
import { ambientEngine } from "@/lib/audio/ambientEngine";
import { wikiSounds, type WikiSound } from "@/lib/wiki/wikiSounds";
import { wikiStyle } from "@/lib/wiki/wikiStyle";
import type { Article } from "./worldData";

export function WikiSoundLibrary({
  article,
  edit,
  change,
}: {
  article: Article;
  edit: boolean;
  change: (next: Partial<Article>) => void;
}) {
  const sounds = wikiSounds(article.wikiStyle?.sounds);
  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("");
  const [loop, setLoop] = useState(false);
  const [error, setError] = useState("");
  const [playing, setPlaying] = useState("");
  const player = useRef<HTMLAudioElement>(null);
  const active = sounds.find((s) => s.url === playing);
  useEffect(() => {
    const audio = player.current;
    if (!audio || !active) return;
    function sync() {
      if (!audio || !active) return;
      const prefs = ambientEngine.getState();
      audio.muted = prefs.muted;
      audio.volume = active.loop ? prefs.ambientVolume : prefs.sfxVolume;
      if (document.documentElement.dataset.fx === "off") {
        audio.pause();
        setPlaying("");
        setError("Som pausado no modo foco.");
      }
    }
    const stop = ambientEngine.subscribe(sync);
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributeFilter: ["data-fx"],
    });
    return () => {
      stop();
      observer.disconnect();
    };
  }, [active?.url, active?.loop]);
  if (!edit && !sounds.length) return null;
  function save(next: WikiSound[]) {
    change({ wikiStyle: { ...wikiStyle(article.wikiStyle), sounds: next } });
    setError("");
  }
  function add() {
    const sound = wikiSounds([{ label, url, loop }])[0];
    if (!sound)
      return setError(
        "Informe um nome e um endereço de áudio HTTPS ou da biblioteca local.",
      );
    if (sounds.some((s) => s.url === sound.url))
      return setError("Esta faixa já está no registro.");
    save([...sounds, sound]);
    setLabel("");
    setUrl("");
  }
  return (
    <details
      className="space-y-2 text-sm"
      onToggle={(e) => {
        if (!e.currentTarget.open) setPlaying("");
      }}
    >
      <summary className="studio-heading min-h-11 cursor-pointer py-3">
        Sons e ambientes ({sounds.length})
      </summary>
      {sounds.map((sound, index) => (
        <div key={index} className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={active === sound}
            className="world-shortcut min-h-11 min-w-0 text-left [overflow-wrap:anywhere]"
            onClick={() => {
              setError("");
              if (document.documentElement.dataset.fx === "off")
                return setError("Som pausado no modo foco.");
              setPlaying(active === sound ? "" : sound.url);
            }}
          >
            {active === sound ? "Parar" : "Ouvir"}{" "}
            {sound.loop ? "ambiente" : "som"} · {sound.label}
          </button>
          {edit && (
            <button
              className="min-h-11 underline"
              type="button"
              onClick={() => {
                if (active === sound) setPlaying("");
                save(sounds.filter((_, i) => i !== index));
              }}
            >
              Remover
            </button>
          )}
        </div>
      ))}
      {active && (
        <audio
          key={active.url}
          controls
          ref={player}
          src={active.url}
          loop={active.loop}
          aria-label={active.label}
          className="w-full"
          onEnded={() => setPlaying("")}
          onError={() => {
            setPlaying("");
            setError("Não foi possível abrir o áudio.");
          }}
          onCanPlay={(e) => {
            if (
              e.currentTarget.currentTime === 0 &&
              !ambientEngine.getState().muted &&
              document.documentElement.dataset.fx !== "off"
            )
              void e.currentTarget
                .play()
                .catch(() =>
                  setError("Use o controle de reprodução para iniciar."),
                );
          }}
        />
      )}
      {edit && sounds.length < 12 && (
        <>
          <p>
            Use gravações autorizadas. Quem puder ler o registro completo terá
            acesso às faixas.
          </p>
          <input
            className="input-dark min-h-11 w-full"
            aria-label="Nome do som"
            placeholder="Nome do som"
            maxLength={80}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
          />
          <input
            className="input-dark min-h-11 w-full"
            aria-label="Endereço do áudio"
            placeholder="https://…/chuva.mp3"
            maxLength={1500}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
          />
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex min-h-11 items-center gap-2">
              <input
                type="checkbox"
                checked={loop}
                onChange={(e) => setLoop(e.target.checked)}
              />
              Ambiente em repetição
            </label>
            <button
              type="button"
              className="world-shortcut min-h-11"
              onClick={add}
            >
              Adicionar faixa
            </button>
          </div>
        </>
      )}
      <p role="status">{error}</p>
    </details>
  );
}
