import { beforeEach, describe, expect, it } from "vitest";
import { ambientEngine, isAllowedAudioUrl } from "./ambientEngine";

describe("isAllowedAudioUrl", () => {
  it("aceita URLs https e caminhos locais seguros", () => {
    expect(isAllowedAudioUrl("https://cdn.example.com/audio/rain.mp3")).toBe(true);
    expect(isAllowedAudioUrl("/audio/ambience.ogg")).toBe(true);
    expect(isAllowedAudioUrl("/assets/v5/rain.mp3")).toBe(true);
  });

  it("rejeita esquemas inseguros, path traversal e strings vazias", () => {
    expect(isAllowedAudioUrl("")).toBe(false);
    expect(isAllowedAudioUrl("javascript:alert(1)")).toBe(false);
    expect(isAllowedAudioUrl("data:audio/mp3;base64,AAAA")).toBe(false);
    expect(isAllowedAudioUrl("http://insecure.example.com/a.mp3")).toBe(false);
    expect(isAllowedAudioUrl("/audio/../secret.mp3")).toBe(false);
  });
});

describe("ambientEngine", () => {
  beforeEach(() => {
    ambientEngine.resetForCampaignSwitch();
  });

  it("limita volume entre 0 e 1 e alterna mudo", () => {
    ambientEngine.setAmbientVolume(1.8);
    expect(ambientEngine.getState().ambientVolume).toBe(1);

    ambientEngine.setAmbientVolume(-0.3);
    expect(ambientEngine.getState().ambientVolume).toBe(0);
    expect(ambientEngine.getState().muted).toBe(true);

    ambientEngine.toggleMute();
    expect(ambientEngine.getState().muted).toBe(false);
  });

  it("rejeita URL inválida ao tentar tocar trilha", async () => {
    const ok = await ambientEngine.playAmbient("javascript:alert(1)");
    expect(ok).toBe(false);
    expect(ambientEngine.getState().activeUrl).toBeNull();
    expect(ambientEngine.getState().error).toBeTruthy();
  });

  it("limpa estado ativo ao trocar de campanha", async () => {
    await ambientEngine.playAmbient("https://cdn.example.com/theme.mp3", "Tema da Cena");
    expect(ambientEngine.getState().activeUrl).toBe("https://cdn.example.com/theme.mp3");

    ambientEngine.resetForCampaignSwitch();
    expect(ambientEngine.getState().activeUrl).toBeNull();
    expect(ambientEngine.getState().playing).toBe(false);
  });

  it("pausa reprodução quando Modo Foco é ativado", async () => {
    await ambientEngine.playAmbient("/audio/forest.mp3", "Mata");
    expect(ambientEngine.getState().playing).toBe(true);

    ambientEngine.syncFocusMode(true);
    expect(ambientEngine.getState().playing).toBe(false);
    expect(ambientEngine.getState().blockedByFocusMode).toBe(true);
  });
});
