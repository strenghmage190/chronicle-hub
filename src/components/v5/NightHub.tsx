"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { useCampaign } from "@/components/providers/CampaignProvider";
import { subscribeWorldClock } from "@/lib/firebase/live";
import { requireFirebaseDb } from "@/lib/firebase/config";
import { formatFirebaseError } from "@/lib/firebase/auth";
import { requestDiceRoll } from "@/lib/dice/dispatch";
import { SafetyControls } from "./TableSafety";

export function NightHub() {
  const { campaign, isStoryteller } = useCampaign();
  const [clock, time] = useState<string>();
  const [alert, level] = useState<number>();
  const [error, fail] = useState("");
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const report = (e: Error) => fail(formatFirebaseError(e));
    const stopClock = subscribeWorldClock(campaign.id, (c) => time(c?.clockText || "21:00"), report);
    const stopAlert = onSnapshot(
      doc(requireFirebaseDb(), "campaigns", campaign.id, "liveState", "masquerade"),
      (snap) => level(snap.data()?.points ?? 0),
      report,
    );
    return () => {
      stopClock();
      stopAlert();
    };
  }, [campaign.id, attempt]);
  const links = [
    ["characters", "Fichas / Coterie", "Integrantes da noite"],
    ["session", "Escudo do Narrador", "Conduzir a cena"],
    ["relations", "Relações", "Laços e favores"],
    ["compendium", "Compêndio", "Clãs, poderes e regras"],
    ["diary", "Sessão / Notas", "Diário da crônica"],
  ];
  return (
    <section className="night-hub">
      <header>
        <div>
          <small>V5 / Crônica</small>
          <h1>{campaign.name}</h1>
        </div>
        <div>
          <small>Relógio da noite</small>
          <strong>{clock ?? "—"}</strong>
        </div>
        <div>
          <small>SI / Máscara</small>
          <strong>{alert ?? "—"} / 10</strong>
        </div>
      </header>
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
          .map(([route, title, sub], i) => (
            <Link key={route} href={`/c/${campaign.id}/${route}`}>
              <small>
                0{i + 1} / {sub}
              </small>
              <b>{title} ↗</b>
            </Link>
          ))}
        <button onClick={() => requestDiceRoll({ label: "Teste de mesa" })}>
          <small>Atalho D</small>
          <b>Rolar dados</b>
        </button>
      </nav>
      <SafetyControls />
    </section>
  );
}
