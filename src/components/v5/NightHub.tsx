"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { subscribeWorldClock } from "@/lib/firebase/live";
import { requireFirebaseDb } from "@/lib/firebase/config";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { NightClock } from "./NightClock";
import { NightShortcuts } from "./NightShortcuts";
import { useInitiative } from "../live/useInitiative";
import { BookOpen, Dices, FileText, Network, Shield, Users } from "lucide-react";
import { SafetyControls } from "./TableSafety";

export function NightHub() {
  const { campaign, isStoryteller } = useCampaign();
  const { scene } = useInitiative(campaign.id);
  const [lastEvent, record] = useState("");
  const [clock, time] = useState<string>();
  const [alert, level] = useState<number>();
  const [error, fail] = useState("");
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const report = (e: Error) => fail(formatFirebaseError(e));
    const stopClock = subscribeWorldClock(campaign.id, (c) => time(c?.clockText || "21:00"), report);
    const stopAlert = onSnapshot(
      doc(requireFirebaseDb(), "campaigns", campaign.id, "liveState", "masquerade"),
      (snap) => {
        level(snap.data()?.points ?? 0);
        record(typeof snap.data()?.last === "string" ? snap.data()?.last : "");
      },
      report,
    );
    return () => {
      stopClock();
      stopAlert();
    };
  }, [campaign.id, attempt]);
  const links = [
    ["characters", "Fichas / Coterie", "Integrantes da noite", Users],
    ["session", "Escudo do Mestre", "Conduzir a cena", Shield],
    ["relations", "Relações", "Laços e favores", Network],
    ["compendium", "Compêndio", "Clãs, poderes e regras", BookOpen],
    ["diary", "Sessão / Notas", "Diário da crônica", FileText],
  ] as const;
  return (
    <section className="night-hub">
      <header>
        <div>
          <small>V5 / Crônica</small>
          <h1>{campaign.name}</h1>
        </div>
        <div>
          <small>Relógio da noite</small>
          <strong className="ns-hour"><NightClock time={clock}/>{clock ?? "—"}</strong>
        </div>
        <div>
          <small>SI / Máscara</small>
          <strong>{alert ?? "—"} / 10</strong>
        </div>
      </header>
      {scene?.active && <section className="ns-live">
        <small>Rodada {scene.round} · {scene.entries.length} participantes</small>
        <h2>{scene.sceneName || "Cena em andamento"}</h2>
        <div>{scene.entries.map((entry, index) => <span key={entry.id} aria-current={index === scene.turnIndex ? "step" : undefined}>
          {index === scene.turnIndex && "Em turno · "}{entry.name}
        </span>)}</div>
      </section>}
      {lastEvent && <p><b>Último evento da Máscara</b> · {lastEvent}</p>}
      <NightShortcuts/>
      {campaign.description && <p>{campaign.description}</p>}
      {error && (
        <button
          onClick={() => {
            fail("");
            retry((n) => n + 1);
          }}
        >
          {error} · Tentar novamente
        </button>
      )}
      <nav aria-label="Acessos da noite">
        {links
          .filter(([route]) => route !== "session" || isStoryteller)
          .map(([route, title, sub, Mark], i) => (
            <Link key={route} href={`/c/${campaign.id}/${route}`}>
              <Mark size={26} aria-hidden/>
              <small>
                0{i + 1} / {sub}
              </small>
              <b>{title} ↗</b>
            </Link>
          ))}
        <button onClick={() => requestDiceRoll({ label: "Teste de mesa" })}>
          <Dices size={26} aria-hidden/>
          <small>Atalho D</small>
          <b>Rolar dados</b>
        </button>
      </nav>
      <SafetyControls />
    </section>
  );
}
