import { useEffect, useState, type CSSProperties } from "react";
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
  const skin = {
    className: "ordem-lab ordem-live-skin", "data-edition-study": ordemEdition(campaign.ordemEdition),
    "data-fx": "on", "data-paper": "manila",
    style: { "--wear": stage / 4, "--bond": 0, "--manifestation": "none",
      "--paper": `url("${ORDEM_SCENES.manilaPaper}")`, "--strip": `url("${ORDEM_PAPERS[1]}")`,
      "--slip": `url("${ORDEM_PAPERS[3]}")`,
      "--worn": stage ? `url("${ORDEM_PAPERS[stage > 2 ? 5 : 6]}")` : "none" } as CSSProperties,
  };
  return { stage, skin, pressure };
}
