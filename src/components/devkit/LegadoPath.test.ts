import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { LegadoPath } from "./LegadoPath";
import { LEGADO_TRAILS, secondaryPowers } from "./legadoPlaytest";

it("mostra os dez NEX de cada trilha mesmo quando só há cinco trocas na Multi-Trilha", () => {
  for (const current of LEGADO_TRAILS) {
    for (const kind of ["trilha", "trilha secundária"] as const) {
      const html = renderToStaticMarkup(createElement(LegadoPath, {
        kind, current, nex: 65, training: () => 5, onPick() {},
        acquired: secondaryPowers(current, 65, [15, 55]),
      }));
      const labels = Array.from(html.matchAll(/class="font-mono-num">(\d+%)</g), match => match[1]);
      expect(labels, current.name).toEqual(["10%", "20%", "30%", "40%", "50%", "60%", "70%", "80%", "90%", "99%"]);
      expect(html.match(/data-unlocked="true"/g)).toHaveLength(kind === "trilha" ? 6 : 2);
    }
  }
});
