"use client";

import { useState } from "react";
import { FieldManual, type ManualControls } from "../devkit/OrdemFieldManual";
import { useOrdemPanel } from "./useOrdemPanel";
import "../devkit/ordem-clues.css";

export default function OrdemLiveManual(book: ManualControls) {
  const [host, setHost] = useState<HTMLDivElement | null>(null);
  const { skin, stage, pressure } = useOrdemPanel();
  return <>
    <div ref={setHost}/>
    <div {...skin}>
      <div className="osh">
        <section className="ol-sheet osh-tools">
          <FieldManual {...book} context={{ host, skin, stage, edition: skin["data-edition-study"] }} pressure={pressure}/>
        </section>
      </div>
    </div>
  </>;
}
