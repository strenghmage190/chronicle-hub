type AudioPrefs = {
  muted: boolean;
  ambientVolume: number;
  sfxVolume: number;
};

export interface AmbientEngineState {
  activeUrl: string | null;
  activeLabel: string | null;
  playing: boolean;
  muted: boolean;
  ambientVolume: number;
  sfxVolume: number;
  blockedByFocusMode: boolean;
  error: string | null;
}

const PREFS_STORAGE_KEY = "chronicle-hub:audio-prefs";

export function isAllowedAudioUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed || /[\s\r\n<>]/.test(trimmed)) return false;
  if (trimmed.startsWith("/audio/") || trimmed.startsWith("/assets/")) {
    return !trimmed.includes("..");
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return 0.5;
  return Math.max(0, Math.min(1, Math.round(value * 100) / 100));
}

function loadSavedPrefs(): AudioPrefs {
  const fallback: AudioPrefs = { muted: false, ambientVolume: 0.45, sfxVolume: 0.65 };
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AudioPrefs>;
    return {
      muted: Boolean(parsed.muted),
      ambientVolume:
        typeof parsed.ambientVolume === "number" ? clampVolume(parsed.ambientVolume) : fallback.ambientVolume,
      sfxVolume:
        typeof parsed.sfxVolume === "number" ? clampVolume(parsed.sfxVolume) : fallback.sfxVolume,
    };
  } catch {
    return fallback;
  }
}

function savePrefs(prefs: AudioPrefs) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage quota errors
  }
}

class AmbientEngine {
  private state: AmbientEngineState;
  private listeners = new Set<(state: AmbientEngineState) => void>();
  private ambientEl: HTMLAudioElement | null = null;
  private fadeTimer: ReturnType<typeof setInterval> | null = null;

  constructor() {
    const prefs = loadSavedPrefs();
    this.state = {
      activeUrl: null,
      activeLabel: null,
      playing: false,
      muted: prefs.muted,
      ambientVolume: prefs.ambientVolume,
      sfxVolume: prefs.sfxVolume,
      blockedByFocusMode: false,
      error: null,
    };
  }

  private emit() {
    const snapshot = { ...this.state };
    for (const listener of this.listeners) {
      listener(snapshot);
    }
  }

  private clearFade() {
    if (this.fadeTimer) {
      clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
  }

  private isFocusModeOff(): boolean {
    if (typeof document === "undefined") return false;
    return document.documentElement.getAttribute("data-fx") === "off";
  }

  private applyEffectiveVolume() {
    if (!this.ambientEl) return;
    this.ambientEl.muted = this.state.muted;
    this.ambientEl.volume = this.state.muted ? 0 : this.state.ambientVolume;
  }

  getState(): AmbientEngineState {
    return { ...this.state };
  }

  subscribe(listener: (state: AmbientEngineState) => void): () => void {
    this.listeners.add(listener);
    listener(this.getState());
    return () => {
      this.listeners.delete(listener);
    };
  }

  async playAmbient(url: string, label?: string | null): Promise<boolean> {
    if (!isAllowedAudioUrl(url)) {
      this.state = { ...this.state, error: "URL de áudio inválida ou não permitida." };
      this.emit();
      return false;
    }

    const cleanUrl = url.trim();
    const cleanLabel = label?.trim() || "Trilha da cena";

    if (this.isFocusModeOff()) {
      this.state = {
        ...this.state,
        activeUrl: cleanUrl,
        activeLabel: cleanLabel,
        playing: false,
        blockedByFocusMode: true,
        error: null,
      };
      this.emit();
      return false;
    }

    if (typeof Audio === "undefined") {
      this.state = {
        ...this.state,
        activeUrl: cleanUrl,
        activeLabel: cleanLabel,
        playing: true,
        blockedByFocusMode: false,
        error: null,
      };
      this.emit();
      return true;
    }

    this.clearFade();
    if (this.ambientEl && this.state.activeUrl === cleanUrl) {
      this.applyEffectiveVolume();
      try {
        await this.ambientEl.play();
        this.state = { ...this.state, activeLabel: cleanLabel, playing: true, blockedByFocusMode: false, error: null };
        this.emit();
        return true;
      } catch {
        this.state = { ...this.state, playing: false, error: "Clique em reproduzir para liberar o áudio no navegador." };
        this.emit();
        return false;
      }
    }

    if (this.ambientEl) {
      this.ambientEl.pause();
      this.ambientEl.src = "";
    }

    const el = new Audio(cleanUrl);
    el.loop = true;
    el.preload = "metadata";
    el.muted = this.state.muted;
    el.volume = 0;
    this.ambientEl = el;

    this.state = {
      ...this.state,
      activeUrl: cleanUrl,
      activeLabel: cleanLabel,
      playing: false,
      blockedByFocusMode: false,
      error: null,
    };
    this.emit();

    try {
      await el.play();
      const targetVol = this.state.muted ? 0 : this.state.ambientVolume;
      let step = 0;
      const steps = 6;
      this.fadeTimer = setInterval(() => {
        step += 1;
        if (!this.ambientEl) {
          this.clearFade();
          return;
        }
        this.ambientEl.volume = clampVolume((targetVol * step) / steps);
        if (step >= steps) {
          this.clearFade();
        }
      }, 90);
      this.state = { ...this.state, playing: true, error: null };
      this.emit();
      return true;
    } catch {
      this.state = { ...this.state, playing: false, error: "Toque em reproduzir para iniciar a trilha." };
      this.emit();
      return false;
    }
  }

  pauseAmbient() {
    this.clearFade();
    if (this.ambientEl) {
      this.ambientEl.pause();
    }
    this.state = { ...this.state, playing: false };
    this.emit();
  }

  async togglePlayPause() {
    if (!this.state.activeUrl) return;
    if (this.state.playing) {
      this.pauseAmbient();
    } else {
      await this.playAmbient(this.state.activeUrl, this.state.activeLabel);
    }
  }

  stopAmbient() {
    this.clearFade();
    if (this.ambientEl) {
      this.ambientEl.pause();
      this.ambientEl.src = "";
      this.ambientEl = null;
    }
    this.state = {
      ...this.state,
      activeUrl: null,
      activeLabel: null,
      playing: false,
      blockedByFocusMode: false,
      error: null,
    };
    this.emit();
  }

  async playSfx(url: string): Promise<boolean> {
    if (this.state.muted || this.isFocusModeOff() || !isAllowedAudioUrl(url)) {
      return false;
    }
    if (typeof Audio === "undefined") return true;
    try {
      const sfx = new Audio(url.trim());
      sfx.volume = this.state.sfxVolume;
      await sfx.play();
      return true;
    } catch {
      return false;
    }
  }

  toggleMute() {
    const muted = !this.state.muted;
    this.state = { ...this.state, muted };
    this.applyEffectiveVolume();
    savePrefs({
      muted,
      ambientVolume: this.state.ambientVolume,
      sfxVolume: this.state.sfxVolume,
    });
    this.emit();
  }

  setAmbientVolume(value: number) {
    const ambientVolume = clampVolume(value);
    this.state = { ...this.state, ambientVolume, muted: ambientVolume === 0 ? true : this.state.muted };
    this.applyEffectiveVolume();
    savePrefs({
      muted: this.state.muted,
      ambientVolume,
      sfxVolume: this.state.sfxVolume,
    });
    this.emit();
  }

  setSfxVolume(value: number) {
    const sfxVolume = clampVolume(value);
    this.state = { ...this.state, sfxVolume };
    savePrefs({
      muted: this.state.muted,
      ambientVolume: this.state.ambientVolume,
      sfxVolume,
    });
    this.emit();
  }

  syncFocusMode(fxOff: boolean) {
    if (fxOff && this.state.playing) {
      this.pauseAmbient();
      this.state = { ...this.state, blockedByFocusMode: true };
      this.emit();
    } else if (!fxOff && this.state.blockedByFocusMode) {
      this.state = { ...this.state, blockedByFocusMode: false };
      this.emit();
    }
  }

  resetForCampaignSwitch() {
    this.stopAmbient();
  }
}

export const ambientEngine = new AmbientEngine();
