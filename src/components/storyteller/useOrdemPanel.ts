import { useContext, useEffect, useState, type CSSProperties } from "react";
import { OrdemAppearance } from "./ordemAppearance";
import { readPressure } from "../devkit/ordemShield";
import { useCampaign } from "../providers/CampaignProvider";
import { ordemEdition } from "../character/ordemDossierData";
import { doc, onSnapshot } from "firebase/firestore";
import { requireFirebaseDb } from "@/lib/firebase/config";
import { ORDEM_PAPERS, ORDEM_SCENES } from "@/lib/systems/ordemAssets";
import "../devkit/ordem-lab.css";
import "../devkit/ordem-shield.css";

export function useOrdemPanel() {
  const { campaign } = useCampaign();
  const [pressure, setPressure] = useState(() => readPressure());
  const stage = pressure.membrane;
  useEffect(() => onSnapshot(doc(requireFirebaseDb(), "campaigns", campaign.id, "liveState", "membrane"),
    snap => setPressure(readPressure(snap.data())), () => setPressure(readPressure())), [campaign.id]);
  const skin = useOrdemSkin(stage);
  return { stage, skin, pressure };
}

export function useOrdemSkin(stage: number) {
  const { campaign } = useCampaign();
  const { dark, focus } = useContext(OrdemAppearance);
  const edition = ordemEdition(campaign.ordemEdition);
  return {
    className: "ordem-lab ordem-live-skin", "data-edition-study": edition, "data-element":edition==="arquivo"?"Medo":undefined,
    "data-fx": focus ? "off" : "on", "data-paper": edition === "vigilia" || dark ? "slate" : "manila",
    style: { "--wear": stage / 4, "--bond": 0, "--seal": "none",
      "--manifestation": stage > 1 ? 'url("/images/ordem/papers/lab-medo.webp")' : "none",
      "--desk": focus ? "none" : `url("${ORDEM_SCENES.desk}")`,
      "--paper": `url("${ORDEM_SCENES.manilaPaper}")`, "--strip": `url("${ORDEM_PAPERS[1]}")`,
      "--slip": `url("${ORDEM_PAPERS[3]}")`,
      "--worn": stage ? `url("${ORDEM_PAPERS[stage > 2 ? 5 : 6]}")` : "none" } as CSSProperties,
  };
}
